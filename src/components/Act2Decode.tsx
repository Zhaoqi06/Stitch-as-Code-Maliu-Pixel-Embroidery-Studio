import { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface Act2DecodeProps {
  onNext: () => void;
  onBack: () => void;
}

interface HeritageCard {
  id: string;
  indexLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  detailLine: string;
}

const HERITAGE_CARDS: HeritageCard[] = [
  {
    id: 'algorithm',
    indexLabel: '01 / 03',
    kicker: '工艺原理',
    title: '数纱挑花 · 古代点阵算法',
    subtitle: '以经纬为坐标，以十字针脚为像素',
    body: '广元朝天麻柳刺绣从不预先描摹底稿，绣娘全凭目测与经验细数土布经纬纱线定位，依格落针。技法分为“全挑、全绣、半挑半绣”，针脚工整严谨，恰如当代数字世界的二进制像素矩阵。',
    detailLine: '全挑 · 全绣 · 半挑半绣',
  },
  {
    id: 'palette',
    indexLabel: '02 / 03',
    kicker: '色彩美学',
    title: '五色经纬 · 巴蜀乡土色韵',
    subtitle: '深浅土布为屏，五彩棉线撞色生辉',
    body: '传统麻柳刺绣常以自织黑、白、红、蓝土布作底，配以朱砂红、靛青蓝、藤黄、翠竹青与霞粉红等高饱和彩色棉线。不靠渐变晕染，仅凭点阵色块的高对比排布，便能挑出明暗冷暖的饱满层次。',
    detailLine: '朱砂 · 靛青 · 藤黄 · 翠竹 · 霞粉',
  },
  {
    id: 'motifs',
    indexLabel: '03 / 03',
    kicker: '纹样寓意',
    title: '吉祥纹样 · 一针一线皆祈愿',
    subtitle: '轴对称几何秩序，承载人间烟火祝福',
    body: '八角花、万字锦、巴蜀花窗与花鸟虫鱼，是麻柳绣片中最具代表性的几何对称母题。四向与八向镜像不仅带来视觉韵律，更寄托着蜀道人家对岁岁平安、五谷丰登与前程似锦的真挚祈愿。',
    detailLine: '八角花 · 万字纹 · 菱花窗',
  },
];

function CardIllustration({ cardId }: { cardId: string }) {
  if (cardId === 'algorithm') {
    // 8x8 counted-thread pixel cross-stitch matrix SVG
    const activeCells: Array<[number, number, string]> = [
      [3, 1, '#B83B2A'], [4, 1, '#B83B2A'],
      [2, 2, '#B83B2A'], [3, 2, '#C88A2E'], [4, 2, '#C88A2E'], [5, 2, '#B83B2A'],
      [1, 3, '#B83B2A'], [2, 3, '#C88A2E'], [3, 3, '#2B4C6F'], [4, 3, '#2B4C6F'], [5, 3, '#C88A2E'], [6, 3, '#B83B2A'],
      [1, 4, '#B83B2A'], [2, 4, '#C88A2E'], [3, 4, '#2B4C6F'], [4, 4, '#2B4C6F'], [5, 4, '#C88A2E'], [6, 4, '#B83B2A'],
      [2, 5, '#B83B2A'], [3, 5, '#C88A2E'], [4, 5, '#C88A2E'], [5, 5, '#B83B2A'],
      [3, 6, '#B83B2A'], [4, 6, '#B83B2A'],
    ];

    return (
      <svg
        viewBox="0 0 320 200"
        className="h-[192px] w-full"
        role="img"
        aria-label="数纱挑花经纬坐标矩阵示意图"
      >
        <rect x="0" y="0" width="320" height="200" fill="#F2E9D9" rx="4" />
        {/* Coordinate rulers */}
        <g fill="#7A7063" fontSize="9" fontFamily="monospace" textAnchor="middle">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
            <text key={`col-${n}`} x={88 + n * 20} y={18}>
              0{n}
            </text>
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
            <text key={`row-${n}`} x={62} y={39 + n * 20}>
              0{n}
            </text>
          ))}
        </g>

        {/* 8x8 woven linen grid */}
        <g stroke="#B8A990" strokeWidth="0.9">
          {Array.from({ length: 9 }).map((_, i) => (
            <g key={`grid-${i}`}>
              <line x1={78 + i * 20} y1={26} x2={78 + i * 20} y2={186} />
              <line x1={78} y1={26 + i * 20} x2={238} y2={26 + i * 20} />
            </g>
          ))}
        </g>

        {/* Center dashed symmetry axes */}
        <line
          x1="158"
          y1="22"
          x2="158"
          y2="190"
          stroke="#B83B2A"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="74"
          y1="106"
          x2="242"
          y2="106"
          stroke="#B83B2A"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Volumetric SVG cross-stitches */}
        {activeCells.map(([c, r, color]) => {
          const x = 78 + c * 20;
          const y = 26 + r * 20;
          return (
            <g key={`${c}-${r}`} strokeLinecap="round">
              <line x1={x + 4} y1={y + 4.5} x2={x + 16} y2={y + 16.5} stroke="#1E1C1A" strokeOpacity="0.18" strokeWidth="3.8" />
              <line x1={x + 4} y1={y + 4} x2={x + 16} y2={y + 16} stroke={color} strokeWidth="3.2" />
              <line x1={x + 4} y1={y + 16.5} x2={x + 16} y2={y + 4.5} stroke="#1E1C1A" strokeOpacity="0.22" strokeWidth="3.8" />
              <line x1={x + 4} y1={y + 16} x2={x + 16} y2={y + 4} stroke={color} strokeWidth="3.2" />
              <line x1={x + 6} y1={y + 14} x2={x + 14} y2={y + 6} stroke="#FFFFFF" strokeOpacity="0.32" strokeWidth="1" />
            </g>
          );
        })}

        {/* Annotation pointer */}
        <g stroke="#2B4C6F" strokeWidth="1">
          <line x1="246" y1="66" x2="262" y2="66" />
          <circle cx="246" cy="66" r="2" fill="#2B4C6F" />
        </g>
        <text x="266" y="64" fill="#2B4C6F" fontSize="10" fontWeight="600">
          经纬定格
        </text>
        <text x="266" y="78" fill="#6E655A" fontSize="9">
          X/Y 坐标
        </text>
      </svg>
    );
  }

  if (cardId === 'palette') {
    const swatches = [
      { name: '朱砂红', hex: '#B83B2A', x: 34 },
      { name: '靛青蓝', hex: '#2B4C6F', x: 88 },
      { name: '藤黄', hex: '#C88A2E', x: 142 },
      { name: '翠竹青', hex: '#3E6B52', x: 196 },
      { name: '霞粉红', hex: '#D46A7E', x: 250 },
    ];

    return (
      <svg
        viewBox="0 0 320 200"
        className="h-[192px] w-full"
        role="img"
        aria-label="麻柳刺绣五色绣线与土布色彩对比示意图"
      >
        {/* Split dark/light traditional cloth background */}
        <rect x="0" y="0" width="160" height="200" fill="#1F344D" rx="4" />
        <rect x="160" y="0" width="160" height="200" fill="#F2E9D9" rx="4" />
        <rect x="156" y="0" width="8" height="200" fill="#1F344D" />

        {/* Subtle cloth weave */}
        <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1">
          {[20, 40, 60, 80, 100, 120, 140, 160, 180].map((y) => (
            <line key={`h-${y}`} x1="0" y1={y} x2="160" y2={y} />
          ))}
        </g>
        <g stroke="#8C7A60" strokeOpacity="0.12" strokeWidth="1">
          {[20, 40, 60, 80, 100, 120, 140, 160, 180].map((y) => (
            <line key={`hr-${y}`} x1="160" y1={y} x2="320" y2={y} />
          ))}
        </g>

        {/* Top cloth labels */}
        <text x="16" y="24" fill="#E8DEC8" fontSize="10" letterSpacing="1">
          靛蓝土布底
        </text>
        <text x="304" y="24" fill="#6B6257" fontSize="10" textAnchor="end" letterSpacing="1">
          米白土布底
        </text>

        {/* Five traditional thread skeins weaving vertically with cross-stitch knots */}
        {swatches.map((s) => (
          <g key={s.name}>
            {/* Vertical woven cotton strand */}
            <rect x={s.x} y="42" width="36" height="106" rx="18" fill={s.hex} />
            <rect
              x={s.x + 5}
              y="48"
              width="6"
              height="94"
              rx="3"
              fill="#FFFFFF"
              fillOpacity="0.18"
            />
            {/* Three miniature cross stitches along the skein */}
            {[64, 94, 124].map((cy) => (
              <g key={cy} stroke="#F5EFE4" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85">
                <line x1={s.x + 12} y1={cy - 6} x2={s.x + 24} y2={cy + 6} />
                <line x1={s.x + 12} y1={cy + 6} x2={s.x + 24} y2={cy - 6} />
              </g>
            ))}
            <text
              x={s.x + 18}
              y="172"
              fill={s.x < 130 ? '#F5EFE4' : '#2C2620'}
              fontSize="11"
              fontWeight="600"
              textAnchor="middle"
            >
              {s.name}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  // Card 3: Auspicious symmetric motifs (Octagonal flower + Wanzi geometric fretwork)
  return (
    <svg
      viewBox="0 0 320 200"
      className="h-[192px] w-full"
      role="img"
      aria-label="麻柳刺绣八角花与万字吉祥对称纹样示意图"
    >
      <rect x="0" y="0" width="320" height="200" fill="#22201E" rx="4" />

      {/* Outer Wanzi fretwork corner keys */}
      <g fill="none" stroke="#C88A2E" strokeWidth="2.5" strokeLinecap="square">
        {/* Top-left key */}
        <path d="M 28 52 L 28 24 L 56 24 L 56 42 L 42 42 L 42 34" />
        {/* Top-right key */}
        <path d="M 292 52 L 292 24 L 264 24 L 264 42 L 278 42 L 278 34" />
        {/* Bottom-left key */}
        <path d="M 28 148 L 28 176 L 56 176 L 56 158 L 42 158 L 42 166" />
        {/* Bottom-right key */}
        <path d="M 292 148 L 292 176 L 264 176 L 264 158 L 278 158 L 278 166" />
      </g>

      {/* 8-way radial symmetry guide lines */}
      <g stroke="#E8DEC8" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 4">
        <line x1="160" y1="18" x2="160" y2="182" />
        <line x1="78" y1="100" x2="242" y2="100" />
        <line x1="102" y1="42" x2="218" y2="158" />
        <line x1="218" y1="42" x2="102" y2="158" />
      </g>

      {/* Geometric Octagonal Star Blossom */}
      <g transform="translate(160, 100)">
        {/* Outer diamond square */}
        <polygon
          points="0,-64 64,0 0,64 -64,0"
          fill="none"
          stroke="#B83B2A"
          strokeWidth="3.5"
        />
        {/* Rotated square forming 8-pointed star */}
        <rect
          x="-45"
          y="-45"
          width="90"
          height="90"
          fill="none"
          stroke="#B83B2A"
          strokeWidth="3.5"
        />
        {/* Mid bamboo-green octagon */}
        <polygon
          points="0,-42 30,-30 42,0 30,30 0,42 -30,30 -42,0 -30,-30"
          fill="#3E6B52"
          fillOpacity="0.45"
          stroke="#3E6B52"
          strokeWidth="2.5"
        />
        {/* Inner amber flower heart */}
        <polygon
          points="0,-24 24,0 0,24 -24,0"
          fill="#C88A2E"
          stroke="#F5EFE4"
          strokeWidth="1.5"
        />
        {/* Center cinnabar cross-stitch */}
        <g stroke="#B83B2A" strokeWidth="3.5" strokeLinecap="round">
          <line x1="-8" y1="-8" x2="8" y2="8" />
          <line x1="-8" y1="8" x2="8" y2="-8" />
        </g>

        {/* 8 Petal accent dots */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const px = Math.cos(rad) * 54;
          const py = Math.sin(rad) * 54;
          return <circle key={deg} cx={px} cy={py} r="3.5" fill="#D46A7E" />;
        })}
      </g>
    </svg>
  );
}

export function Act2Decode({ onNext, onBack }: Act2DecodeProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const card = HERITAGE_CARDS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : HERITAGE_CARDS.length - 1));
  };

  const handleNextCard = () => {
    setActiveIndex((prev) => (prev < HERITAGE_CARDS.length - 1 ? prev + 1 : 0));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 42) {
      if (dx < 0 && activeIndex < HERITAGE_CARDS.length - 1) {
        setActiveIndex((i) => i + 1);
      } else if (dx > 0 && activeIndex > 0) {
        setActiveIndex((i) => i - 1);
      }
    }
  };

  return (
    <section
      aria-label="非遗解码"
      className="flex flex-1 flex-col justify-between px-5 pt-4 pb-6"
    >
      {/* Top quiet navigation bar */}
      <header className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-1 pr-2 text-xs font-medium text-[#5C554C] transition-colors hover:text-[#1E1C1A]"
          aria-label="返回开屏"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>序幕</span>
        </button>

        <span className="font-editorial text-sm font-semibold tracking-[0.14em] text-[#1E1C1A]">
          非遗解码
        </span>

        <span className="text-xs font-medium text-[#7A7166] tabular-nums">
          {card.indexLabel}
        </span>
      </header>

      {/* Main swipeable editorial card */}
      <div
        className="my-4 flex flex-1 flex-col justify-center"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <article className="rounded-lg border border-[#1E1C1A]/12 bg-[#FCF9F2] p-4 shadow-[0_14px_30px_-16px_rgba(30,24,18,0.18)]">
          {/* Card visual frame */}
          <div className="overflow-hidden rounded-[4px] border border-[#1E1C1A]/10">
            <CardIllustration cardId={card.id} />
          </div>

          {/* Unboxed editorial metadata line */}
          <div className="mt-4 flex items-center justify-between text-xs text-[#7A7166]">
            <span className="font-medium tracking-[0.1em] text-[#B83B2A]">
              {card.kicker}
            </span>
            <span>{card.detailLine}</span>
          </div>

          {/* Title & Body */}
          <h2 className="mt-2 font-editorial text-[21px] leading-snug font-bold text-[#1E1C1A]">
            {card.title}
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[#2B4C6F]">
            {card.subtitle}
          </p>
          <p className="mt-3 text-[14px] leading-[1.82] text-[#453E36]">
            {card.body}
          </p>
        </article>

        {/* Interactive card switcher: prev / dots / next */}
        <div className="mt-4 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="上一张非遗解码卡片"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#1E1C1A]/14 bg-[#FCF9F2] text-[#1E1C1A] transition-colors hover:bg-[#EFE7D8] active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="非遗解码卡片切换">
            {HERITAGE_CARDS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`查看第 ${idx + 1} 张：${item.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className="flex min-h-[40px] items-center justify-center px-1.5"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-200 ${
                      isSelected ? 'w-7 bg-[#B83B2A]' : 'w-2 bg-[#1E1C1A]/22 hover:bg-[#1E1C1A]/40'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNextCard}
            aria-label="下一张非遗解码卡片"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#1E1C1A]/14 bg-[#FCF9F2] text-[#1E1C1A] transition-colors hover:bg-[#EFE7D8] active:scale-95"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-center text-[11px] text-[#7A7166]">
          左右滑动或点击圆点翻阅非遗工艺卡片
        </p>
      </div>

      {/* Bottom primary CTA */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onNext}
          className="group flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[#B83B2A] px-6 text-[15px] font-semibold tracking-[0.1em] text-[#F5EFE4] shadow-[0_8px_20px_-6px_rgba(184,59,42,0.45)] transition-all duration-150 hover:bg-[#9E3021] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]"
        >
          <span>开始亲手挑花</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
