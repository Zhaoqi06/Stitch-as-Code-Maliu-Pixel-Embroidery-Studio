import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Download, ImageDown, X } from 'lucide-react';
import {
  BLESSING_QUOTES,
  FabricId,
  getFabricById,
  MerchTabId,
  StitchGrid,
} from '../types/embroidery';
import { countStitches } from '../utils/embroidery';
import { generateCommemorativePoster } from '../utils/posterGenerator';
import { renderEmbroideryToDataUrl } from '../utils/stitchRenderer';

interface Act4ShowcaseProps {
  grid: StitchGrid;
  fabricId: FabricId;
  onBackToWorkshop: () => void;
}

const MERCH_TABS: Array<{ id: MerchTabId; label: string }> = [
  { id: 'tote', label: '校园帆布袋' },
  { id: 'bookmark', label: '非遗刺绣书签' },
  { id: 'badge', label: '青年圆形徽章' },
];

export function Act4Showcase({ grid, fabricId, onBackToWorkshop }: Act4ShowcaseProps) {
  const [activeTab, setActiveTab] = useState<MerchTabId>('tote');
  const [selectedQuote, setSelectedQuote] = useState<string>(BLESSING_QUOTES[0]);
  const [author, setAuthor] = useState<string>('蜀道青年');
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const fabric = useMemo(() => getFabricById(fabricId), [fabricId]);
  const stitchTotal = useMemo(() => countStitches(grid), [grid]);

  // Pre-render the user's live embroidery artwork (both transparent-backed & fabric-backed)
  const [artworkTransparentUrl, setArtworkTransparentUrl] = useState<string>('');
  const [artworkPatchUrl, setArtworkPatchUrl] = useState<string>('');

  useEffect(() => {
    setArtworkTransparentUrl(renderEmbroideryToDataUrl(grid, fabric, 440, false));
    setArtworkPatchUrl(renderEmbroideryToDataUrl(grid, fabric, 440, true));
  }, [grid, fabric]);

  const handleGeneratePoster = () => {
    setIsGenerating(true);
    // Defer slightly so React paints button feedback before synchronous offscreen canvas draw
    requestAnimationFrame(() => {
      const url = generateCommemorativePoster({
        grid,
        fabric,
        quote: selectedQuote,
        author: author.trim() || '蜀道青年',
      });
      setPosterUrl(url);
      setIsGenerating(false);
    });
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    const link = document.createElement('a');
    const safeName = (author.trim() || '蜀道青年').replace(/[\\/:*?"<>|]/g, '');
    link.download = `麻柳像素非遗海报-${safeName}.png`;
    link.href = posterUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section
      aria-label="文创落地预览与签文海报生成"
      className="flex flex-1 flex-col justify-between px-4 pt-3 pb-6"
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-2.5">
        <button
          type="button"
          onClick={onBackToWorkshop}
          className="inline-flex min-h-[38px] items-center gap-0.5 pr-2 text-xs font-medium text-[#5C554C] transition-colors hover:text-[#1E1C1A]"
          aria-label="返回挑花工坊继续修改"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>修改绣片</span>
        </button>

        <h1 className="font-editorial text-[15px] font-bold tracking-[0.1em] text-[#1E1C1A]">
          非遗文创预览
        </h1>

        <span className="text-xs font-medium text-[#6B6257] tabular-nums">
          {stitchTotal} 针
        </span>
      </header>

      {/* Merch Tab Switcher */}
      <div
        role="tablist"
        aria-label="文创样机切换"
        className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-[#1E1C1A]/12 bg-[#EAE1D0]/75 p-1"
      >
        {MERCH_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] rounded-md px-2 text-[12px] font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#1E1C1A] text-[#F5EFE4] shadow-xs'
                  : 'text-[#524B42] hover:text-[#1E1C1A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Live SVG/Canvas Composited Product Mockup Stage */}
      <div
        data-testid="merch-stage"
        data-active-tab={activeTab}
        className="relative mt-3 flex h-[284px] items-center justify-center overflow-hidden rounded-lg border border-[#1E1C1A]/12 bg-[#EFE7D8] shadow-inner"
      >
        {/* Subtle radial studio spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,253,248,0.72)_0%,rgba(220,206,182,0.45)_75%,rgba(195,178,150,0.32)_100%)]"
        />

        {activeTab === 'tote' && (
          <svg
            viewBox="0 0 340 284"
            className="relative z-10 h-full w-full max-w-[340px]"
            role="img"
            aria-label="麻柳刺绣校园帆布袋实时预览"
          >
            <defs>
              <linearGradient id="toteCanvasGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FAF5EA" />
                <stop offset="55%" stopColor="#F2E8D5" />
                <stop offset="100%" stopColor="#E4D6BC" />
              </linearGradient>
              <linearGradient id="toteStrapGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DFD0B5" />
                <stop offset="50%" stopColor="#EFE5D2" />
                <stop offset="100%" stopColor="#D6C4A4" />
              </linearGradient>
              <filter id="softDrop" x="-15%" y="-10%" width="130%" height="130%">
                <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#2A2218" floodOpacity="0.16" />
              </filter>
            </defs>

            {/* Ambient table shadow */}
            <ellipse cx="170" cy="262" rx="94" ry="10" fill="#3B3124" fillOpacity="0.14" />

            <g filter="url(#softDrop)">
              {/* Back strap */}
              <path
                d="M 126 88 C 126 30, 140 20, 170 20 C 200 20, 214 30, 214 88"
                fill="none"
                stroke="#D6C6A9"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Front cotton webbing strap */}
              <path
                d="M 118 92 C 118 28, 134 18, 170 18 C 206 18, 222 28, 222 92"
                fill="none"
                stroke="url(#toteStrapGrad)"
                strokeWidth="13"
                strokeLinecap="round"
              />
              {/* Subtle strap center stitch */}
              <path
                d="M 118 92 C 118 28, 134 18, 170 18 C 206 18, 222 28, 222 92"
                fill="none"
                stroke="#BFA985"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Tote Bag Body */}
              <path
                d="M 80 86 L 260 86 L 268 250 C 268 256, 263 260, 256 260 L 84 260 C 77 260, 72 256, 72 250 Z"
                fill="url(#toteCanvasGrad)"
                stroke="#C9B89B"
                strokeWidth="1.2"
              />

              {/* Top hem double stitching */}
              <line x1="81" y1="98" x2="259" y2="98" stroke="#BBA888" strokeWidth="1" strokeDasharray="3 2.5" />
              <line x1="81" y1="102" x2="259" y2="102" stroke="#D8C8AE" strokeWidth="0.7" />

              {/* Left & right soft natural cotton fold creases */}
              <path d="M 86 96 Q 94 176 82 256" fill="none" stroke="#D5C4A6" strokeOpacity="0.45" strokeWidth="3" />
              <path d="M 254 96 Q 246 176 258 256" fill="none" stroke="#CBB794" strokeOpacity="0.42" strokeWidth="3" />

              {/* Strap reinforcement X-box stitching */}
              <g stroke="#B8A482" strokeWidth="1">
                <rect x="112" y="88" width="12" height="14" fill="#EFE4D0" />
                <line x1="112" y1="88" x2="124" y2="102" />
                <line x1="124" y1="88" x2="112" y2="102" />

                <rect x="216" y="88" width="12" height="14" fill="#EFE4D0" />
                <line x1="216" y1="88" x2="228" y2="102" />
                <line x1="228" y1="88" x2="216" y2="102" />
              </g>

              {/* Sewn embroidery patch frame on tote center */}
              {fabric.isDark ? (
                <>
                  <rect
                    x="108"
                    y="112"
                    width="124"
                    height="124"
                    rx="3"
                    fill={fabric.hex}
                    stroke="#A69374"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="111"
                    y="115"
                    width="118"
                    height="118"
                    rx="2"
                    fill="none"
                    stroke="#F5EFE4"
                    strokeOpacity="0.32"
                    strokeWidth="0.9"
                    strokeDasharray="3 2.5"
                  />
                  {artworkPatchUrl && (
                    <image
                      href={artworkPatchUrl}
                      x="112"
                      y="116"
                      width="116"
                      height="116"
                      preserveAspectRatio="xMidYMid meet"
                    />
                  )}
                </>
              ) : (
                <>
                  <rect
                    x="108"
                    y="112"
                    width="124"
                    height="124"
                    rx="2"
                    fill="#F8F2E6"
                    fillOpacity="0.65"
                    stroke="#C5B293"
                    strokeWidth="1"
                    strokeDasharray="3 2.5"
                  />
                  {artworkTransparentUrl && (
                    <image
                      href={artworkTransparentUrl}
                      x="112"
                      y="116"
                      width="116"
                      height="116"
                      preserveAspectRatio="xMidYMid meet"
                    />
                  )}
                </>
              )}

              {/* Subtle woven red brand tag at lower right seam */}
              <rect x="257" y="218" width="10" height="16" rx="1" fill="#B83B2A" />
              <text
                x="262"
                y="229"
                fill="#F5EFE4"
                fontSize="6"
                textAnchor="middle"
                fontFamily="serif"
              >
                麻
              </text>
            </g>
          </svg>
        )}

        {activeTab === 'bookmark' && (
          <svg
            viewBox="0 0 340 284"
            className="relative z-10 h-full w-full max-w-[340px]"
            role="img"
            aria-label="麻柳刺绣非遗书签实时预览"
          >
            <defs>
              <linearGradient id="bookmarkCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={fabric.isDark ? fabric.hex : '#FAF4E7'} />
                <stop offset="100%" stopColor={fabric.isDark ? '#141B24' : '#ECE0CA'} />
              </linearGradient>
              <linearGradient id="brassRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6C27A" />
                <stop offset="50%" stopColor="#C88A2E" />
                <stop offset="100%" stopColor="#8A5A14" />
              </linearGradient>
              <filter id="bmShadow" x="-20%" y="-10%" width="140%" height="130%">
                <feDropShadow dx="4" dy="10" stdDeviation="8" floodColor="#201911" floodOpacity="0.22" />
              </filter>
            </defs>

            {/* Decorative editorial book page edge beneath bookmark */}
            <rect
              x="60"
              y="26"
              width="220"
              height="234"
              rx="4"
              fill="#F8F3E8"
              stroke="#D5C7AE"
              strokeWidth="1"
            />
            <line x1="88" y1="26" x2="88" y2="260" stroke="#E4D7C1" strokeWidth="1" />
            <g stroke="#DED1BC" strokeWidth="1">
              <line x1="100" y1="68" x2="258" y2="68" />
              <line x1="100" y1="92" x2="258" y2="92" />
              <line x1="100" y1="116" x2="258" y2="116" />
              <line x1="100" y1="140" x2="258" y2="140" />
              <line x1="100" y1="164" x2="258" y2="164" />
              <line x1="100" y1="188" x2="258" y2="188" />
              <line x1="100" y1="212" x2="258" y2="212" />
            </g>

            {/* Vertical Chinese Embroidered Bookmark */}
            <g filter="url(#bmShadow)">
              {/* Braided Cinnabar Silk Cord & Tassel hanging from bottom */}
              <line x1="170" y1="214" x2="170" y2="232" stroke="#B83B2A" strokeWidth="2.8" />
              {/* Wooden/amber bead knot */}
              <circle cx="170" cy="234" r="5" fill="#C88A2E" stroke="#8C5B15" strokeWidth="1" />
              {/* Silk tassel cap */}
              <rect x="165" y="238" width="10" height="6" rx="2" fill="#B83B2A" />
              {/* Flowing silk tassel strands */}
              <g stroke="#B83B2A" strokeWidth="1.4" strokeLinecap="round">
                <line x1="166" y1="244" x2="161" y2="274" />
                <line x1="168" y1="244" x2="165" y2="276" />
                <line x1="170" y1="244" x2="170" y2="277" />
                <line x1="172" y1="244" x2="175" y2="276" />
                <line x1="174" y1="244" x2="179" y2="274" />
              </g>

              {/* Bookmark Main Body */}
              <rect
                x="118"
                y="18"
                width="104"
                height="198"
                rx="8"
                fill="url(#bookmarkCardGrad)"
                stroke="#B8A382"
                strokeWidth="1.2"
              />
              {/* Fine stitched inner border */}
              <rect
                x="125"
                y="25"
                width="90"
                height="184"
                rx="5"
                fill="none"
                stroke={fabric.isDark ? '#E8DEC8' : '#8C7A60'}
                strokeOpacity="0.35"
                strokeWidth="0.9"
                strokeDasharray="3 2.5"
              />

              {/* Top decorative label */}
              <text
                x="170"
                y="46"
                fill={fabric.isDark ? '#E8DEC8' : '#6B6257'}
                fontSize="8.5"
                letterSpacing="3"
                textAnchor="middle"
                fontFamily="serif"
              >
                麻柳挑花
              </text>

              {/* Center square embroidery window */}
              <rect
                x="130"
                y="58"
                width="80"
                height="80"
                rx="2"
                fill={fabric.hex}
                stroke={fabric.isDark ? '#E8DEC8' : '#C2B194'}
                strokeOpacity="0.4"
                strokeWidth="1"
              />
              {artworkPatchUrl && (
                <image
                  href={artworkPatchUrl}
                  x="132"
                  y="60"
                  width="76"
                  height="76"
                  preserveAspectRatio="xMidYMid meet"
                />
              )}

              {/* Vertical blessing inscription preview on bookmark */}
              <text
                x="170"
                y="162"
                fill={fabric.isDark ? '#F5EFE4' : '#2C2620'}
                fontSize="9"
                letterSpacing="1.2"
                textAnchor="middle"
                fontFamily="serif"
              >
                {selectedQuote.split('，')[0]}
              </text>
              <text
                x="170"
                y="177"
                fill={fabric.isDark ? '#D6C8AE' : '#6E655A'}
                fontSize="9"
                letterSpacing="1.2"
                textAnchor="middle"
                fontFamily="serif"
              >
                {selectedQuote.split('，')[1] ?? ''}
              </text>

              {/* Bottom brass eyelet */}
              <circle
                cx="170"
                cy="202"
                r="5.5"
                fill="#EFE7D8"
                stroke="url(#brassRing)"
                strokeWidth="2.4"
              />
            </g>
          </svg>
        )}

        {activeTab === 'badge' && (
          <svg
            viewBox="0 0 340 284"
            className="relative z-10 h-full w-full max-w-[340px]"
            role="img"
            aria-label="麻柳刺绣青年圆形徽章实时预览"
          >
            <defs>
              <linearGradient id="metalRim" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#F4E4C1" />
                <stop offset="30%" stopColor="#C8A262" />
                <stop offset="65%" stopColor="#8E6B33" />
                <stop offset="100%" stopColor="#E6CE9A" />
              </linearGradient>
              <radialGradient id="badgeSheen" cx="30%" cy="24%" r="72%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
                <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.06" />
                <stop offset="85%" stopColor="#000000" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
              </radialGradient>
              <clipPath id="badgeClip">
                <circle cx="170" cy="140" r="88" />
              </clipPath>
              <filter id="badgeDrop" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="14" stdDeviation="11" floodColor="#1E1811" floodOpacity="0.25" />
              </filter>
            </defs>

            {/* Archival collector backing card behind circular badge */}
            <rect
              x="76"
              y="22"
              width="188"
              height="240"
              rx="6"
              fill="#FAF5EB"
              stroke="#C9B99F"
              strokeWidth="1.2"
            />
            <text
              x="170"
              y="44"
              fill="#6E655A"
              fontSize="9"
              letterSpacing="2.5"
              textAnchor="middle"
              fontFamily="serif"
            >
              蜀道青年 · 非遗徽章
            </text>
            <text
              x="170"
              y="248"
              fill="#8A7F72"
              fontSize="8.5"
              letterSpacing="1.5"
              textAnchor="middle"
            >
              MALIU PIXEL BADGE · 58MM
            </text>

            {/* Circular Metal-Rimmed Embroidered Badge */}
            <g filter="url(#badgeDrop)">
              {/* Outer brushed brass rim */}
              <circle cx="170" cy="140" r="94" fill="url(#metalRim)" />
              <circle cx="170" cy="140" r="89.5" fill="#3B2F22" />

              {/* Fabric-wrapped badge face */}
              <g clipPath="url(#badgeClip)">
                <rect x="80" y="50" width="180" height="180" fill={fabric.hex} />
                {artworkPatchUrl && (
                  <image
                    href={artworkPatchUrl}
                    x="100"
                    y="70"
                    width="140"
                    height="140"
                    preserveAspectRatio="xMidYMid meet"
                  />
                )}
                {/* Inner circular stitched ring */}
                <circle
                  cx="170"
                  cy="140"
                  r="80"
                  fill="none"
                  stroke={fabric.isDark ? '#E8DEC8' : '#8C7A60'}
                  strokeOpacity="0.34"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                {/* Soft domed enamel/metallic highlight overlay */}
                <circle cx="170" cy="140" r="88" fill="url(#badgeSheen)" />
                {/* Crisp curved top specular arc */}
                <path
                  d="M 108 102 A 72 72 0 0 1 206 76"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.35"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </svg>
        )}
      </div>

      {/* Blessing Quote Selector & Artisan Signature */}
      <div className="mt-3.5 space-y-3">
        <div>
          <span className="block text-[11px] font-medium tracking-[0.06em] text-[#6E655A]">
            选择青年祝福签文
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="青年祝福签文">
            {BLESSING_QUOTES.map((quote) => {
              const active = selectedQuote === quote;
              return (
                <button
                  key={quote}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedQuote(quote)}
                  className={`min-h-[42px] rounded-lg border px-2.5 py-2 text-center font-editorial text-[12.5px] font-medium transition-all active:scale-[0.98] ${
                    active
                      ? 'border-[#B83B2A] bg-[#FCF9F2] text-[#B83B2A] shadow-xs'
                      : 'border-[#1E1C1A]/12 bg-[#FCF9F2]/75 text-[#3A342D] hover:border-[#1E1C1A]/30'
                  }`}
                >
                  {quote}
                </button>
              );
            })}
          </div>
        </div>

        {/* Artisan Signature Field */}
        <div className="flex items-center gap-3 rounded-lg border border-[#1E1C1A]/12 bg-[#FCF9F2] px-3.5 py-2">
          <label
            htmlFor="artisan-signature"
            className="shrink-0 text-xs font-medium text-[#6B6257]"
          >
            绣匠署名
          </label>
          <span aria-hidden="true" className="h-4 w-px bg-[#1E1C1A]/12" />
          <input
            id="artisan-signature"
            type="text"
            value={author}
            maxLength={12}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="蜀道青年"
            className="min-h-[32px] w-full bg-transparent font-editorial text-sm font-semibold text-[#1E1C1A] placeholder:text-[#A39A8E] focus:outline-none"
          />
        </div>
      </div>

      {/* Primary Poster Generate CTA */}
      <div className="mt-4">
        <button
          type="button"
          onClick={handleGeneratePoster}
          disabled={isGenerating}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#B83B2A] px-6 text-[15px] font-semibold tracking-[0.08em] text-[#F5EFE4] shadow-[0_8px_20px_-6px_rgba(184,59,42,0.45)] transition-all duration-150 hover:bg-[#9E3021] active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]"
        >
          <ImageDown className="h-4 w-4" aria-hidden="true" />
          <span>{isGenerating ? '正在织造高清海报...' : '生成专属非遗海报'}</span>
        </button>
      </div>

      {/* High-Res 750x1334 Poster Preview Modal */}
      {posterUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="专属麻柳像素非遗海报预览"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181512]/80 p-4 backdrop-blur-xs"
        >
          <div className="relative flex max-h-[92vh] w-full max-w-[390px] flex-col rounded-xl border border-[#E8DEC8]/20 bg-[#F5EFE4] p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1E1C1A]/10 pb-2.5">
              <h2 className="font-editorial text-sm font-bold tracking-[0.1em] text-[#1E1C1A]">
                专属非遗纪念海报
              </h2>
              <button
                type="button"
                onClick={() => setPosterUrl(null)}
                aria-label="关闭海报预览"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#5C554C] transition-colors hover:bg-[#EAE1D0] hover:text-[#1E1C1A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="my-3 flex flex-1 items-center justify-center overflow-hidden rounded-md bg-[#EAE1D0]/60 p-2">
              <img
                src={posterUrl}
                alt="专属麻柳刺绣非遗纪念海报"
                data-testid="generated-poster-img"
                className="max-h-[56vh] w-auto rounded-[3px] border border-[#1E1C1A]/12 object-contain shadow-md"
              />
            </div>

            <p className="mb-3 text-center text-xs text-[#6E655A]">
              手机端可长按图片保存分享 · 750 × 1334 高清 PNG
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPosterUrl(null);
                  onBackToWorkshop();
                }}
                className="min-h-[46px] rounded-lg border border-[#1E1C1A]/18 bg-[#FCF9F2] px-3 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#EAE1D0] active:scale-[0.98]"
              >
                返回继续修改
              </button>

              <button
                type="button"
                onClick={handleDownloadPoster}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg bg-[#B83B2A] px-3 text-xs font-semibold text-[#F5EFE4] transition-colors hover:bg-[#9E3021] active:scale-[0.98]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>一键下载 PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
