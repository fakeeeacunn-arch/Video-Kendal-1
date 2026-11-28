import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Film, Pause, Play, RefreshCw, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AtmosphericBackdrop } from './components/AtmosphericBackdrop';
import { KendalMap } from './components/KendalMap';
import { Mp4ExportModal } from './components/Mp4ExportModal';
import { NarratorMascot } from './components/NarratorMascot';
import { ERAS, Point } from './data/kendalData';
import {
  NarrationController,
  SentenceTiming,
  computeFallbackSentenceTimings,
  isNarratorMuted,
  playChime,
  prefetchAiNarration,
  setNarratorMuted,
  startAiNarration,
  startTimedSubtitlePlayback,
  stopAiAudio,
  warmUpAudio,
} from './utils/sound';

interface PausableTimer {
  id: number;
  fn: () => void;
  startedAt: number;
  remainingMs: number;
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [eraIndex, setEraIndex] = useState(0);
  const [prevEraIndex, setPrevEraIndex] = useState(0);
  const [morphTriggerId, setMorphTriggerId] = useState(0);
  const [hasBoundaryMorph, setHasBoundaryMorph] = useState(false);
  const [showCallouts, setShowCallouts] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [narrationProgress, setNarrationProgress] = useState(0);
  const [narrationAmplitude, setNarrationAmplitude] = useState(0);
  const [sentenceTimings, setSentenceTimings] = useState<SentenceTiming[]>(() =>
    computeFallbackSentenceTimings(ERAS[0].narration),
  );
  const [audioError, setAudioError] = useState<string | null>(null);
  const [clickControlEnabled, setClickControlEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(() => isNarratorMuted());
  const [isPaused, setIsPaused] = useState(false);
  const [replayNotice, setReplayNotice] = useState(false);
  const [mp4ModalOpen, setMp4ModalOpen] = useState(false);
  const [mapView, setMapView] = useState<{
    tx: number;
    ty: number;
    scale: number;
    width: number;
    height: number;
  }>({
    tx: 0,
    ty: 0,
    scale: 1,
    width: 1000,
    height: 700,
  });

  const singleClickTimerRef = useRef<number>(0);
  const replayToastTimerRef = useRef<number>(0);
  const runTokenRef = useRef(0);
  const eraIndexRef = useRef(0);
  const isPausedRef = useRef(false);

  const pausableTimersRef = useRef<PausableTimer[]>([]);
  const narrationControllerRef = useRef<NarrationController | null>(null);

  eraIndexRef.current = eraIndex;
  const currentEra = ERAS[eraIndex];
  const progressFraction = (eraIndex + 1) / ERAS.length;

  const cleanupChoreography = useCallback(() => {
    pausableTimersRef.current.forEach((t) => {
      if (t.id) window.clearTimeout(t.id);
    });
    pausableTimersRef.current = [];
    narrationControllerRef.current?.cancel();
    narrationControllerRef.current = null;
    stopAiAudio();
    setIsTalking(false);
    setNarrationAmplitude(0);
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const entry: PausableTimer = {
      id: 0,
      fn,
      startedAt: performance.now(),
      remainingMs: Math.max(0, ms),
    };

    const fire = () => {
      pausableTimersRef.current = pausableTimersRef.current.filter((t) => t !== entry);
      entry.fn();
    };

    if (!isPausedRef.current) {
      entry.id = window.setTimeout(fire, entry.remainingMs);
    }
    pausableTimersRef.current.push(entry);
    return entry.id;
  }, []);

  const pausePlayback = useCallback(() => {
    if (isPausedRef.current) return;
    isPausedRef.current = true;
    setIsPaused(true);

    const now = performance.now();
    pausableTimersRef.current.forEach((entry) => {
      if (entry.id) {
        window.clearTimeout(entry.id);
        entry.id = 0;
        entry.remainingMs = Math.max(0, entry.remainingMs - (now - entry.startedAt));
      }
    });

    narrationControllerRef.current?.pause();
    setIsTalking(false);
    setNarrationAmplitude(0);
  }, []);

  const resumePlayback = useCallback(() => {
    if (!isPausedRef.current) return;
    isPausedRef.current = false;
    setIsPaused(false);

    const now = performance.now();
    pausableTimersRef.current.forEach((entry) => {
      if (!entry.id) {
        entry.startedAt = now;
        entry.id = window.setTimeout(() => {
          pausableTimersRef.current = pausableTimersRef.current.filter((t) => t !== entry);
          entry.fn();
        }, entry.remainingMs);
      }
    });

    narrationControllerRef.current?.resume();
  }, []);

  const togglePause = useCallback(() => {
    if (isPausedRef.current) {
      resumePlayback();
    } else {
      pausePlayback();
    }
  }, [pausePlayback, resumePlayback]);

  const runEraChoreography = useCallback(
    (fromIdx: number, toIdx: number) => {
      const clampedTo = Math.max(0, Math.min(ERAS.length - 1, toIdx));
      const era = ERAS[clampedTo];

      runTokenRef.current += 1;
      const token = runTokenRef.current;

      isPausedRef.current = false;
      setIsPaused(false);
      cleanupChoreography();
      setAudioError(null);
      setPrevEraIndex(fromIdx);
      setEraIndex(clampedTo);
      setShowCallouts(false);
      setNarrationProgress(0);
      setNarrationAmplitude(0);
      setSentenceTimings(computeFallbackSentenceTimings(era.narration));

      // Prefetch next era AI audio immediately in background for seamless transition
      if (clampedTo + 1 < ERAS.length) {
        prefetchAiNarration(ERAS[clampedTo + 1].narration);
      }

      const boundaryChanges = fromIdx !== clampedTo;
      setHasBoundaryMorph(boundaryChanges);
      setMorphTriggerId(0);

      // Phase 1: Camera focuses first (0ms -> 680ms)
      const focusDelayMs = 680;
      // Phase 2: Organic ~1.55s Bezier morph starts at 680ms; AI narration enters smoothly at 880ms
      const narrationDelayMs = boundaryChanges ? 880 : 650;

      scheduleTimeout(() => {
        if (runTokenRef.current !== token) return;

        if (era.id === '1976') playChime('transfer');
        else if (era.id === 'now') playChime('finale');
        else if (clampedTo > 0) playChime('split');
        else playChime('start');

        if (!boundaryChanges) {
          setShowCallouts(true);
          return;
        }

        // Trigger isolated 60 FPS rAF Bezier morph inside KendalMap
        setMorphTriggerId((id) => id + 1);
      }, focusDelayMs);

      // Phase 3: Human-like Gemini AI TTS narration with real-time amplitude & breath-pause sync
      scheduleTimeout(() => {
        if (runTokenRef.current !== token) return;

        narrationControllerRef.current = startAiNarration(era.narration, {
          onStart: () => {
            if (runTokenRef.current !== token) return;
            if (!isPausedRef.current) setIsTalking(true);
          },
          onTimingsReady: (timings) => {
            if (runTokenRef.current !== token) return;
            setSentenceTimings(timings);
          },
          onProgress: (pct, amp) => {
            if (runTokenRef.current !== token) return;
            setNarrationProgress(pct);
            setNarrationAmplitude(isPausedRef.current ? 0 : amp);
          },
          onComplete: () => {
            if (runTokenRef.current !== token) return;
            setIsTalking(false);
            setNarrationAmplitude(0);
            setNarrationProgress(1);

            if (clampedTo < ERAS.length - 1) {
              scheduleTimeout(() => {
                if (runTokenRef.current !== token) return;
                runEraChoreography(clampedTo, clampedTo + 1);
              }, 950);
            }
          },
          onError: (msg) => {
            if (runTokenRef.current !== token) return;
            setAudioError(msg);
            narrationControllerRef.current = startTimedSubtitlePlayback(era.narration, {
              onStart: () => {
                if (runTokenRef.current !== token) return;
                if (!isPausedRef.current) setIsTalking(true);
              },
              onTimingsReady: (timings) => {
                if (runTokenRef.current !== token) return;
                setSentenceTimings(timings);
              },
              onProgress: (pct, amp) => {
                if (runTokenRef.current !== token) return;
                setNarrationProgress(pct);
                setNarrationAmplitude(isPausedRef.current ? 0 : amp);
              },
              onComplete: () => {
                if (runTokenRef.current !== token) return;
                setIsTalking(false);
                setNarrationAmplitude(0);
                setNarrationProgress(1);

                if (clampedTo < ERAS.length - 1) {
                  scheduleTimeout(() => {
                    if (runTokenRef.current !== token) return;
                    runEraChoreography(clampedTo, clampedTo + 1);
                  }, 950);
                }
              },
            });
            if (isPausedRef.current) {
              narrationControllerRef.current.pause();
            }
          },
        });
      }, narrationDelayMs);
    },
    [cleanupChoreography, scheduleTimeout],
  );

  const handleStart = () => {
    warmUpAudio();
    setStarted(true);
    runEraChoreography(0, 0);
  };

  const handleReplay = useCallback(() => {
    warmUpAudio();
    setReplayNotice(true);
    if (replayToastTimerRef.current) {
      window.clearTimeout(replayToastTimerRef.current);
    }
    replayToastTimerRef.current = window.setTimeout(() => {
      setReplayNotice(false);
      replayToastTimerRef.current = 0;
    }, 1350);
    runEraChoreography(0, 0);
  }, [runEraChoreography]);

  const handleStageClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!started || mp4ModalOpen) return;
      if (e.detail >= 2) {
        if (singleClickTimerRef.current) {
          window.clearTimeout(singleClickTimerRef.current);
          singleClickTimerRef.current = 0;
        }
        return;
      }

      if (!clickControlEnabled) return;

      if (singleClickTimerRef.current) {
        window.clearTimeout(singleClickTimerRef.current);
      }
      singleClickTimerRef.current = window.setTimeout(() => {
        singleClickTimerRef.current = 0;
        togglePause();
      }, 230);
    },
    [started, mp4ModalOpen, clickControlEnabled, togglePause],
  );

  const handleStageDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!started || !clickControlEnabled) return;
      if (singleClickTimerRef.current) {
        window.clearTimeout(singleClickTimerRef.current);
        singleClickTimerRef.current = 0;
      }
      e.preventDefault();
      handleReplay();
    },
    [started, clickControlEnabled, handleReplay],
  );

  const handleToggleMute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    warmUpAudio();
    setIsMuted((prev) => {
      const next = !prev;
      setNarratorMuted(next);
      return next;
    });
  }, []);

  const handleMorphMilestone = useCallback(() => {
    setShowCallouts(true);
  }, []);

  const handleComputedTransform = useCallback(
    (next: { tx: number; ty: number; scale: number; width: number; height: number }) => {
      setMapView(next);
    },
    [],
  );

  // Prefetch the very first era's AI voice on mount and clean up timers on unmount
  useEffect(() => {
    prefetchAiNarration(ERAS[0].narration);
    return () => {
      if (singleClickTimerRef.current) {
        window.clearTimeout(singleClickTimerRef.current);
      }
      if (replayToastTimerRef.current) {
        window.clearTimeout(replayToastTimerRef.current);
      }
      cleanupChoreography();
    };
  }, [cleanupChoreography]);

  const { activeSentenceIndex, activeSentence, localProgress, activeWordLimit } = useMemo(() => {
    if (sentenceTimings.length === 0) {
      return {
        activeSentenceIndex: 0,
        activeSentence: {
          text: currentEra.narration,
          words: currentEra.narration.split(' '),
          startRatio: 0,
          endRatio: 1,
        },
        localProgress: narrationProgress,
        activeWordLimit: 0,
      };
    }

    let idx = sentenceTimings.findIndex(
      (s, i) =>
        narrationProgress >= s.startRatio &&
        (narrationProgress < s.endRatio || i === sentenceTimings.length - 1),
    );
    if (idx === -1) {
      idx = narrationProgress >= 1 ? sentenceTimings.length - 1 : 0;
    }

    const sentence = sentenceTimings[idx];
    const span = Math.max(0.001, sentence.endRatio - sentence.startRatio);
    const local =
      narrationProgress <= 0
        ? 0
        : narrationProgress >= 1
          ? 1
          : Math.min(1, Math.max(0, (narrationProgress - sentence.startRatio) / span));

    const limit =
      local <= 0
        ? 0
        : local >= 1
          ? sentence.words.length
          : Math.max(1, Math.ceil(local * sentence.words.length));

    return {
      activeSentenceIndex: idx,
      activeSentence: sentence,
      localProgress: local,
      activeWordLimit: limit,
    };
  }, [currentEra.narration, narrationProgress, sentenceTimings]);

  // Active target coordinate on the 1000x720 map for Joni + glowing spotlight ring
  const activeTargetPoint: Point | null = useMemo(() => {
    if (!started) return null;
    const targets = currentEra.sentenceTargets;
    if (!targets || targets.length === 0) {
      return [currentEra.focus.cx, currentEra.focus.cy];
    }
    const entry = targets[Math.min(activeSentenceIndex, targets.length - 1)];
    if (entry.midPoint && localProgress >= 0.48) {
      return entry.midPoint;
    }
    return entry.point;
  }, [started, currentEra, activeSentenceIndex, localProgress]);

  // Project target point to screen coords, place Joni nearby, and look directly at the active district
  const mascotPlacement = useMemo(() => {
    if (!started || !activeTargetPoint) {
      return {
        x: mapView.width * 0.5,
        y: mapView.height * 0.34,
        angle: 0,
        lookX: 0,
        lookY: 0,
      };
    }

    const targetScreenX = activeTargetPoint[0] * mapView.scale + mapView.tx;
    const targetScreenY = activeTargetPoint[1] * mapView.scale + mapView.ty;

    const placeLeft = targetScreenX > mapView.width * 0.46;
    const placeAbove = targetScreenY > mapView.height * 0.44;
    const offsetX = placeLeft ? -96 : 96;
    const offsetY = placeAbove ? -76 : 72;

    const rawX = targetScreenX + offsetX;
    const rawY = targetScreenY + offsetY;

    const minY = mapView.width < 640 ? 152 : 138;
    const maxY = Math.max(minY + 40, mapView.height - 182);
    const maxRight = mapView.width - 58;
    const clampedX = Math.max(58, Math.min(maxRight, rawX));
    const clampedY = Math.max(minY, Math.min(maxY, rawY));

    const dx = targetScreenX - clampedX;
    const dy = targetScreenY - clampedY;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const dist = Math.hypot(dx, dy);
    const intensity = Math.min(1, dist / 120);
    const lookX = dist > 1 ? (dx / dist) * intensity : 0;
    const lookY = dist > 1 ? (dy / dist) * intensity : 0;

    return { x: clampedX, y: clampedY, angle, lookX, lookY };
  }, [started, activeTargetPoint, mapView]);

  return (
    <main
      onClick={handleStageClick}
      onDoubleClick={handleStageDoubleClick}
      className="sea-backdrop relative h-full w-full overflow-hidden text-slate-50"
    >
      {/* Top hairline progress bar */}
      <div className="pointer-events-none absolute top-0 right-0 left-0 z-30 h-[3px] bg-white/10">
        <div
          className="h-full origin-left transition-transform duration-700 ease-out"
          style={{
            transform: `scaleX(${progressFraction})`,
            background: 'linear-gradient(90deg, #38bdf8, #34d399, #ffd23f, #ff5a5f)',
          }}
        />
      </div>

      {/* Oceanic grid & map canvas */}
      <div className="sea-grid pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative h-full w-full">
        <KendalMap
          era={currentEra}
          eraIndex={eraIndex}
          prevEraIndex={prevEraIndex}
          morphTriggerId={morphTriggerId}
          hasBoundaryMorph={hasBoundaryMorph}
          paused={isPaused}
          showCallouts={showCallouts}
          activeTargetPoint={activeTargetPoint}
          onComputedTransform={handleComputedTransform}
          onMorphMilestone={handleMorphMilestone}
        />
      </div>

      {/* Layered bottom sea waves & classic cartographic compass rose */}
      <AtmosphericBackdrop />

      <div className="map-vignette pointer-events-none absolute inset-0 z-10" />

      {/* Floating Map-Roaming Joni pointing & looking toward active district or user cursor */}
      {started && (
        <div
          className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
          style={{
            transform: `translate3d(${mascotPlacement.x.toFixed(1)}px, ${mascotPlacement.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
            transition: 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <NarratorMascot
            visible={started}
            talking={isTalking}
            amplitude={narrationAmplitude}
            pointingAngle={mascotPlacement.angle}
            lookX={mascotPlacement.lookX}
            lookY={mascotPlacement.lookY}
          />
        </div>
      )}

      {/* Top-Left Clean Editorial Header (zero buttons) */}
      <header className="pointer-events-none absolute top-5 right-20 left-5 z-20 sm:top-6 sm:right-28 sm:left-7">
        <div key={currentEra.id} className="max-w-xl transition-opacity duration-500">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-sky-200/85">
            <span>Geografi</span>
            <span aria-hidden="true">·</span>
            <span>Kabupaten Kendal</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-300 tabular-nums">{currentEra.badge}</span>
          </div>

          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#ffd23f] drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)] sm:text-4xl">
              {currentEra.year}
            </h1>
            <span className="font-mono text-xs font-bold text-slate-200 tabular-nums sm:text-sm">
              {currentEra.districtCount} Kecamatan Aktif
            </span>
          </div>

          <p className="mt-1 text-xs leading-relaxed font-medium text-slate-100/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-sm">
            {currentEra.subtitle}
          </p>

          {started && (
            <div className="pointer-events-auto mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const next = !clickControlEnabled;
                  setClickControlEnabled(next);
                  if (!next && isPausedRef.current) {
                    resumePlayback();
                  }
                }}
                onDoubleClick={(e) => e.stopPropagation()}
                aria-pressed={clickControlEnabled}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#ffd23f] focus-visible:outline-none ${
                  clickControlEnabled
                    ? 'border-sky-200/25 bg-[#061822]/75 text-sky-100 hover:border-[#ffd23f]/60 hover:text-[#ffd23f]'
                    : 'border-white/15 bg-[#061822]/55 text-slate-300/75 hover:border-white/30 hover:text-white'
                }`}
              >
                {clickControlEnabled ? (
                  <Pause className="h-3 w-3 text-[#ffd23f]" />
                ) : (
                  <Play className="h-3 w-3 text-slate-400" />
                )}
                <span>
                  {clickControlEnabled ? 'Klik layar: 1x Jeda · 2x Ulang' : 'Kontrol klik layar: Nonaktif'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                onDoubleClick={(e) => e.stopPropagation()}
                aria-pressed={isMuted}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#ffd23f] focus-visible:outline-none ${
                  !isMuted
                    ? 'border-sky-200/25 bg-[#061822]/75 text-sky-100 hover:border-[#ffd23f]/60 hover:text-[#ffd23f]'
                    : 'border-white/15 bg-[#061822]/55 text-slate-300/75 hover:border-white/30 hover:text-white'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="h-3 w-3 text-slate-400" />
                ) : (
                  <Volume2 className="h-3 w-3 text-[#34d399]" />
                )}
                <span>{isMuted ? 'Suara Joni: Bisu' : 'Suara Joni: Aktif'}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isPausedRef.current) {
                    pausePlayback();
                  }
                  setMp4ModalOpen(true);
                }}
                onDoubleClick={(e) => e.stopPropagation()}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#ffd23f]/45 bg-[#061822]/80 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-[#ffd23f] backdrop-blur-sm transition-colors hover:border-[#ffd23f] hover:bg-[#ffd23f]/15 focus-visible:ring-2 focus-visible:ring-[#ffd23f] focus-visible:outline-none"
              >
                <Film className="h-3 w-3" />
                <span>Unduh MP4</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Paused Overlay Indicator */}
      {started && isPaused && (
        <div className="pointer-events-none absolute inset-0 z-[25] flex items-center justify-center">
          <div className="rounded-xl border border-sky-200/25 bg-[#061822]/85 px-5 py-3 text-center shadow-2xl backdrop-blur-md">
            <div className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#ffd23f]/15 text-[#ffd23f]">
              <Pause className="h-4 w-4" />
            </div>
            <p className="text-sm font-bold text-white">Dijeda</p>
            <p className="mt-0.5 text-[11px] font-medium text-sky-200/80">
              Klik 1x untuk lanjut · Klik 2x untuk ulang
            </p>
          </div>
        </div>
      )}

      {/* Brief Replay Feedback Toast */}
      {started && replayNotice && (
        <div className="pointer-events-none absolute top-5 left-1/2 z-30 -translate-x-1/2">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#ffd23f]/40 bg-[#061822]/90 px-3 py-1.5 text-xs font-semibold text-[#ffd23f] shadow-lg backdrop-blur-md">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Mengulang dari awal</span>
          </div>
        </div>
      )}

      {/* Bottom Cinematic Sentence-by-Sentence Borderless Subtitle Scrim */}
      <footer className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 bg-gradient-to-t from-[#02080d]/95 via-[#030d14]/75 to-transparent px-5 pt-16 pb-6 sm:px-8 sm:pb-8">
        <div className="mx-auto max-w-3xl text-center sm:text-left">
          {audioError && (
            <div className="mb-1.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-amber-200/85 sm:justify-start">
              <span>Subtitle otomatis aktif · {audioError}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  warmUpAudio();
                  if (isMuted) {
                    setIsMuted(false);
                    setNarratorMuted(false);
                  }
                  runEraChoreography(eraIndex, eraIndex);
                }}
                onDoubleClick={(e) => e.stopPropagation()}
                className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200/35 bg-amber-300/10 px-2 py-0.5 text-[10px] font-bold text-amber-100 transition-colors hover:border-amber-200/60 hover:bg-amber-300/20 focus-visible:ring-2 focus-visible:ring-[#ffd23f] focus-visible:outline-none"
              >
                <RefreshCw className="h-2.5 w-2.5" />
                <span>Coba ulang suara</span>
              </button>
            </div>
          )}

          <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-sky-200/75">
            Joni · Pemandu Wisata
          </p>

          <p
            key={`${currentEra.id}-sentence-${activeSentenceIndex}`}
            className="animate-sentence-reveal m-0 text-base leading-relaxed font-semibold tracking-[-0.01em] text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.96)] sm:text-[21px] sm:leading-[1.55]"
          >
            {activeSentence.words.map((word, idx) => {
              const spoken = idx < activeWordLimit;
              const isCurrentWord = idx === activeWordLimit - 1 && isTalking;
              return (
                <span
                  key={`${currentEra.id}-${activeSentenceIndex}-w-${idx}`}
                  className={`transition-colors duration-200 ${
                    isCurrentWord
                      ? 'text-[#ffe680] drop-shadow-[0_0_12px_rgba(255,210,63,0.45)]'
                      : spoken
                        ? 'text-white drop-shadow-[0_0_8px_rgba(255,210,63,0.16)]'
                        : 'text-slate-200/45'
                  }`}
                >
                  {word}
                  {idx < activeSentence.words.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </p>

          {/* Sleek segmented sentence progress hairlines */}
          <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
            {sentenceTimings.map((seg, sIdx) => {
              const fill =
                sIdx < activeSentenceIndex
                  ? 1
                  : sIdx === activeSentenceIndex
                    ? localProgress
                    : 0;
              return (
                <div
                  key={`${currentEra.id}-seg-${seg.startRatio}-${sIdx}`}
                  className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/12"
                >
                  <div
                    className="h-full origin-left bg-gradient-to-r from-[#34d399]/90 via-[#ffd23f] to-[#38bdf8]/90 transition-transform duration-100 ease-linear"
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </footer>

      {/* Single-Tap Intro Curtain featuring Joni's short self-introduction */}
      {!started && (
        <div
          role="button"
          tabIndex={0}
          onClick={handleStart}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleStart();
            }
          }}
          className="sea-backdrop absolute inset-0 z-40 flex cursor-pointer items-center justify-center p-6 backdrop-blur-md focus-visible:ring-2 focus-visible:ring-[#ffd23f] focus-visible:outline-none"
        >
          <div className="w-full max-w-md text-center">
            <div className="mx-auto mb-3 flex justify-center">
              <NarratorMascot
                visible={true}
                talking={false}
                amplitude={0}
                lookX={mascotPlacement.lookX}
                lookY={mascotPlacement.lookY}
                size="lg"
              />
            </div>
            <p className="text-xs font-bold tracking-[0.2em] text-sky-300 uppercase">
              Atlas Sejarah Interaktif
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#ffd23f] drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)] sm:text-4xl">
              Petualangan Peta Kendal
            </h2>
            <p className="mt-3 text-sm leading-relaxed font-medium text-sky-100/90 sm:text-base">
              Halo, aku <span className="font-bold text-[#ffd23f]">Joni</span>! Pemandu wisata asal
              Kendal yang siap mengajakmu menelusuri sejarah pemekaran wilayah—dari Tugu &amp; Mijen
              sebelum 1976 serta Sukorejo bersama Pageruyung hingga genap 20 kecamatan masa kini.
            </p>

            <p className="mt-7 inline-block border-b border-[#ffd23f]/60 pb-1 text-sm font-bold tracking-wide text-[#ffd23f] transition-opacity hover:opacity-85">
              Ketuk di mana saja untuk memulai
            </p>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMp4ModalOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#ffd23f]/40 bg-[#061822]/80 px-4 py-2.5 text-xs font-bold whitespace-nowrap text-[#ffd23f] transition-colors hover:border-[#ffd23f] hover:bg-[#ffd23f]/15 focus-visible:ring-2 focus-visible:ring-[#ffd23f] focus-visible:outline-none"
              >
                <Film className="h-3.5 w-3.5" />
                <span>Ekspor Video MP4</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Mp4ExportModal open={mp4ModalOpen} onClose={() => setMp4ModalOpen(false)} />
    </main>
  );
}
