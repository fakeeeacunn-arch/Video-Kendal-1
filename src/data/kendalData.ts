export type Point = [number, number];

/**
 * Geographically proportioned vertices for Kabupaten Kendal + Tugu & Mijen (Kota Semarang)
 * projected onto a 1000x720 SVG canvas:
 * - Prominent Tanjung Korowelang cape at the north coast (Cepiring–Patebon)
 * - Diagonal Kali Kuto western river border with Kab. Batang
 * - Southwest Plantungan highland boot & southeastern Limbangan–Boja wing
 * - Largest district Singorojo (central-south) and smallest district Ringinarum (central lowland)
 */
export const V: Record<string, Point> = {
  // North Coast (Laut Jawa, West -> East)
  KUTHO_MOUTH: [267, 227],
  ROW_MID_COAST: [314, 218],
  ROW_KAN_COAST: [356, 205],
  KAN_MID_COAST: [400, 184],
  KAN_CEP_COAST: [439, 168],
  CEP_PAT_COAST: [486, 143],
  CAPE_TIP: [532, 140],
  PAT_KDL_COAST: [574, 180],
  KDL_BRA_COAST: [615, 219],
  BRA_KAL_COAST: [655, 252],
  KAL_TUG_COAST: [705, 265],
  TUG_SMG_COAST: [786, 278],

  // Western Border (Kali Kuto & Kab. Batang, North -> South)
  ROW_WEL_WEST: [236, 273],
  WEL_WEST_BEND: [221, 304],
  WEL_PAG_WEST: [200, 342],
  PAG_PLA_WEST: [175, 393],
  PLA_NW_BEND: [147, 431],
  PLA_WEST_MID: [141, 503],
  PLA_SW_TIP: [160, 566],

  // Southern & Southeastern Border (Temanggung & Kab. Semarang)
  PLA_SUK_BOT: [225, 554],
  SUK_SOUTH_BEND: [278, 533],
  SUK_PAT_BOT: [334, 520],
  PAT_SOUTH_MID: [408, 495],
  PAT_SIN_BOT: [475, 500],
  SIN_SOUTH_DIP: [563, 524],
  SIN_LIM_BOT: [621, 541],
  LIM_SW_TIP: [662, 602],
  LIM_SE_TIP: [740, 610],
  LIM_BOJ_EAST: [777, 546],
  BOJ_EAST_TIP: [783, 480],

  // Eastern Corridor (Tugu & Mijen outer border with Kota Semarang)
  BOJ_MIJ_EAST: [771, 439],
  MIJ_SE_CORNER: [808, 424],
  MIJ_NE_CORNER: [814, 358],
  TUG_SMG_MID: [796, 316],

  // Interior Shared Vertices (Pesisir & Dataran Tengah)
  ROW_WEL_MID: [296, 272],
  ROW_KAN_MID: [352, 260],
  KAN_CEP_MID: [418, 248],
  KAN_GEM_MID: [410, 268],
  CEP_PAT_MID: [474, 212],
  CEP_GEM_BOT: [462, 246],
  PAT_KDL_MID: [542, 240],
  PAT_NGA_MID: [524, 272],
  PAT_PEG_MID: [500, 266],
  KDL_NGA_MID: [562, 276],
  KDL_BRA_MID: [598, 258],
  KDL_NGA_RIGHT: [586, 288],
  BRA_KAL_MID: [642, 294],
  BRA_KALS_MID: [612, 316],
  KAL_KALS_MID: [674, 302],
  KAL_TUG_MID: [696, 312],
  MIJ_NW: [735, 316],

  // Interior Shared Vertices (Tengah & Selatan)
  PAG_TOP: [275, 336],
  WEL_RIN_BOT: [340, 322],
  RIN_GEM_BOT: [392, 318],
  GEM_PEG_MID: [452, 286],
  GEM_PEG_BOT: [448, 336],
  PEG_NGA_MID: [504, 304],
  PEG_NGA_BOT: [498, 344],
  NGA_SIN_MID: [538, 348],
  NGA_BRA_BOT: [575, 334],
  RIN_PAT_TOP: [368, 355],
  PAG_NW_BEND: [228, 398],
  PLA_PAG_SUK: [232, 456],
  PLA_SUK_MID: [228, 505],
  PAG_SUK_MID: [285, 444],
  PAG_PAT_MID: [356, 428],
  SUK_PAT_MID: [346, 478],
  PAT_SIN_MID: [484, 424],
  SIN_KALS_NW: [595, 366],
  SIN_KALS_MID: [646, 396],
  KALS_MIJ_MID: [698, 358],
  KALS_MIJ_BOT: [694, 408],
  KALS_BOJ_MID: [662, 412],
  BOJ_MIJ_MID: [732, 428],
  SIN_BOJ_MID: [638, 456],
  SIN_BOJ_LIM: [626, 496],
  BOJ_LIM_MID: [706, 514],
};

export interface District {
  id: string;
  name: string;
  color: string;
  labelPos: Point;
  /** Relative text scale based on district polygon size (auto-expands on zoom) */
  labelScale?: number;
  pts: Point[];
  parentId?: string;
  splitEra?: number;
  exKendalEra?: number;
  zone: 'Pesisir Utara' | 'Dataran Tengah' | 'Pegunungan Selatan' | 'Eks-Wilayah Kendal';
  formedLabel: string;
  legalBasis: string;
  summary: string;
}

export const DISTRICTS: District[] = [
  {
    id: 'rowosari',
    name: 'Rowosari',
    color: '#8b5cf6',
    labelPos: [302, 244],
    labelScale: 0.88,
    pts: [
      V.KUTHO_MOUTH,
      V.ROW_MID_COAST,
      V.ROW_KAN_COAST,
      V.ROW_KAN_MID,
      V.ROW_WEL_MID,
      V.ROW_WEL_WEST,
    ],
    parentId: 'weleri',
    splitEra: 2,
    zone: 'Pesisir Utara',
    formedLabel: '1992 (Pemekaran Weleri)',
    legalBasis: 'PP No. 50 Tahun 1992',
    summary:
      'Dulu ikut Weleri, eh lama-lama kawasan pesisir Kali Kuto ini makin ramai! Akhirnya pada 1992 Rowosari resmi berdiri sendiri menjaga gerbang barat laut Kendal yang berbatasan langsung dengan Batang.',
  },
  {
    id: 'kangkung',
    name: 'Kangkung',
    color: '#6366f1',
    labelPos: [396, 222],
    labelScale: 0.85,
    pts: [
      V.ROW_KAN_COAST,
      V.KAN_MID_COAST,
      V.KAN_CEP_COAST,
      V.KAN_CEP_MID,
      V.KAN_GEM_MID,
      V.ROW_KAN_MID,
    ],
    parentId: 'cepiring',
    splitEra: 2,
    zone: 'Pesisir Utara',
    formedLabel: '1992 (Pemekaran Cepiring)',
    legalBasis: 'PP No. 50 Tahun 1992',
    summary:
      'Namanya bikin lapar, padahal wilayah pantura ini gudangnya hasil tani dan tambak! Kangkung resmi berpisah dari Cepiring pada 1992 supaya warga pesisir tak perlu jauh-jauh mengurus administrasi.',
  },
  {
    id: 'cepiring',
    name: 'Cepiring',
    color: '#3b82f6',
    labelPos: [448, 204],
    labelScale: 0.78,
    pts: [
      V.KAN_CEP_COAST,
      V.CEP_PAT_COAST,
      V.CEP_PAT_MID,
      V.CEP_GEM_BOT,
      V.KAN_CEP_MID,
    ],
    zone: 'Pesisir Utara',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Legenda gula dari jalur pantura! Cepiring adalah salah satu kecamatan senior di sisi barat Tanjung Korowelang yang punya pabrik gula bersejarah sekaligus menjadi kakak kandung bagi Kecamatan Kangkung.',
  },
  {
    id: 'patebon',
    name: 'Patebon',
    color: '#eab308',
    labelPos: [518, 206],
    labelScale: 0.88,
    pts: [
      V.CEP_PAT_COAST,
      V.CAPE_TIP,
      V.PAT_KDL_COAST,
      V.PAT_KDL_MID,
      V.PAT_NGA_MID,
      V.PAT_PEG_MID,
      V.CEP_GEM_BOT,
      V.CEP_PAT_MID,
    ],
    zone: 'Pesisir Utara',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Penjaga Tanjung Korowelang yang menjorok paling jauh ke Laut Jawa! Patebon memeluk sisi utara dan barat Ibu Kota Kendal serta menjadi muara Sungai Kali Bodri.',
  },
  {
    id: 'kendal',
    name: 'Kendal',
    color: '#f97316',
    labelPos: [574, 246],
    labelScale: 0.82,
    pts: [
      V.PAT_KDL_COAST,
      V.KDL_BRA_COAST,
      V.KDL_BRA_MID,
      V.KDL_NGA_RIGHT,
      V.KDL_NGA_MID,
      V.PAT_NGA_MID,
      V.PAT_KDL_MID,
    ],
    zone: 'Pesisir Utara',
    formedLabel: 'Ibu Kota Kabupaten (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Inilah bos besarnya alias ibu kota Kabupaten Kendal! Dari sinilah pusat pemerintahan berdenyut, berbatasan dengan Laut Jawa di utara dan diapit Patebon serta Brangsong.',
  },
  {
    id: 'brangsong',
    name: 'Brangsong',
    color: '#ef4444',
    labelPos: [618, 274],
    labelScale: 0.8,
    pts: [
      V.KDL_BRA_COAST,
      V.BRA_KAL_COAST,
      V.BRA_KAL_MID,
      V.BRA_KALS_MID,
      V.NGA_BRA_BOT,
      V.KDL_NGA_RIGHT,
      V.KDL_BRA_MID,
    ],
    zone: 'Pesisir Utara',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Penghubung setia antara Kota Kendal dan Kaliwungu! Brangsong membentang dari teluk pantura hingga berbatasan dengan Ngampel dan Kaliwungu Selatan di pedalaman.',
  },
  {
    id: 'kaliwungu',
    name: 'Kaliwungu',
    color: '#f43f5e',
    labelPos: [672, 282],
    labelScale: 0.8,
    pts: [
      V.BRA_KAL_COAST,
      V.KAL_TUG_COAST,
      V.KAL_TUG_MID,
      V.KAL_KALS_MID,
      V.BRA_KAL_MID,
    ],
    zone: 'Pesisir Utara',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Dikenal sebagai Kota Santri sekaligus motor industri di timur Kendal. Saking padat dan sibuknya wilayah ini, bagian selatannya pun dimekarkan jadi Kaliwungu Selatan!',
  },
  {
    id: 'tugu',
    name: 'Tugu',
    color: '#ec4899',
    labelPos: [748, 292],
    labelScale: 0.88,
    pts: [
      V.KAL_TUG_COAST,
      V.TUG_SMG_COAST,
      V.TUG_SMG_MID,
      V.MIJ_NW,
      V.KAL_TUG_MID,
    ],
    exKendalEra: 1,
    zone: 'Eks-Wilayah Kendal',
    formedLabel: 'Masuk Kota Semarang (1976)',
    legalBasis: 'PP No. 16 Tahun 1976',
    summary:
      'Jangan kaget! Sebelum 1976, koridor pesisir timur ini KTP-nya masih Kendal asli. Setelah Kota Semarang memperluas wilayah lewat PP 16/1976, Tugu resmi pindah alamat ke Semarang.',
  },
  {
    id: 'weleri',
    name: 'Weleri',
    color: '#a855f7',
    labelPos: [274, 304],
    labelScale: 0.94,
    pts: [
      V.ROW_WEL_WEST,
      V.ROW_WEL_MID,
      V.ROW_KAN_MID,
      V.WEL_RIN_BOT,
      V.PAG_TOP,
      V.WEL_PAG_WEST,
      V.WEL_WEST_BEND,
    ],
    zone: 'Dataran Tengah',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Kota niaga tersibuk di barat Kendal yang dipeluk aliran Kali Kuto! Dulu tangannya panjang sampai ke pantai Rowosari, sebelum akhirnya Rowosari berpisah dan Weleri fokus melayani koridor barat.',
  },
  {
    id: 'ringinarum',
    name: 'Ringinarum',
    color: '#0ea5e9',
    labelPos: [376, 290],
    labelScale: 0.72,
    pts: [
      V.ROW_KAN_MID,
      V.KAN_GEM_MID,
      V.RIN_GEM_BOT,
      V.WEL_RIN_BOT,
    ],
    parentId: 'gemuh',
    splitEra: 3,
    zone: 'Dataran Tengah',
    formedLabel: '2002 (Pemekaran Gemuh)',
    legalBasis: 'Perda Kab. Kendal No. 1/2002',
    summary:
      'Kecamatan mungil terpadat di daftar wilayah Kendal! Lahir 14 Maret 2002 karena wilayah Gemuh dulu terlalu luas, Ringinarum jadi penghubung subur antara Weleri, Kangkung, Gemuh, dan Pageruyung.',
  },
  {
    id: 'gemuh',
    name: 'Gemuh',
    color: '#22c55e',
    labelPos: [428, 294],
    labelScale: 0.82,
    pts: [
      V.KAN_CEP_MID,
      V.CEP_GEM_BOT,
      V.PAT_PEG_MID,
      V.GEM_PEG_MID,
      V.GEM_PEG_BOT,
      V.RIN_GEM_BOT,
      V.KAN_GEM_MID,
    ],
    zone: 'Dataran Tengah',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Lumbung pertanian di jantung dataran tengah Kendal. Saking luas desanya di era dulu, Gemuh rela melepas sebagian wilayah baratnya untuk melahirkan Kecamatan Ringinarum.',
  },
  {
    id: 'pegandon',
    name: 'Pegandon',
    color: '#10b981',
    labelPos: [476, 308],
    labelScale: 0.76,
    pts: [
      V.GEM_PEG_MID,
      V.PAT_PEG_MID,
      V.PEG_NGA_MID,
      V.PEG_NGA_BOT,
      V.GEM_PEG_BOT,
    ],
    zone: 'Dataran Tengah',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Tetangga dekat Patebon di tepi Kali Bodri. Pada 2002, dua belas desa di sisi timurnya berpisah membentuk Kecamatan Ngampel agar pelayanan warga makin ngebut.',
  },
  {
    id: 'ngampel',
    name: 'Ngampel',
    color: '#14b8a6',
    labelPos: [538, 314],
    labelScale: 0.76,
    pts: [
      V.PAT_PEG_MID,
      V.PAT_NGA_MID,
      V.KDL_NGA_MID,
      V.KDL_NGA_RIGHT,
      V.NGA_BRA_BOT,
      V.NGA_SIN_MID,
      V.PEG_NGA_BOT,
      V.PEG_NGA_MID,
    ],
    parentId: 'pegandon',
    splitEra: 3,
    zone: 'Dataran Tengah',
    formedLabel: '2002 (Pemekaran Pegandon)',
    legalBasis: 'Perda Kab. Kendal No. 1/2002',
    summary:
      'Resmi dilantik bareng Ringinarum pada 14 Maret 2002! Berpisah dari Pegandon, Ngampel kini punya posisi emas tepat di selatan Ibu Kota Kendal dan sebelah barat Brangsong.',
  },
  {
    id: 'kals',
    name: 'Kaliwungu Sel.',
    color: '#06b6d4',
    labelPos: [646, 352],
    labelScale: 0.86,
    pts: [
      V.NGA_BRA_BOT,
      V.BRA_KALS_MID,
      V.BRA_KAL_MID,
      V.KAL_KALS_MID,
      V.KAL_TUG_MID,
      V.KALS_MIJ_MID,
      V.KALS_MIJ_BOT,
      V.KALS_BOJ_MID,
      V.SIN_KALS_MID,
      V.SIN_KALS_NW,
    ],
    parentId: 'kaliwungu',
    splitEra: 4,
    zone: 'Dataran Tengah',
    formedLabel: '2006–2007 (Pemekaran Kaliwungu)',
    legalBasis: 'Perda Kab. Kendal No. 5/2006',
    summary:
      'Si bungsu di keluarga Kendal! Lahir lewat Perda No. 5 Tahun 2006 untuk mengimbangi pesatnya pertumbuhan industri di selatan Kaliwungu, berbatasan langsung dengan Mijen dan Boja.',
  },
  {
    id: 'mijen',
    name: 'Mijen',
    color: '#fbbf24',
    labelPos: [754, 378],
    labelScale: 0.96,
    pts: [
      V.KAL_TUG_MID,
      V.MIJ_NW,
      V.TUG_SMG_MID,
      V.MIJ_NE_CORNER,
      V.MIJ_SE_CORNER,
      V.BOJ_MIJ_EAST,
      V.BOJ_MIJ_MID,
      V.KALS_MIJ_BOT,
      V.KALS_MIJ_MID,
    ],
    exKendalEra: 1,
    zone: 'Eks-Wilayah Kendal',
    formedLabel: 'Masuk Kota Semarang (1976)',
    legalBasis: 'PP No. 16 Tahun 1976',
    summary:
      'Kawasan sejuk penuh kebun buah di koridor timur ini dulu juga milik Kendal! Bersama Tugu, Mijen resmi diboyong Kota Semarang pada 1976—tapi soal berbatasan langsung dengan Boja dan Kaliwungu Selatan, mereka tetap tetangga akrab.',
  },
  {
    id: 'plantungan',
    name: 'Plantungan',
    color: '#84cc16',
    labelPos: [184, 488],
    labelScale: 0.94,
    pts: [
      V.PAG_PLA_WEST,
      V.PAG_NW_BEND,
      V.PLA_PAG_SUK,
      V.PLA_SUK_MID,
      V.PLA_SUK_BOT,
      V.PLA_SW_TIP,
      V.PLA_WEST_MID,
      V.PLA_NW_BEND,
    ],
    zone: 'Pegunungan Selatan',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Semenanjung pegunungan di ujung barat daya Kendal! Plantungan berudara sejuk di ketinggian ±697 mdpl, memeluk perbatasan Kabupaten Batang di barat serta lereng Gunung Prahu di selatan.',
  },
  {
    id: 'pageruyung',
    name: 'Pageruyung',
    color: '#16a34a',
    labelPos: [284, 386],
    labelScale: 0.94,
    pts: [
      V.WEL_PAG_WEST,
      V.PAG_TOP,
      V.WEL_RIN_BOT,
      V.RIN_PAT_TOP,
      V.PAG_PAT_MID,
      V.PAG_SUK_MID,
      V.PLA_PAG_SUK,
      V.PAG_NW_BEND,
      V.PAG_PLA_WEST,
    ],
    zone: 'Pegunungan Selatan',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Kakak tertua di dataran tinggi selatan! Berada tepat di selatan Weleri dan utara Sukorejo, Pageruyung dahulu membawahi seluruh wilayah Sukorejo sebelum adiknya mandiri pada 1981.',
  },
  {
    id: 'sukorejo',
    name: 'Sukorejo',
    color: '#65a30d',
    labelPos: [286, 492],
    labelScale: 0.94,
    pts: [
      V.PLA_PAG_SUK,
      V.PAG_SUK_MID,
      V.PAG_PAT_MID,
      V.SUK_PAT_MID,
      V.SUK_PAT_BOT,
      V.SUK_SOUTH_BEND,
      V.PLA_SUK_BOT,
      V.PLA_SUK_MID,
    ],
    parentId: 'pageruyung',
    splitEra: 2,
    zone: 'Pegunungan Selatan',
    formedLabel: '1981 (Pemekaran Pageruyung)',
    legalBasis: 'PP No. 13 Tahun 1980',
    summary:
      'Fun fact wajib tahu: Sukorejo dulunya ikut Kecamatan Pageruyung! Baru lewat PP No. 13 Tahun 1980 dan pelantikan camat perdananya di Februari 1981, Sukorejo resmi berdiri sendiri di selatan Pageruyung.',
  },
  {
    id: 'patean',
    name: 'Patean',
    color: '#059669',
    labelPos: [416, 416],
    labelScale: 0.98,
    pts: [
      V.WEL_RIN_BOT,
      V.RIN_GEM_BOT,
      V.GEM_PEG_BOT,
      V.PEG_NGA_BOT,
      V.PAT_SIN_MID,
      V.PAT_SIN_BOT,
      V.PAT_SOUTH_MID,
      V.SUK_PAT_BOT,
      V.SUK_PAT_MID,
      V.PAG_PAT_MID,
      V.RIN_PAT_TOP,
    ],
    zone: 'Pegunungan Selatan',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Terkenal dengan jambu getas merah dan perkebunan tehnya! Patean duduk manis di antara Pageruyung–Sukorejo dan Singorojo, langsung menghadap perbatasan Kabupaten Temanggung di selatan.',
  },
  {
    id: 'singorojo',
    name: 'Singorojo',
    color: '#0d9488',
    labelPos: [558, 434],
    labelScale: 1.08,
    pts: [
      V.PEG_NGA_BOT,
      V.NGA_SIN_MID,
      V.NGA_BRA_BOT,
      V.SIN_KALS_NW,
      V.SIN_KALS_MID,
      V.SIN_BOJ_MID,
      V.SIN_BOJ_LIM,
      V.SIN_LIM_BOT,
      V.SIN_SOUTH_DIP,
      V.PAT_SIN_BOT,
      V.PAT_SIN_MID,
    ],
    zone: 'Pegunungan Selatan',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Kecamatan paling luas se-Kabupaten Kendal! Wilayahnya membentang gagah di jantung tengah-selatan, dari batas Ngampel dan Kaliwungu Selatan hingga perbatasan Temanggung.',
  },
  {
    id: 'limbangan',
    name: 'Limbangan',
    color: '#0891b2',
    labelPos: [692, 558],
    labelScale: 0.94,
    pts: [
      V.SIN_BOJ_LIM,
      V.BOJ_LIM_MID,
      V.LIM_BOJ_EAST,
      V.LIM_SE_TIP,
      V.LIM_SW_TIP,
      V.SIN_LIM_BOT,
    ],
    zone: 'Pegunungan Selatan',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Sayap paling tenggara Kendal di lereng Gunung Ungaran! Limbangan terkenal dengan pemandian air panas Gonoharjo serta udara pegunungan yang berbatasan langsung dengan Kabupaten Semarang.',
  },
  {
    id: 'boja',
    name: 'Boja',
    color: '#0284c7',
    labelPos: [706, 468],
    labelScale: 1.0,
    pts: [
      V.SIN_KALS_MID,
      V.KALS_BOJ_MID,
      V.KALS_MIJ_BOT,
      V.BOJ_MIJ_MID,
      V.BOJ_MIJ_EAST,
      V.BOJ_EAST_TIP,
      V.LIM_BOJ_EAST,
      V.BOJ_LIM_MID,
      V.SIN_BOJ_LIM,
      V.SIN_BOJ_MID,
    ],
    zone: 'Pegunungan Selatan',
    formedLabel: 'Wilayah Induk (< 1976)',
    legalBasis: 'Kecamatan Asal',
    summary:
      'Kota satelit yang selalu ramai di timur Kendal! Berbatasan akrab dengan Mijen di utara dan Limbangan di selatan, Boja jadi gerbang utama penikmat kopi dan kuliner sejuk.',
  },
];

export interface MapCallout {
  id: string;
  text: string;
  x: number;
  y: number;
  tone?: 'gold' | 'coral' | 'emerald';
}

export interface SentenceFocus {
  /** Point in 1000x720 map coordinates to point and highlight during this sentence */
  point: Point;
  /** Optional mid-sentence second target when a sentence discusses multiple districts */
  midPoint?: Point;
}

export interface Era {
  id: string;
  year: string;
  shortTab: string;
  badge: string;
  subtitle: string;
  narration: string;
  districtCount: number;
  /** Center point in 1000x720 SVG coordinates to focus camera on */
  focus: { cx: number; cy: number; zoom: number };
  /** Target district points per spoken sentence so the mascot floats and points accurately */
  sentenceTargets: SentenceFocus[];
  highlightIds: string[];
  /** District IDs actively undergoing morphing/color transition in this era */
  morphIds: string[];
  /** Continuous SVG polyline sequences representing new/splitting boundaries to draw progressively */
  splitSeams: { points: Point[]; color: string }[];
  callouts: MapCallout[];
  burstPts: Point[];
}

export const ERAS: Era[] = [
  {
    id: 'pre-1976',
    year: 'SEBELUM 1976',
    shortTab: '< 1976',
    badge: '16 Kecamatan · Wilayah Awal',
    subtitle: 'Tugu & Mijen masih milik Kendal, dan Sukorejo masih ikut Pageruyung!',
    narration:
      'Halo, salam kenal, aku Joni—pemandu wisata yang siap mengajakmu keliling Kendal tempo dulu! Sebelum tahun 1976, wilayah Kendal itu lebih lebar ke timur—Tugu dan Mijen masih satu KTP sama Kendal, lho. Oh iya, tengok juga ke selatan: Sukorejo waktu itu belum pisah rumah, alias masih ikut kakaknya, Kecamatan Pageruyung!',
    districtCount: 16,
    focus: { cx: 485, cy: 375, zoom: 1.02 },
    sentenceTargets: [
      { point: [520, 290] },
      { point: [748, 292], midPoint: [754, 378] },
      { point: [286, 486], midPoint: [284, 396] },
    ],
    highlightIds: ['tugu', 'mijen', 'pageruyung', 'sukorejo'],
    morphIds: [],
    splitSeams: [],
    callouts: [
      { id: 'c-awal-timur', text: 'Tugu & Mijen masih milik Kendal!', x: 752, y: 256, tone: 'gold' },
      { id: 'c-awal-selatan', text: 'Sukorejo masih ikut Pageruyung!', x: 285, y: 424, tone: 'emerald' },
    ],
    burstPts: [],
  },
  {
    id: '1976',
    year: 'TAHUN 1976',
    shortTab: '1976',
    badge: '14 Kecamatan · PP No. 16/1976',
    subtitle: 'Semarang datang melamar—Tugu dan Mijen resmi pindah rumah!',
    narration:
      'Nah, di tahun 1976 terjadilah peristiwa pindahan terbesar! Lewat PP Nomor 16 Tahun 1976, Kota Semarang memperluas wilayah, jadi Kecamatan Tugu dan Mijen resmi pamit bergabung ke Semarang. Kendal pun menyisakan empat belas kecamatan yang tetap kompak.',
    districtCount: 14,
    focus: { cx: 718, cy: 345, zoom: 1.56 },
    sentenceTargets: [
      { point: [750, 336] },
      { point: [748, 292], midPoint: [754, 378] },
      { point: [646, 335] },
    ],
    highlightIds: ['tugu', 'mijen'],
    morphIds: ['tugu', 'mijen'],
    splitSeams: [
      {
        points: [
          V.KAL_TUG_COAST,
          V.KAL_TUG_MID,
          V.KALS_MIJ_MID,
          V.KALS_MIJ_BOT,
          V.BOJ_MIJ_MID,
          V.BOJ_MIJ_EAST,
        ],
        color: '#ff5a5f',
      },
    ],
    callouts: [
      { id: 'c-tugu', text: 'Tugu → Kota Semarang', x: 748, y: 274, tone: 'coral' },
      { id: 'c-mijen', text: 'Mijen → Kota Semarang', x: 754, y: 364, tone: 'coral' },
    ],
    burstPts: [
      [748, 292],
      [754, 378],
    ],
  },
  {
    id: '1981-1992',
    year: '1981 – 1992',
    shortTab: '1981–92',
    badge: '17 Kecamatan · PP 13/1980 & PP 50/1992',
    subtitle: 'Sukorejo mandiri dari Pageruyung (1981), disusul Rowosari & Kangkung (1992)!',
    narration:
      'Beranjak ke periode 1981 sampai 1992, selatan dan pantura sama-sama pecah telur! Sukorejo akhirnya berani mandiri dari Pageruyung di tahun 1981, lalu disusul Rowosari yang pisah dari Weleri dan Kangkung dari Cepiring pada 1992. Totalnya langsung loncat jadi tujuh belas kecamatan!',
    districtCount: 17,
    focus: { cx: 318, cy: 355, zoom: 1.26 },
    sentenceTargets: [
      { point: [286, 468], midPoint: [345, 240] },
      { point: [286, 492], midPoint: [348, 234] },
      { point: [396, 222] },
    ],
    highlightIds: ['sukorejo', 'rowosari', 'kangkung'],
    morphIds: ['sukorejo', 'rowosari', 'kangkung'],
    splitSeams: [
      {
        points: [V.PLA_PAG_SUK, V.PAG_SUK_MID, V.PAG_PAT_MID],
        color: '#ffd23f',
      },
      {
        points: [V.ROW_WEL_WEST, V.ROW_WEL_MID, V.ROW_KAN_MID, V.ROW_KAN_COAST],
        color: '#34d399',
      },
      {
        points: [V.ROW_KAN_MID, V.KAN_CEP_MID, V.KAN_CEP_COAST],
        color: '#34d399',
      },
    ],
    callouts: [
      { id: 'c-suko', text: 'Sukorejo mandiri (1981)!', x: 286, y: 478, tone: 'gold' },
      { id: 'c-rowo', text: 'Rowosari lahir (1992)!', x: 302, y: 230, tone: 'emerald' },
      { id: 'c-kang', text: 'Kangkung lahir (1992)!', x: 396, y: 206, tone: 'emerald' },
    ],
    burstPts: [
      [286, 492],
      [302, 244],
      [396, 222],
    ],
  },
  {
    id: '2002',
    year: 'TAHUN 2002',
    shortTab: '2002',
    badge: '19 Kecamatan · Perda No. 1/2002',
    subtitle: 'Biar warga tak kejauhan urus surat, Ringinarum & Ngampel resmi mekar!',
    narration:
      'Masuk tahun 2002, giliran dataran tengah yang rame pemekaran biar warga tak perlu jauh-jauh antre surat! Kecamatan Gemuh melahirkan Ringinarum, dan Kecamatan Pegandon melahirkan Ngampel pada Maret 2002. Sekarang Kendal sudah punya sembilan belas kecamatan!',
    districtCount: 19,
    focus: { cx: 458, cy: 298, zoom: 1.76 },
    sentenceTargets: [
      { point: [458, 300] },
      { point: [376, 290], midPoint: [538, 314] },
      { point: [476, 308] },
    ],
    highlightIds: ['ringinarum', 'ngampel'],
    morphIds: ['ringinarum', 'ngampel'],
    splitSeams: [
      {
        points: [V.ROW_KAN_MID, V.WEL_RIN_BOT, V.RIN_GEM_BOT, V.KAN_GEM_MID],
        color: '#ffd23f',
      },
      {
        points: [V.PAT_PEG_MID, V.PEG_NGA_MID, V.PEG_NGA_BOT],
        color: '#ffd23f',
      },
    ],
    callouts: [
      { id: 'c-ringin', text: 'Ringinarum mekar!', x: 376, y: 274, tone: 'gold' },
      { id: 'c-ngampel', text: 'Ngampel mekar!', x: 538, y: 298, tone: 'gold' },
    ],
    burstPts: [
      [376, 290],
      [538, 314],
    ],
  },
  {
    id: '2007',
    year: '2006 – 2007',
    shortTab: '2007',
    badge: '20 Kecamatan · Perda No. 5/2006',
    subtitle: 'Kaliwungu makin ngebut, bagian selatannya resmi jadi kecamatan ke-20!',
    narration:
      'Terakhir di era 2006 sampai 2007, kawasan industri Kaliwungu tumbuh makin ngebut! Supaya pelayanannya nggak keteteran, bagian selatannya resmi dimekarkan menjadi Kecamatan Kaliwungu Selatan. Kabupaten Kendal akhirnya genap punya dua puluh kecamatan!',
    districtCount: 20,
    focus: { cx: 646, cy: 325, zoom: 1.74 },
    sentenceTargets: [
      { point: [672, 282] },
      { point: [646, 352] },
      { point: [646, 352] },
    ],
    highlightIds: ['kals'],
    morphIds: ['kals'],
    splitSeams: [
      {
        points: [V.BRA_KAL_MID, V.KAL_KALS_MID, V.KAL_TUG_MID],
        color: '#34d399',
      },
    ],
    callouts: [
      { id: 'c-kals', text: 'Kaliwungu Selatan (Ke-20!)', x: 646, y: 334, tone: 'emerald' },
    ],
    burstPts: [[646, 352]],
  },
  {
    id: 'now',
    year: 'MASA KINI',
    shortTab: 'Kini',
    badge: '20 Kecamatan · Peta Lengkap',
    subtitle: 'Klik kecamatan mana saja untuk mengintip kisah uniknya masing-masing!',
    narration:
      'Taraa! Inilah wajah lengkap Kabupaten Kendal masa kini dengan dua puluh kecamatan dari ombak Laut Jawa sampai sejuknya lereng selatan. Penasaran sama kisah Pageruyung, Sukorejo, atau kecamatan lainnya? Silakan klik langsung di peta, ya!',
    districtCount: 20,
    focus: { cx: 470, cy: 375, zoom: 1.04 },
    sentenceTargets: [
      { point: [490, 310] },
      { point: [284, 396], midPoint: [286, 492] },
      { point: [558, 390] },
    ],
    highlightIds: [],
    morphIds: [],
    splitSeams: [],
    callouts: [],
    burstPts: [
      [286, 492],
      [302, 244],
      [396, 222],
      [376, 290],
      [538, 314],
      [646, 352],
    ],
  },
];
