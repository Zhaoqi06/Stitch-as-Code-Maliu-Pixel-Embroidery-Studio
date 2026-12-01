export const GRID_SIZE = 16;

export type StitchGrid = (string | null)[][];

export type ActId = 1 | 2 | 3 | 4;

export type SymmetryMode = 'four-way' | 'eight-way' | 'free';

export type FabricId = 'cream' | 'indigo' | 'charcoal';

export type TemplateId = 'octagonal-flower' | 'shudao-wanzi' | 'bashu-window' | 'blank';

export type MerchTabId = 'tote' | 'bookmark' | 'badge';

export interface ThreadColor {
  id: string;
  name: string;
  hex: string;
  bgClass: string;
  /** Subtle highlight & shadow tones for realistic twisted cotton cross-stitch */
  highlight: string;
  shadow: string;
  /** Whether a subtle outer border is needed when displayed on light swatch button */
  needsLightRing?: boolean;
}

export interface FabricOption {
  id: FabricId;
  name: string;
  shortName: string;
  hex: string;
  bgClass: string;
  weaveLight: string;
  weaveDark: string;
  gridLine: string;
  axisLine: string;
  isDark: boolean;
}

export interface EmbroideryTemplate {
  id: TemplateId;
  name: string;
  subtitle: string;
  recommendedFabric: FabricId;
  grid: StitchGrid;
}

export const THREAD_COLORS: ThreadColor[] = [
  {
    id: 'cinnabar',
    name: '朱砂红',
    hex: '#B83B2A',
    bgClass: 'bg-[#B83B2A]',
    highlight: '#DF7363',
    shadow: '#761E13',
  },
  {
    id: 'ink',
    name: '炭墨黑',
    hex: '#1E1C1A',
    bgClass: 'bg-[#1E1C1A]',
    highlight: '#57524C',
    shadow: '#090807',
  },
  {
    id: 'indigo',
    name: '靛青蓝',
    hex: '#2B4C6F',
    bgClass: 'bg-[#2B4C6F]',
    highlight: '#5B80A8',
    shadow: '#172B42',
  },
  {
    id: 'amber',
    name: '藤黄',
    hex: '#C88A2E',
    bgClass: 'bg-[#C88A2E]',
    highlight: '#E9B96A',
    shadow: '#855512',
  },
  {
    id: 'bamboo',
    name: '翠竹青',
    hex: '#3E6B52',
    bgClass: 'bg-[#3E6B52]',
    highlight: '#6FA184',
    shadow: '#234231',
  },
  {
    id: 'cream',
    name: '米白',
    hex: '#F5EFE4',
    bgClass: 'bg-[#F5EFE4]',
    highlight: '#FFFFFF',
    shadow: '#C2B49A',
    needsLightRing: true,
  },
];

export const FABRIC_OPTIONS: FabricOption[] = [
  {
    id: 'cream',
    name: '米白土布',
    shortName: '米白布',
    hex: '#F5EFE4',
    bgClass: 'bg-[#F5EFE4]',
    weaveLight: 'rgba(255, 252, 245, 0.52)',
    weaveDark: 'rgba(176, 158, 128, 0.20)',
    gridLine: 'rgba(155, 138, 112, 0.24)',
    axisLine: 'rgba(184, 59, 42, 0.26)',
    isDark: false,
  },
  {
    id: 'indigo',
    name: '靛蓝土布',
    shortName: '靛蓝布',
    hex: '#1F344D',
    bgClass: 'bg-[#1F344D]',
    weaveLight: 'rgba(116, 154, 198, 0.16)',
    weaveDark: 'rgba(11, 22, 36, 0.34)',
    gridLine: 'rgba(196, 214, 232, 0.17)',
    axisLine: 'rgba(232, 184, 96, 0.32)',
    isDark: true,
  },
  {
    id: 'charcoal',
    name: '炭黑土布',
    shortName: '炭黑布',
    hex: '#22201E',
    bgClass: 'bg-[#22201E]',
    weaveLight: 'rgba(220, 210, 195, 0.11)',
    weaveDark: 'rgba(6, 5, 4, 0.42)',
    gridLine: 'rgba(232, 222, 200, 0.15)',
    axisLine: 'rgba(212, 106, 126, 0.30)',
    isDark: true,
  },
];

export const BLESSING_QUOTES: string[] = [
  '一针一线，步履不停',
  '蜀道有晴，锦绣前程',
  '数纱为码，青春焕新',
  '经纬之间，自有山河',
];

export function getThreadColorByHex(hex: string): ThreadColor {
  const found = THREAD_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
  if (found) return found;
  return {
    id: 'custom',
    name: '绣线',
    hex,
    bgClass: 'bg-[#1E1C1A]',
    highlight: '#FFFFFF',
    shadow: '#1E1C1A',
  };
}

export function getFabricById(id: FabricId): FabricOption {
  return FABRIC_OPTIONS.find((f) => f.id === id) ?? FABRIC_OPTIONS[0];
}
