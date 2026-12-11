import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapLibreDesign,
  MapLibreMapView2D,
  useMapLibreViewState,
} from '@mapconductor/react-for-maplibre';
import {
  ImageIcon,
  createGeoPoint,
  createGeoRectBounds,
  createGroundImageState,
  createMapCameraPosition,
  createMarkerState,
} from '@mapconductor/js-sdk-core';
import { GroundImage, InfoBubble, Marker } from '@mapconductor/js-sdk-react';
import 'maplibre-gl/dist/maplibre-gl.css';

type Category =
  | 'university'
  | 'station'
  | 'cafe'
  | 'animal'
  | 'night'
  | 'mountain';

type IconKind =
  | 'school'
  | 'train'
  | 'coffee'
  | 'cake'
  | 'tea'
  | 'wagashi'
  | 'leaf'
  | 'slice'
  | 'squirrel'
  | 'moon'
  | 'mountain';

type Spot = {
  id: string;
  name: string;
  category: Category;
  icon: IconKind;
  description: string;
  latitude: number;
  longitude: number;
  // 写真のURL（未設定ならイラストを表示）
  photo?: string;
};

const CATEGORY_COLOR: Record<Category, string> = {
  university: '#e11d48',
  station: '#2563eb',
  cafe: '#f97316',
  animal: '#16a34a',
  night: '#4f46e5',
  mountain: '#0284c7',
};

const CATEGORY_LABEL: Record<Category, string> = {
  university: '大学',
  station: '駅',
  cafe: 'カフェ・スイーツ',
  animal: '動物',
  night: '夜景スポット（穴場）',
  mountain: '山',
};

// 玉川学園周辺のおすすめスポット、横浜の夜景スポット、富士山
const SPOTS: Spot[] = [
  {
    id: 'tamagawa-university',
    name: '玉川大学',
    category: 'university',
    icon: 'school',
    description: '緑豊かな丘の上のキャンパス。教育博物館もあります。',
    latitude: 35.5689,
    longitude: 139.4727,
  },
  {
    id: 'tamagawagakuen-mae',
    name: '玉川学園前駅',
    category: 'station',
    icon: 'train',
    description: '小田急小田原線の駅。学園の街の玄関口です。',
    latitude: 35.5634,
    longitude: 139.4633,
  },
  {
    id: 'tamagawa-coffee-club',
    name: 'Tamagawa Coffee Club',
    category: 'cafe',
    icon: 'coffee',
    description: '朝8:30から開いている喫茶店。テラス席もあります。',
    latitude: 35.5624,
    longitude: 139.4624,
  },
  {
    id: 'pecora',
    name: 'Pecora',
    category: 'cafe',
    icon: 'cake',
    description: 'ふわふわのシフォンケーキ専門店。ランチもあります。',
    latitude: 35.5641,
    longitude: 139.4644,
  },
  {
    id: 'space-lana',
    name: 'Space Lana',
    category: 'cafe',
    icon: 'leaf',
    description: 'ヴィーガン料理もある、のんびりできるカフェ。',
    latitude: 35.5621,
    longitude: 139.4629,
  },
  {
    id: 'fine-estate',
    name: 'Tea Room Fine Estate',
    category: 'cafe',
    icon: 'tea',
    description: '紅茶とデザートが楽しめる落ち着いたティールーム。',
    latitude: 35.5645,
    longitude: 139.4647,
  },
  {
    id: 'poco-a-poco',
    name: 'おやつと雑貨 poco a poco',
    category: 'cafe',
    icon: 'wagashi',
    description: 'あんみつや白玉ぜんざいなど、手作りの和スイーツ。',
    latitude: 35.5649,
    longitude: 139.4615,
  },
  {
    id: 'grand-gateau',
    name: 'Grand Gateau',
    category: 'cafe',
    icon: 'slice',
    description: '木〜日曜のみ営業のデザートのお店。',
    latitude: 35.5617,
    longitude: 139.4617,
  },
  {
    id: 'machida-squirrel-garden',
    name: '町田リス園',
    category: 'animal',
    icon: 'squirrel',
    description: '約200匹のリスが放し飼い。現金のみの支払いです。',
    latitude: 35.578,
    longitude: 139.4497,
  },
  {
    id: 'motomachi-hyakudan',
    name: '元町百段公園',
    category: 'night',
    icon: 'moon',
    description: '山手の崖の上。港側の街明かりを見下ろせます。百段近い階段あり。',
    latitude: 35.4397,
    longitude: 139.6489,
  },
  {
    id: 'nojima-park',
    name: '野島公園',
    category: 'night',
    icon: 'moon',
    description: '展望台から八景島とランドマークタワーを望めます。24時間開放。',
    latitude: 35.3282,
    longitude: 139.6331,
  },
  {
    id: 'rinko-park',
    name: '臨港パーク',
    category: 'night',
    icon: 'moon',
    description: 'みなとみらいの海側。人が比較的少なく、芝生でゆったり。',
    latitude: 35.4612,
    longitude: 139.6369,
  },
  {
    id: 'okurayama-park',
    name: '大倉山公園',
    category: 'night',
    icon: 'moon',
    description: '鶴川沿いの平地を見下ろす台地の公園。郊外の夜景向きです。',
    latitude: 35.5239,
    longitude: 139.6282,
  },
  {
    id: 'mt-fuji',
    name: '富士山',
    category: 'mountain',
    icon: 'mountain',
    description: '標高3,776mの日本最高峰。青い部分が山頂を見られる場所です。',
    latitude: 35.3606,
    longitude: 138.7274,
  },
];

// イラスト本体（円の中心 24,22 を基準に、色 c で描く）
const ART: Record<IconKind, (c: string) => string> = {
  school: (c) =>
    `<path d="M13 20 L24 11 L35 20 Z" fill="${c}"/>` +
    `<rect x="15" y="22" width="4" height="8" fill="${c}"/>` +
    `<rect x="22" y="22" width="4" height="8" fill="${c}"/>` +
    `<rect x="29" y="22" width="4" height="8" fill="${c}"/>` +
    `<rect x="12" y="31" width="24" height="2.5" fill="${c}"/>`,
  train: (c) =>
    `<rect x="14" y="12" width="20" height="17" rx="4" fill="${c}"/>` +
    `<rect x="17" y="15" width="6" height="6" rx="1" fill="#fff"/>` +
    `<rect x="25" y="15" width="6" height="6" rx="1" fill="#fff"/>` +
    `<circle cx="19" cy="25" r="1.6" fill="#fff"/>` +
    `<circle cx="29" cy="25" r="1.6" fill="#fff"/>` +
    `<path d="M16 29 L13 33 M32 29 L35 33" stroke="${c}" stroke-width="2"` +
    ` stroke-linecap="round"/>`,
  coffee: (c) =>
    `<path d="M14 19 H30 V25 A6 6 0 0 1 24 31 H20 A6 6 0 0 1 14 25 Z"` +
    ` fill="${c}"/>` +
    `<path d="M30 21 H32 A3 3 0 0 1 32 27 H30" fill="none" stroke="${c}"` +
    ` stroke-width="2"/>` +
    `<path d="M19 16 C17 13 21 12 19 9 M25 16 C23 13 27 12 25 9"` +
    ` stroke="${c}" fill="none" stroke-width="1.6" stroke-linecap="round"/>`,
  cake: (c) =>
    `<path d="M13 23 A11 5 0 0 1 35 23 V29 A11 5 0 0 1 13 29 Z"` +
    ` fill="${c}"/>` +
    `<ellipse cx="24" cy="23" rx="11" ry="5" fill="${c}"/>` +
    `<ellipse cx="24" cy="22.5" rx="4" ry="1.8" fill="#fff"/>` +
    `<path d="M14 24 Q16 28 18 25 Q20 30 23 26" stroke="#fff" fill="none"` +
    ` stroke-width="1.4" stroke-linecap="round"/>`,
  tea: (c) =>
    `<ellipse cx="22" cy="24" rx="9" ry="7" fill="${c}"/>` +
    `<rect x="18" y="15" width="8" height="3" rx="1.5" fill="${c}"/>` +
    `<circle cx="22" cy="13.5" r="1.6" fill="${c}"/>` +
    `<path d="M30 22 L37 17 L38 20 L31 27 Z" fill="${c}"/>` +
    `<path d="M13 21 A5 5 0 0 0 14 29" stroke="${c}" stroke-width="2"` +
    ` fill="none"/>`,
  wagashi: (c) =>
    `<path d="M13 23 H35 A11 9 0 0 1 13 23 Z" fill="${c}"/>` +
    `<circle cx="19" cy="19" r="3.4" fill="${c}"/>` +
    `<circle cx="24" cy="16" r="3.4" fill="${c}"/>` +
    `<circle cx="29" cy="19" r="3.4" fill="${c}"/>`,
  leaf: (c) =>
    `<path d="M14 31 C13 19 21 12 34 12 C35 25 28 32 16 31 Z"` +
    ` fill="${c}"/>` +
    `<path d="M15 30 C20 24 25 20 31 16" stroke="#fff" stroke-width="1.6"` +
    ` fill="none" stroke-linecap="round"/>`,
  slice: (c) =>
    `<rect x="12" y="23" width="18" height="9" fill="${c}"/>` +
    `<path d="M30 23 L36 17 V26 L30 32 Z" fill="${c}" opacity="0.75"/>` +
    `<path d="M12 23 L18 17 H36 L30 23 Z" fill="${c}" opacity="0.9"/>` +
    `<path d="M12 27.5 H30" stroke="#fff" stroke-width="1.2"/>` +
    `<circle cx="23" cy="20" r="2" fill="#fff"/>`,
  squirrel: (c) =>
    `<path d="M26 28 C38 28 38 12 30 12 C34 17 31 22 25 22 Z"` +
    ` fill="${c}"/>` +
    `<ellipse cx="21" cy="26" rx="6" ry="6.5" fill="${c}"/>` +
    `<circle cx="18" cy="17" r="4.5" fill="${c}"/>` +
    `<path d="M15 14 L16 10 L19 13 Z" fill="${c}"/>` +
    `<circle cx="17" cy="16.5" r="1" fill="#fff"/>`,
  // 三日月と星（白い円で月の一部を欠かす）
  moon: (c) =>
    `<circle cx="22" cy="23" r="10" fill="${c}"/>` +
    `<circle cx="27" cy="19" r="8.5" fill="#fff"/>` +
    `<circle cx="31" cy="27" r="1.4" fill="${c}"/>` +
    `<circle cx="33" cy="18" r="1.2" fill="${c}"/>`,
  // 雪をかぶった富士山
  mountain: (c) =>
    `<path d="M9 32 L21 12 L25 18 L28 15 L39 32 Z" fill="${c}"/>` +
    `<path d="M21 12 L16.5 19.5 L19.5 18.5 L22 21 L24.5 18.5` +
    ` L25 18 Z" fill="#fff"/>`,
};

const toDataUri = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// 地図に置くピン型のイラストアイコン
const pinIconUri = (spot: Spot): string => {
  const color = CATEGORY_COLOR[spot.category];
  const pin =
    '<path d="M24 58 C24 58 4 36 4 22 A20 20 0 0 1 44 22' +
    ` C44 36 24 58 24 58 Z" fill="${color}" stroke="#fff"` +
    ' stroke-width="2"/>' +
    '<circle cx="24" cy="22" r="14" fill="#fff"/>';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    `<g transform="translate(8,2)">${pin}${ART[spot.icon](color)}</g></svg>`;
  return toDataUri(svg);
};

// 吹き出しに入れる、写真が無いときのイラスト
const bannerUri = (spot: Spot): string => {
  const color = CATEGORY_COLOR[spot.category];
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 110">' +
    `<rect width="220" height="110" fill="${color}" opacity="0.15"/>` +
    '<g transform="translate(33.2,-15.4) scale(3.2)">' +
    '<circle cx="24" cy="22" r="14" fill="#fff"/>' +
    `${ART[spot.icon](color)}</g></svg>`;
  return toDataUri(svg);
};

type SpotPhotoProps = {
  spot: Spot;
};

// 写真があれば写真、無い（または読み込めない）ときはイラスト
function SpotPhoto({ spot }: SpotPhotoProps) {
  const [failed, setFailed] = useState(false);
  const showPhoto = spot.photo !== undefined && !failed;
  const src = showPhoto ? spot.photo : bannerUri(spot);
  return (
    <img
      src={src}
      alt={spot.name}
      onError={() => setFailed(true)}
      style={{
        display: 'block',
        width: 220,
        height: 110,
        objectFit: 'cover',
        borderRadius: 6,
      }}
    />
  );
}

// ---------------------------------------------------------------
// 富士山の可視範囲（ビューシェッド）の計算
//
// 富士山頂から全方向に視線を伸ばし、地形（国土地理院の標高タイル）と
// 地球の丸みで遮られない地点を求める。山頂から見える地点は、その地点
// からも山頂が見える（視線は往復で同じ）。
// ---------------------------------------------------------------

const FUJI_LAT = 35.3606;
const FUJI_LON = 138.7274;
const FUJI_ELEV = 3776;
// 見る人の目の高さ（身長160cm）
const EYE_HEIGHT = 1.6;
const VIEW_RADIUS_M = 330000;
const RAY_COUNT = 10000;
const STEP_M = 150;
const DEM_ZOOM = 10;
const TILE_PX = 256;
const WORLD_PX = TILE_PX * 2 ** DEM_ZOOM;
const EARTH_R = 6371000;
// 大気による光の屈折（標準的な値）
const REFRACTION = 0.13;
const CURVE = (1 - REFRACTION) / (2 * EARTH_R);
const CANVAS_W = 2650;
const DEG = Math.PI / 180;
const STEP_COUNT = Math.floor(VIEW_RADIUS_M / STEP_M);

const LAT0 = FUJI_LAT * DEG;
const LON0 = FUJI_LON * DEG;
const SIN0 = Math.sin(LAT0);
const COS0 = Math.cos(LAT0);

const worldX = (lonRad: number): number =>
  (lonRad / (2 * Math.PI) + 0.5) * WORLD_PX;

const worldY = (latRad: number): number =>
  (0.5 - Math.log(Math.tan(Math.PI / 4 + latRad / 2)) / (2 * Math.PI)) *
  WORLD_PX;

type Dem = {
  tx0: number;
  ty0: number;
  cols: number;
  rows: number;
  tiles: (Uint16Array | null)[];
};

// 標高コード（0=海や欠測、それ以外は (標高+100m)×10）
const elevationCode = (dem: Dem, gx: number, gy: number): number => {
  const tx = Math.floor(gx / TILE_PX);
  const ty = Math.floor(gy / TILE_PX);
  const col = tx - dem.tx0;
  const row = ty - dem.ty0;
  if (col < 0 || row < 0 || col >= dem.cols || row >= dem.rows) return 0;
  const tile = dem.tiles[row * dem.cols + col];
  if (tile === null) return 0;
  const px = Math.floor(gx) - tx * TILE_PX;
  const py = Math.floor(gy) - ty * TILE_PX;
  return tile[py * TILE_PX + px];
};

const codeToMeters = (code: number): number =>
  code === 0 ? 0 : code / 10 - 100;

// 標高タイルのPNGを標高コードの配列にする
const decodeTile = (data: Uint8ClampedArray): Uint16Array => {
  const out = new Uint16Array(TILE_PX * TILE_PX);
  for (let i = 0; i < out.length; i++) {
    const alpha = data[i * 4 + 3];
    const x = data[i * 4] * 65536 + data[i * 4 + 1] * 256 + data[i * 4 + 2];
    if (alpha === 0 || x === 8388608) {
      out[i] = 0;
      continue;
    }
    const meters = (x < 8388608 ? x : x - 16777216) * 0.01;
    out[i] = Math.max(1, Math.round((meters + 100) * 10));
  }
  return out;
};

const loadTile = async (
  tx: number,
  ty: number,
  canvas: HTMLCanvasElement,
): Promise<Uint16Array | null> => {
  const url =
    `https://cyberjapandata.gsi.go.jp/xyz/dem_png/${DEM_ZOOM}/${tx}/${ty}.png`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const bitmap = await createImageBitmap(await res.blob());
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx === null) return null;
    ctx.clearRect(0, 0, TILE_PX, TILE_PX);
    ctx.drawImage(bitmap, 0, 0);
    return decodeTile(ctx.getImageData(0, 0, TILE_PX, TILE_PX).data);
  } catch {
    return null;
  }
};

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

// 富士山頂から方位 (sinA, cosA)、i 番目の距離にある地点の世界ピクセル座標
const samplePoint = (
  sinA: number,
  cosA: number,
  distance: number,
  out: Float64Array,
): void => {
  const delta = distance / EARTH_R;
  const sinD = Math.sin(delta);
  const cosD = Math.cos(delta);
  const sinLat = SIN0 * cosD + COS0 * sinD * cosA;
  const lat = Math.asin(sinLat);
  const lon = LON0 + Math.atan2(sinA * sinD * COS0, cosD - SIN0 * sinLat);
  out[0] = worldX(lon);
  out[1] = worldY(lat);
};

type SpotVisibility = Record<string, boolean>;

// 1地点について、富士山頂が見えるかを直接調べる
const isSpotVisible = (dem: Dem, spot: Spot): boolean => {
  const lat = spot.latitude * DEG;
  const lon = spot.longitude * DEG;
  const dLon = lon - LON0;
  const az = Math.atan2(
    Math.sin(dLon) * Math.cos(lat),
    COS0 * Math.sin(lat) - SIN0 * Math.cos(lat) * Math.cos(dLon),
  );
  const cosC =
    SIN0 * Math.sin(lat) + COS0 * Math.cos(lat) * Math.cos(dLon);
  const dist = Math.acos(Math.min(1, cosC)) * EARTH_R;
  const sinA = Math.sin(az);
  const cosA = Math.cos(az);
  const out = new Float64Array(2);
  let maxSlope = -1e9;
  for (let d = STEP_M; d < dist; d += STEP_M) {
    samplePoint(sinA, cosA, d, out);
    const h = codeToMeters(elevationCode(dem, out[0], out[1]));
    const ground = (h - FUJI_ELEV - d * d * CURVE) / d;
    if (ground > maxSlope) maxSlope = ground;
  }
  const gx = worldX(lon);
  const gy = worldY(lat);
  const here = codeToMeters(elevationCode(dem, gx, gy));
  const eye = (here + EYE_HEIGHT - FUJI_ELEV - dist * dist * CURVE) / dist;
  return eye >= maxSlope;
};

type ViewshedResult = {
  imageUrl: string;
  southWest: { latitude: number; longitude: number };
  northEast: { latitude: number; longitude: number };
  visibility: SpotVisibility;
  visibleKm2: number;
};

type Progress = (message: string) => void;

const computeViewshed = async (
  onProgress: Progress,
  isCancelled: () => boolean,
): Promise<ViewshedResult | null> => {
  // 計算範囲（緯度経度）
  const latSpan = VIEW_RADIUS_M / 111195 / 1;
  const lonSpan = VIEW_RADIUS_M / (111195 * Math.cos(LAT0));
  const latN = FUJI_LAT + latSpan;
  const latS = FUJI_LAT - latSpan;
  const lonW = FUJI_LON - lonSpan;
  const lonE = FUJI_LON + lonSpan;
  const gxW = worldX(lonW * DEG);
  const gxE = worldX(lonE * DEG);
  const gyN = worldY(latN * DEG);
  const gyS = worldY(latS * DEG);
  const canvasH = Math.round((CANVAS_W * (gyS - gyN)) / (gxE - gxW));

  // 標高タイルを取得
  const tx0 = Math.floor(gxW / TILE_PX) - 1;
  const tx1 = Math.floor(gxE / TILE_PX) + 1;
  const ty0 = Math.floor(gyN / TILE_PX) - 1;
  const ty1 = Math.floor(gyS / TILE_PX) + 1;
  const cols = tx1 - tx0 + 1;
  const rows = ty1 - ty0 + 1;
  const total = cols * rows;
  const dem: Dem = {
    tx0,
    ty0,
    cols,
    rows,
    tiles: new Array<Uint16Array | null>(total).fill(null),
  };
  let nextIndex = 0;
  let done = 0;
  const worker = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_PX;
    canvas.height = TILE_PX;
    while (nextIndex < total && !isCancelled()) {
      const index = nextIndex;
      nextIndex += 1;
      const col = index % cols;
      const row = Math.floor(index / cols);
      dem.tiles[index] = await loadTile(tx0 + col, ty0 + row, canvas);
      done += 1;
      if (done % 20 === 0) {
        onProgress(`地形データを取得中 ${done}/${total}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, () => worker()));
  if (isCancelled()) return null;
  const loaded = dem.tiles.filter((tile) => tile !== null).length;
  console.log('VIEWSHED tiles loaded', loaded, 'of', total);

  // 山頂から全方向に視線を伸ばして、見える地点を印付けする
  const mask = new Uint8Array(CANVAS_W * canvasH);
  const out = new Float64Array(2);
  const stepScaleX = CANVAS_W / (gxE - gxW);
  const stepScaleY = canvasH / (gyS - gyN);
  for (let ray = 0; ray < RAY_COUNT; ray++) {
    const az = (ray / RAY_COUNT) * 2 * Math.PI;
    const sinA = Math.sin(az);
    const cosA = Math.cos(az);
    let maxSlope = -1e9;
    for (let i = 1; i <= STEP_COUNT; i++) {
      const d = i * STEP_M;
      samplePoint(sinA, cosA, d, out);
      const code = elevationCode(dem, out[0], out[1]);
      const base = codeToMeters(code) - FUJI_ELEV - d * d * CURVE;
      const eye = (base + EYE_HEIGHT) / d;
      if (code !== 0 && eye >= maxSlope) {
        const cx = Math.floor((out[0] - gxW) * stepScaleX);
        const cy = Math.floor((out[1] - gyN) * stepScaleY);
        if (cx >= 0 && cx < CANVAS_W && cy >= 0 && cy < canvasH) {
          mask[cy * CANVAS_W + cx] = 1;
        }
      }
      const ground = base / d;
      if (ground > maxSlope) maxSlope = ground;
    }
    if (ray % 250 === 0) {
      onProgress(`見える場所を計算中 ${Math.round((ray / RAY_COUNT) * 100)}%`);
      await nextFrame();
      if (isCancelled()) return null;
    }
  }

  // 画像にする
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (ctx === null) return null;
  const image = ctx.createImageData(CANVAS_W, canvasH);
  let visiblePixels = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) {
      visiblePixels += 1;
      image.data[i * 4] = 37;
      image.data[i * 4 + 1] = 99;
      image.data[i * 4 + 2] = 235;
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  // 各スポットから見えるかを直接調べる
  const visibility: SpotVisibility = {};
  for (const spot of SPOTS) {
    if (spot.id === 'mt-fuji') continue;
    visibility[spot.id] = isSpotVisible(dem, spot);
    console.log('VIEWSHED spot', spot.name, visibility[spot.id]);
  }

  // 1ピクセルの面積（おおよそ）
  const pixelM = (VIEW_RADIUS_M * 2) / CANVAS_W;
  const visibleKm2 = (visiblePixels * pixelM * pixelM * Math.cos(LAT0)) / 1e6;
  console.log('VIEWSHED visible km2 approx', Math.round(visibleKm2));

  return {
    imageUrl: canvas.toDataURL('image/png'),
    southWest: { latitude: latS, longitude: lonW },
    northEast: { latitude: latN, longitude: lonE },
    visibility,
    visibleKm2,
  };
};

// 玉川大学を地図の中心にする
const TAMAGAWA_UNIVERSITY = createGeoPoint({
  latitude: 35.5689,
  longitude: 139.4727,
});

// 横浜の夜景スポット4か所が収まる中心位置
const YOKOHAMA_CENTER = createGeoPoint({
  latitude: 35.43,
  longitude: 139.64,
});

// 日本全体が見える中心位置
const JAPAN_CENTER = createGeoPoint({
  latitude: 37.5,
  longitude: 137.5,
});

// 静岡市から東京都心までを収める表示範囲
const FUJI_OVERVIEW_BOUNDS = createGeoRectBounds({
  southWest: createGeoPoint({ latitude: 34.95, longitude: 138.30 }),
  northEast: createGeoPoint({ latitude: 35.78, longitude: 139.82 }),
});

const JAPAN_ZOOM = 4.5;
const TARGET_ZOOM = 15;
const YOKOHAMA_ZOOM = 11.2;
const ZOOM_IN_MS = 8000;
const RESET_MS = 1500;
const FLY_MS = 3500;

const BUTTON_STYLE = {
  padding: '8px 14px',
  border: 'none',
  borderRadius: 8,
  background: '#2563eb',
  color: '#fff',
  fontSize: 14,
  cursor: 'pointer',
  boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
} as const;

type GroundState = ReturnType<typeof createGroundImageState>;

export default function App() {
  const [selected, setSelected] = useState<number | null>(null);
  const [showFuji, setShowFuji] = useState(true);
  const [ground, setGround] = useState<GroundState | null>(null);
  const [visibility, setVisibility] = useState<SpotVisibility>({});
  const [progress, setProgress] = useState('準備中');
  const started = useRef(false);

  const state = useMapLibreViewState({
    mapDesignType: MapLibreDesign.OsmBrightJa,
    cameraPosition: createMapCameraPosition({
      position: JAPAN_CENTER,
      zoom: JAPAN_ZOOM,
    }),
  });

  // 富士山が見える場所を計算して、青い画像として地図に重ねる
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const run = async () => {
      try {
        const result = await computeViewshed(setProgress, () => false);
        if (result === null) {
          setProgress('計算を中断しました');
          return;
        }
        const bounds = createGeoRectBounds({
          southWest: createGeoPoint(result.southWest),
          northEast: createGeoPoint(result.northEast),
        });
        setGround(
          createGroundImageState({
            bounds,
            imageUrl: result.imageUrl,
            opacity: 0.55,
            clickable: false,
          }),
        );
        setVisibility(result.visibility);
        setProgress('');
      } catch (e) {
        console.log('VIEWSHED error', String(e));
        setProgress('計算に失敗しました');
      }
    };
    run();
  }, []);

  // クリックで吹き出しを出すマーカー
  const markers = useMemo(
    () =>
      SPOTS.map((spot, index) =>
        createMarkerState({
          id: spot.id,
          position: createGeoPoint({
            latitude: spot.latitude,
            longitude: spot.longitude,
          }),
          icon: new ImageIcon(pinIconUri(spot), {
            iconSize: 44,
            anchor: { x: 0.5, y: 0.94 },
            infoAnchor: { x: 0.5, y: 0.05 },
          }),
          onClick: () => setSelected(index),
        }),
      ),
    [],
  );

  const zoomIn = () => {
    const target = createMapCameraPosition({
      position: TAMAGAWA_UNIVERSITY,
      zoom: TARGET_ZOOM,
    });
    state.moveCameraTo(target, ZOOM_IN_MS);
  };

  const replay = () => {
    setSelected(null);
    const overview = createMapCameraPosition({
      position: JAPAN_CENTER,
      zoom: JAPAN_ZOOM,
    });
    state.moveCameraTo(overview, RESET_MS);
    setTimeout(zoomIn, RESET_MS + 300);
  };

  // 横浜の夜景スポットへ移動する
  const goYokohama = () => {
    setSelected(null);
    const target = createMapCameraPosition({
      position: YOKOHAMA_CENTER,
      zoom: YOKOHAMA_ZOOM,
    });
    state.moveCameraTo(target, FLY_MS);
  };

  // 玉川学園へ戻る
  const goTamagawa = () => {
    setSelected(null);
    const target = createMapCameraPosition({
      position: TAMAGAWA_UNIVERSITY,
      zoom: TARGET_ZOOM,
    });
    state.moveCameraTo(target, FLY_MS);
  };

  // 静岡市から東京までの主要な可視範囲へ移動する
  const goFuji = () => {
    setSelected(null);
    setShowFuji(true);
    state.fitBounds(FUJI_OVERVIEW_BOUNDS, 48);
  };

  const spot = selected === null ? null : SPOTS[selected];
  const spotSees = spot === null ? undefined : visibility[spot.id];

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <MapLibreMapView2D
        state={state}
        onMapLoaded={() => setTimeout(zoomIn, 800)}
        onMapClick={() => setSelected(null)}
      >
        {showFuji && ground !== null && <GroundImage state={ground} />}
        {markers.map((marker) => (
          <Marker key={marker.id} state={marker} />
        ))}
        {selected !== null && spot !== null && (
          <InfoBubble
            marker={markers[selected]}
            bubbleColor="#ffffff"
            borderColor="#d0d7de"
            cornerRadius={10}
          >
            <div style={{ width: 220, padding: 4 }}>
              <SpotPhoto key={spot.id} spot={spot} />
              <div
                style={{
                  fontSize: 11,
                  marginTop: 6,
                  color: CATEGORY_COLOR[spot.category],
                  fontWeight: 700,
                }}
              >
                {CATEGORY_LABEL[spot.category]}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                {spot.name}
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                {spot.description}
              </div>
              {spotSees !== undefined && (
                <div
                  style={{
                    fontSize: 12,
                    marginTop: 6,
                    fontWeight: 700,
                    color: spotSees ? '#2563eb' : '#64748b',
                  }}
                >
                  {spotSees
                    ? '富士山頂が見える（身長160cm・計算）'
                    : '富士山頂は地形で隠れる（身長160cm・計算）'}
                </div>
              )}
            </div>
          </InfoBubble>
        )}
      </MapLibreMapView2D>
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <button onClick={replay} style={BUTTON_STYLE}>
          もう一度再生
        </button>
        <button
          onClick={goYokohama}
          style={{ ...BUTTON_STYLE, background: '#4f46e5' }}
        >
          横浜の夜景スポットへ
        </button>
        <button
          onClick={goTamagawa}
          style={{ ...BUTTON_STYLE, background: '#e11d48' }}
        >
          玉川学園へ戻る
        </button>
        <button
          onClick={goFuji}
          style={{ ...BUTTON_STYLE, background: '#0284c7' }}
        >
          富士山が見える範囲を見る
        </button>
        <button
          onClick={() => setShowFuji(!showFuji)}
          style={{ ...BUTTON_STYLE, background: '#475569' }}
        >
          青い範囲を{showFuji ? '隠す' : '表示'}
        </button>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 12,
          bottom: 28,
          maxWidth: 300,
          padding: '8px 12px',
          borderRadius: 8,
          background: 'rgba(255,255,255,0.92)',
          fontSize: 12,
          lineHeight: 1.5,
          boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
        }}
      >
        <div style={{ fontWeight: 700, color: '#2563eb' }}>
          ■ 身長160cmで富士山頂が見える場所
        </div>
        <div>地形と地球の丸みを考慮。建物・樹木・天候は考慮していません。</div>
        {progress !== '' && (
          <div style={{ marginTop: 4, color: '#e11d48' }}>{progress}</div>
        )}
      </div>
    </div>
  );
}
