import { DISTRICTS } from '../data/kendalData';
import { buildOrganicPolygonPath } from './bezierMorph';

export interface GeoLayerBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const GEO_BACKDROP_BOUNDS: GeoLayerBounds = {
  x: -260,
  y: 0,
  width: 1540,
  height: 940,
};

export const GEO_TOPO_BOUNDS: GeoLayerBounds = {
  x: 120,
  y: 125,
  width: 710,
  height: 500,
};

export const GEO_RIVER_BOUNDS: GeoLayerBounds = {
  x: 130,
  y: 130,
  width: 415,
  height: 375,
};

const SORTED_DISTRICTS = [...DISTRICTS].sort((a, b) => a.labelPos[1] - b.labelPos[1]);

export const STATIC_NEIGHBOR_PATHS = {
  batang: new Path2D(
    'M -260,210 L 267,227 L 236,273 L 221,304 L 200,342 L 175,393 L 147,431 L 141,503 L 160,566 L -260,566 Z',
  ),
  temanggung: new Path2D(
    'M -260,566 L 160,566 L 225,554 L 278,533 L 334,520 L 408,495 L 475,500 L 563,524 L 621,541 L 621,940 L -260,940 Z',
  ),
  kabSemarang: new Path2D(
    'M 621,541 L 662,602 L 740,610 L 777,546 L 783,480 L 1280,480 L 1280,940 L 621,940 Z',
  ),
  kotaSemarang: new Path2D(
    'M 786,278 L 910,270 L 1280,270 L 1280,480 L 783,480 L 771,439 L 808,424 L 814,358 L 796,316 Z',
  ),
};

export const CONTOUR_PATHS: { p: Path2D; stroke: string; width: number }[] = [
  { p: new Path2D('M 248,254 Q 320,236 392,218 T 498,166 Q 536,154 568,194 T 668,266 T 792,292'), stroke: 'rgba(68, 34, 12, 0.34)', width: 0.95 },
  { p: new Path2D('M 466,184 Q 524,158 558,198 Q 528,224 476,208 Z'), stroke: 'rgba(218, 165, 58, 0.36)', width: 1.05 },
  { p: new Path2D('M 232,282 Q 312,262 398,246 T 518,228 T 658,284 T 798,314'), stroke: 'rgba(218, 165, 58, 0.4)', width: 1.25 },
  { p: new Path2D('M 210,316 Q 290,295 376,282 T 488,268 Q 526,288 575,296 T 698,324 T 812,344'), stroke: 'rgba(72, 36, 14, 0.35)', width: 0.95 },
  { p: new Path2D('M 196,352 Q 284,332 372,320 T 495,314 T 632,344 T 808,376'), stroke: 'rgba(72, 36, 14, 0.38)', width: 1.0 },
  { p: new Path2D('M 182,386 Q 272,364 366,356 T 502,352 T 652,380 T 804,408'), stroke: 'rgba(218, 165, 58, 0.42)', width: 1.3 },
  { p: new Path2D('M 164,418 Q 254,394 354,390 T 504,386 T 668,414 T 788,442'), stroke: 'rgba(68, 34, 12, 0.4)', width: 1.0 },
  { p: new Path2D('M 150,446 Q 240,422 345,420 T 508,418 T 678,446 T 784,474'), stroke: 'rgba(72, 36, 14, 0.4)', width: 1.05 },
  { p: new Path2D('M 142,474 Q 232,450 338,448 T 512,448 T 684,474 T 782,504'), stroke: 'rgba(218, 165, 58, 0.44)', width: 1.35 },
  { p: new Path2D('M 140,510 Q 178,472 222,482 Q 236,522 204,552 Q 164,568 142,538 Z'), stroke: 'rgba(68, 34, 12, 0.42)', width: 1.05 },
  { p: new Path2D('M 155,514 Q 182,486 210,494 Q 220,520 198,542 Q 170,552 155,530 Z'), stroke: 'rgba(218, 165, 58, 0.45)', width: 1.25 },
  { p: new Path2D('M 170,516 Q 186,502 200,508 Q 204,522 192,532 Q 178,536 170,524 Z'), stroke: 'rgba(68, 34, 12, 0.44)', width: 0.95 },
  { p: new Path2D('M 234,536 Q 262,484 316,478 Q 344,504 328,532 Q 282,554 234,536 Z'), stroke: 'rgba(68, 34, 12, 0.42)', width: 1.05 },
  { p: new Path2D('M 252,530 Q 274,496 310,494 Q 326,512 314,530 Q 282,544 252,530 Z'), stroke: 'rgba(218, 165, 58, 0.46)', width: 1.3 },
  { p: new Path2D('M 270,524 Q 284,508 302,508 Q 310,518 300,528 Q 284,534 270,524 Z'), stroke: 'rgba(68, 34, 12, 0.45)', width: 1.0 },
  { p: new Path2D('M 358,476 Q 408,444 468,464 Q 478,494 432,506 Q 374,506 358,476 Z'), stroke: 'rgba(68, 34, 12, 0.4)', width: 1.0 },
  { p: new Path2D('M 378,476 Q 412,456 448,470 Q 452,488 422,494 Q 388,494 378,476 Z'), stroke: 'rgba(218, 165, 58, 0.42)', width: 1.2 },
  { p: new Path2D('M 488,478 Q 545,442 612,468 Q 624,514 574,528 Q 508,522 488,478 Z'), stroke: 'rgba(68, 34, 12, 0.4)', width: 1.0 },
  { p: new Path2D('M 514,482 Q 554,458 594,478 Q 600,506 566,514 Q 526,510 514,482 Z'), stroke: 'rgba(218, 165, 58, 0.44)', width: 1.25 },
  { p: new Path2D('M 538,486 Q 558,474 578,486 Q 578,500 558,502 Q 540,498 538,486 Z'), stroke: 'rgba(68, 34, 12, 0.42)', width: 0.95 },
  { p: new Path2D('M 632,516 Q 694,480 768,502 Q 778,568 732,606 Q 664,606 632,516 Z'), stroke: 'rgba(68, 34, 12, 0.44)', width: 1.05 },
  { p: new Path2D('M 648,530 Q 698,496 758,518 Q 766,568 726,598 Q 670,596 648,530 Z'), stroke: 'rgba(218, 165, 58, 0.48)', width: 1.35 },
  { p: new Path2D('M 664,544 Q 702,514 748,534 Q 752,570 720,590 Q 678,588 664,544 Z'), stroke: 'rgba(68, 34, 12, 0.46)', width: 1.05 },
  { p: new Path2D('M 680,558 Q 706,536 736,550 Q 738,574 714,584 Q 688,582 680,558 Z'), stroke: 'rgba(218, 165, 58, 0.48)', width: 1.25 },
  { p: new Path2D('M 695,568 Q 710,556 724,564 Q 722,576 708,578 Q 696,576 695,568 Z'), stroke: 'rgba(68, 34, 12, 0.46)', width: 0.95 },
];

export const RIVER_PATHS = [
  { p: new Path2D('M 526,144 Q 512,215 478,270 T 456,356 T 424,492'), width: 2.3 },
  { p: new Path2D('M 267,227 Q 238,275 218,312 T 182,388 T 144,485'), width: 2.8 },
];

export const KENDAL_LAND_CLIP = (() => {
  const combined = new Path2D();
  for (const dist of SORTED_DISTRICTS) {
    combined.addPath(new Path2D(buildOrganicPolygonPath(dist.pts, new Set(), 0)));
  }
  return combined;
})();

const ELEVATION_LABELS: [string, number, number][] = [
  ['10m', 522, 176],
  ['120m', 450, 325],
  ['350m', 252, 422],
  ['700m', 306, 534],
  ['950m', 734, 592],
];

export function drawStaticNeighborRegencies(
  ctx: CanvasRenderingContext2D,
  offsetX = 0,
  offsetY = 0,
): void {
  ctx.save();
  if (offsetX !== 0 || offsetY !== 0) {
    ctx.translate(offsetX, offsetY);
  }

  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.5;
  ctx.fillStyle = '#0b222e';
  ctx.strokeStyle = 'rgba(125,211,252,0.22)';
  for (const p of [
    STATIC_NEIGHBOR_PATHS.batang,
    STATIC_NEIGHBOR_PATHS.temanggung,
    STATIC_NEIGHBOR_PATHS.kabSemarang,
  ]) {
    ctx.fill(p);
    ctx.stroke(p);
  }
  ctx.fillStyle = '#132d3b';
  ctx.strokeStyle = 'rgba(255,90,95,0.34)';
  ctx.fill(STATIC_NEIGHBOR_PATHS.kotaSemarang);
  ctx.stroke(STATIC_NEIGHBOR_PATHS.kotaSemarang);

  ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(148,197,219,0.55)';
  ctx.fillText('KAB. BATANG', 84, 392);
  ctx.fillText('KAB. TEMANGGUNG', 380, 606);
  ctx.fillText('KAB. SEMARANG', 845, 585);
  ctx.fillStyle = 'rgba(253,164,175,0.8)';
  ctx.fillText('KOTA SEMARANG', 908, 374);

  ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(186,230,253,0.45)';
  ctx.fillText('L A U T   J A W A', 510, 90);
  ctx.restore();
}

export function drawStaticTopographicContours(
  ctx: CanvasRenderingContext2D,
  offsetX = 0,
  offsetY = 0,
): void {
  ctx.save();
  ctx.translate(offsetX, offsetY - 3.8);
  ctx.clip(KENDAL_LAND_CLIP);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const c of CONTOUR_PATHS) {
    ctx.strokeStyle = c.stroke;
    ctx.lineWidth = c.width;
    ctx.stroke(c.p);
  }
  ctx.font = '700 6.8px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(48, 22, 6, 0.65)';
  ctx.fillStyle = 'rgba(245, 206, 118, 0.62)';
  for (const [label, lx, ly] of ELEVATION_LABELS) {
    ctx.strokeText(label, lx, ly);
    ctx.fillText(label, lx, ly);
  }
  ctx.restore();
}

export function drawStaticRivers(
  ctx: CanvasRenderingContext2D,
  offsetX = 0,
  offsetY = 0,
): void {
  ctx.save();
  ctx.translate(offsetX, offsetY - 3.2);
  ctx.globalAlpha = 0.48;
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineCap = 'round';
  for (const r of RIVER_PATHS) {
    ctx.lineWidth = r.width;
    ctx.stroke(r.p);
  }
  ctx.restore();
}
