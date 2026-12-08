export type LightMode = 'warm' | 'festive' | 'twinkle' | 'blink';
export type CarolId = 'christmasLot' | 'lastChristmas' | 'jingle' | 'wish' | 'silent';
export type CameraPreset = 'overview' | 'topper' | 'gifts' | 'park';
export type SceneThemeId = 'village' | 'northpole' | 'fireworks';
export type AutoRotateMode = 'off' | 'slow' | 'medium' | 'fast';
export type AutoRotateDirection = 'cw' | 'ccw';

export const AUTO_ROTATE_MODES: { id: AutoRotateMode; label: string; speed: number }[] = [
  { id: 'off', label: 'Tắt', speed: 0 },
  { id: 'slow', label: 'Chậm', speed: 0.45 },
  { id: 'medium', label: 'Vừa', speed: 1.0 },
  { id: 'fast', label: 'Nhanh', speed: 2.1 },
];

export interface SceneThemeMeta {
  id: SceneThemeId;
  label: string;
  headline: string;
  subline: string;
  cardImage?: string;
  bgHex: string;
  fogHex: string;
}

export interface EnglishWishEntry {
  en: string;
  vi: string;
}

export interface VillageHouseInfo {
  id: string;
  name: string;
  subtitle: string;
  sceneTheme: SceneThemeId;
  wishes: EnglishWishEntry[];
  porchX: number;
  porchY: number;
  porchZ: number;
  camX: number;
  camY: number;
  camZ: number;
}

export const SCENE_THEMES: SceneThemeMeta[] = [
  {
    id: 'village',
    label: 'Làng Noel',
    headline: 'Ngôi Làng Giáng Sinh Rộng Lớn',
    subline: 'Dạo quanh 12 ngôi nhà rải rác giữa rừng thông tuyết và nhận lời chúc tiếng Anh ấm áp',
    bgHex: '#253459',
    fogHex: '#6c5a78',
  },
  {
    id: 'northpole',
    label: 'Bắc Cực',
    headline: 'The Wonderful World of Christmas',
    subline: 'Cột mốc North Pole, lạc đà Alpaca lễ hội và tuần lộc giữa trời tuyết',
    cardImage: '/assets/aistudio/image_0f4956a2.png',
    bgHex: '#94212b',
    fogHex: '#a12d38',
  },
  {
    id: 'fireworks',
    label: 'Pháo Hoa',
    headline: 'Chợ Giáng Sinh & Pháo Hoa Ấm Áp',
    subline: 'Chợ Giáng sinh rực sáng, dãy nhà mái tuyết, đu quay, tàu lượn và pháo hoa',
    cardImage: '/assets/aistudio/image_7e0c1104.png',
    bgHex: '#1b2042',
    fogHex: '#57344a',
  },
];

export interface OrnamentMeta {
  index: number;
  id: string;
  label: string;
  shortLabel: string;
  accentHex: string;
}

export interface WishOrnament {
  id: string;
  x: number;
  y: number;
  z: number;
  k: number;
  name: string;
  msg: string;
  t: number;
  canDelete?: boolean;
}

export interface SharedTreePublic {
  id: string;
  title: string;
  lightMode: LightMode;
  unlockedEarly: boolean;
  createdAt: number;
  isOwner: boolean;
  wishes: WishOrnament[];
}

export const ORNAMENT_CATALOG: OrnamentMeta[] = [
  { index: 0, id: 'ruby-bauble', label: 'Quả châu Nơ Đỏ', shortLabel: 'Châu đỏ', accentHex: '#e63946' },
  { index: 1, id: 'gingerbread', label: 'Bánh Gừng Cute', shortLabel: 'Bánh gừng', accentHex: '#d9823b' },
  { index: 2, id: 'snowman', label: 'Người tuyết Mini', shortLabel: 'Người tuyết', accentHex: '#60a5fa' },
  { index: 3, id: 'stocking', label: 'Tất Giáng sinh', shortLabel: 'Tất Noel', accentHex: '#ef4444' },
  { index: 4, id: 'gift', label: 'Hộp quà Nơ Vàng', shortLabel: 'Hộp quà', accentHex: '#f59e0b' },
  { index: 5, id: 'bell', label: 'Chuông Vàng Nơ Đỏ', shortLabel: 'Chuông', accentHex: '#fbbf24' },
  { index: 6, id: 'star', label: 'Ngôi sao Pha lê', shortLabel: 'Ngôi sao', accentHex: '#fde047' },
  { index: 7, id: 'cane', label: 'Kẹo gậy Bạc hà', shortLabel: 'Kẹo gậy', accentHex: '#f43f5e' },
];

export const LIGHT_MODES: { id: LightMode; label: string }[] = [
  { id: 'warm', label: 'Vàng ấm' },
  { id: 'festive', label: 'Lễ hội' },
  { id: 'twinkle', label: 'Lấp lánh' },
  { id: 'blink', label: 'Blink Blink' },
];

export const CAROLS: { id: CarolId; label: string; shortLabel: string; audioSrc?: string }[] = [
  {
    id: 'christmasLot',
    label: "It's Beginning To Look A Lot Like Christmas",
    shortLabel: 'Look A Lot Like Christmas',
    audioSrc:
      '/assets/aistudio/Perry_Como_With_The_Fontane_Sisters_-_It_s_Beginning_To_Look_A_Lot_Like_Christmas__mp3.pm__b86d73b8.mp3',
  },
  {
    id: 'lastChristmas',
    label: 'Last Christmas - Wham!',
    shortLabel: 'Last Christmas',
    audioSrc: '/assets/aistudio/Whan_-_Last_Christmas__mp3.pm__f976dd7b.mp3',
  },
  { id: 'jingle', label: 'Jingle Bells', shortLabel: 'Jingle Bells' },
  { id: 'wish', label: 'We Wish You', shortLabel: 'We Wish You' },
  { id: 'silent', label: 'Silent Night', shortLabel: 'Silent Night' },
];
