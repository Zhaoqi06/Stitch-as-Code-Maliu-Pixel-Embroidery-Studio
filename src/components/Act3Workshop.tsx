import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  Eraser,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FABRIC_OPTIONS,
  FabricId,
  getFabricById,
  GRID_SIZE,
  StitchGrid,
  SymmetryMode,
  TemplateId,
  THREAD_COLORS,
} from '../types/embroidery';
import {
  applyStitchToGrid,
  cloneGrid,
  countStitches,
  createEmptyGrid,
  EMBROIDERY_TEMPLATES,
  getSymmetryPoints,
  GridPoint,
} from '../utils/embroidery';
import { stitchAudio } from '../utils/audio';
import { renderEmbroideryCanvas } from '../utils/stitchRenderer';

interface Act3WorkshopProps {
  grid: StitchGrid;
  fabricId: FabricId;
  activeTemplateId: TemplateId | null;
  historyCount: number;
  soundEnabled: boolean;
  onUpdateGrid: (nextGrid: StitchGrid, recordHistory?: boolean) => void;
  onUndo: () => void;
  onSelectFabric: (fabricId: FabricId) => void;
  onSelectTemplate: (templateId: TemplateId) => void;
  onToggleSound: () => void;
  onBack: () => void;
  onProceed: () => void;
}

const SYMMETRY_OPTIONS: Array<{ id: SymmetryMode; label: string }> = [
  { id: 'four-way', label: '四向对称' },
  { id: 'eight-way', label: '八向对称' },
  { id: 'free', label: '单点自由' },
];

/**
 * Miniature SVG preview thumbnail for each 16x16 heritage template card.
 */
function TemplateThumb({ grid, isDark }: { grid: StitchGrid; isDark: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-9 w-9 shrink-0 rounded-[3px] border border-[#1E1C1A]/15"
      aria-hidden="true"
    >
      <rect width="16" height="16" fill={isDark ? '#1F344D' : '#F5EFE4'} />
      {grid.map((row, r) =>
        row.map((hex, c) =>
          hex ? (
            <g key={`${r}-${c}`} stroke={hex} strokeWidth="0.42" strokeLinecap="round">
              <line x1={c + 0.18} y1={r + 0.18} x2={c + 0.82} y2={r + 0.82} />
              <line x1={c + 0.18} y1={r + 0.82} x2={c + 0.82} y2={r + 0.18} />
            </g>
          ) : null
        )
      )}
    </svg>
  );
}

export function Act3Workshop({
  grid,
  fabricId,
  activeTemplateId,
  historyCount,
  soundEnabled,
  onUpdateGrid,
  onUndo,
  onSelectFabric,
  onSelectTemplate,
  onToggleSound,
  onBack,
  onProceed,
}: Act3WorkshopProps) {
  const [symmetryMode, setSymmetryMode] = useState<SymmetryMode>('four-way');
  const [selectedColor, setSelectedColor] = useState<string>(THREAD_COLORS[0].hex);
  const [isEraser, setIsEraser] = useState(false);
  const [hoverCells, setHoverCells] = useState<GridPoint[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPointerDownRef = useRef(false);
  const strokeRecordedRef = useRef(false);
  const lastCellKeyRef = useRef<string | null>(null);
  const latestGridRef = useRef<StitchGrid>(grid);

  useEffect(() => {
    latestGridRef.current = grid;
  }, [grid]);

  const fabric = useMemo(() => getFabricById(fabricId), [fabricId]);
  const stitchTotal = useMemo(() => countStitches(grid), [grid]);
  const activeColorName = useMemo(() => {
    if (isEraser) return '橡皮擦';
    return THREAD_COLORS.find((c) => c.hex === selectedColor)?.name ?? '绣线';
  }, [isEraser, selectedColor]);

  // Re-render 16x16 cross-stitch canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = canvas.clientWidth || 356;
    if (canvas.width !== Math.round(cssSize * dpr) || canvas.height !== Math.round(cssSize * dpr)) {
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    renderEmbroideryCanvas(ctx, cssSize, cssSize, grid, fabric, {
      showFabric: true,
      showGrid: true,
      symmetryGuide: symmetryMode,
      padding: 8,
      hoverCells,
      hoverColor: isEraser ? null : selectedColor,
    });
  }, [grid, fabric, symmetryMode, hoverCells, isEraser, selectedColor]);

  const getCellFromPointerEvent = useCallback((e: React.PointerEvent<HTMLCanvasElement>): GridPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const pad = 8;
    const inner = rect.width - pad * 2;
    const x = e.clientX - rect.left - pad;
    const y = e.clientY - rect.top - pad;
    if (x < 0 || y < 0 || x >= inner || y >= inner) return null;
    const col = Math.floor((x / inner) * GRID_SIZE);
    const row = Math.floor((y / inner) * GRID_SIZE);
    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return null;
    return { row, col };
  }, []);

  const paintCell = useCallback(
    (pt: GridPoint) => {
      const key = `${pt.row},${pt.col}`;
      if (lastCellKeyRef.current === key) return;
      lastCellKeyRef.current = key;

      const targetColor = isEraser ? null : selectedColor;
      const { grid: nextGrid, changed } = applyStitchToGrid(
        latestGridRef.current,
        pt.row,
        pt.col,
        targetColor,
        symmetryMode
      );

      if (changed) {
        const shouldRecordHistory = !strokeRecordedRef.current;
        strokeRecordedRef.current = true;
        latestGridRef.current = nextGrid;
        onUpdateGrid(nextGrid, shouldRecordHistory);
        if (soundEnabled) {
          stitchAudio.playStitch(isEraser);
        }
      }
    },
    [isEraser, onUpdateGrid, selectedColor, soundEnabled, symmetryMode]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isPointerDownRef.current = true;
    strokeRecordedRef.current = false;
    lastCellKeyRef.current = null;

    const pt = getCellFromPointerEvent(e);
    if (pt) {
      paintCell(pt);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCellFromPointerEvent(e);
    if (isPointerDownRef.current) {
      e.preventDefault();
      if (pt) {
        paintCell(pt);
      }
      if (hoverCells.length > 0) setHoverCells([]);
      return;
    }

    // Desktop hover symmetry preview
    if (e.pointerType === 'mouse' && pt) {
      setHoverCells(getSymmetryPoints(pt.row, pt.col, symmetryMode));
    } else if (hoverCells.length > 0) {
      setHoverCells([]);
    }
  };

  const endStroke = () => {
    isPointerDownRef.current = false;
    strokeRecordedRef.current = false;
    lastCellKeyRef.current = null;
  };

  const handleClearCanvas = () => {
    if (stitchTotal === 0) return;
    onUpdateGrid(createEmptyGrid(), true);
    if (soundEnabled) stitchAudio.playStitch(true);
  };

  const handlePickColor = (hex: string) => {
    setSelectedColor(hex);
    setIsEraser(false);
  };

  const handleLoadTemplate = (tplId: TemplateId) => {
    onSelectTemplate(tplId);
    setIsEraser(false);
    if (soundEnabled) stitchAudio.playStitch(false);
  };

  return (
    <section
      aria-label="像素挑花工坊"
      className="flex flex-1 flex-col justify-between px-4 pt-3 pb-5"
    >
      {/* Top Studio Header */}
      <header className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-0.5 pr-2 text-xs font-medium text-[#5C554C] transition-colors hover:text-[#1E1C1A]"
          aria-label="返回非遗解码"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>解码</span>
        </button>

        <div className="flex items-center gap-2">
          <h1 className="font-editorial text-[15px] font-bold tracking-[0.1em] text-[#1E1C1A]">
            像素挑花工坊
          </h1>
          <span aria-hidden="true" className="text-[#1E1C1A]/25">
            ·
          </span>
          <span
            data-testid="stitch-count"
            className="text-xs font-medium text-[#6B6257] tabular-nums"
          >
            {stitchTotal} 针
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? '关闭落针音效' : '开启落针音效'}
          aria-pressed={soundEnabled}
          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border transition-colors ${
            soundEnabled
              ? 'border-[#1E1C1A]/14 bg-[#FCF9F2] text-[#1E1C1A]'
              : 'border-[#1E1C1A]/10 bg-transparent text-[#8A8073]'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Main 16x16 Cross-Stitch Canvas Frame */}
      <div className="mt-2.5 flex flex-col items-center">
        <div className="w-full max-w-[348px] rounded-md border border-[#1E1C1A]/15 bg-[#FCF9F2] p-2 shadow-[0_12px_28px_-14px_rgba(30,24,18,0.22)]">
          <canvas
            ref={canvasRef}
            data-testid="workshop-canvas"
            data-stitch-count={stitchTotal}
            data-symmetry={symmetryMode}
            data-fabric={fabricId}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            onPointerLeave={() => {
              endStroke();
              setHoverCells([]);
            }}
            className="block aspect-square w-full cursor-crosshair touch-none rounded-[2px] border border-[#1E1C1A]/12 select-none"
            aria-label="麻柳刺绣十六乘十六十字挑花交互画布，支持点击或拖拽刺绣"
          />
        </div>
      </div>

      {/* Studio Controls Stack */}
      <div className="mt-2.5 space-y-2">
        {/* Row 1: Symmetry Segmented Control + Quick Tools */}
        <div className="flex items-center justify-between gap-2">
          <div
            role="radiogroup"
            aria-label="对称挑花模式"
            className="grid flex-1 grid-cols-3 gap-0.5 rounded-lg border border-[#1E1C1A]/12 bg-[#EAE1D0]/70 p-0.5"
          >
            {SYMMETRY_OPTIONS.map((opt) => {
              const active = symmetryMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSymmetryMode(opt.id)}
                  className={`min-h-[36px] rounded-[6px] px-1.5 text-[12px] font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#1E1C1A] text-[#F5EFE4] shadow-xs'
                      : 'text-[#524B42] hover:text-[#1E1C1A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsEraser((v) => !v)}
              aria-label="橡皮擦"
              aria-pressed={isEraser}
              title="橡皮擦"
              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border transition-colors ${
                isEraser
                  ? 'border-[#B83B2A] bg-[#B83B2A] text-[#F5EFE4]'
                  : 'border-[#1E1C1A]/14 bg-[#FCF9F2] text-[#3A342D] hover:bg-[#EFE7D8]'
              }`}
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onUndo}
              disabled={historyCount === 0}
              aria-label={`撤销上一步（可撤销 ${historyCount} 步）`}
              title="撤销"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#1E1C1A]/14 bg-[#FCF9F2] text-[#3A342D] transition-colors hover:bg-[#EFE7D8] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleClearCanvas}
              disabled={stitchTotal === 0}
              aria-label="清空画布"
              title="清空画布"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#1E1C1A]/14 bg-[#FCF9F2] text-[#3A342D] transition-colors hover:border-[#B83B2A]/40 hover:text-[#B83B2A] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Row 2: Dedicated 6 Traditional Thread Colors + Dedicated 3 Labeled Fabric Switcher */}
        <div className="rounded-lg border border-[#1E1C1A]/10 bg-[#FCF9F2] px-3 py-2.5">
          <div className="flex items-center justify-between text-[11px] text-[#6E655A]">
            <span>传统绣线 · {activeColorName}</span>
            <span>6 色棉线</span>
          </div>

          <div
            className="mt-2 grid grid-cols-6 place-items-center gap-1"
            role="group"
            aria-label="麻柳传统绣线色盘"
          >
            {THREAD_COLORS.map((color) => {
              const isSelected = !isEraser && selectedColor === color.hex;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => handlePickColor(color.hex)}
                  aria-label={`选择${color.name}绣线`}
                  aria-pressed={isSelected}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-transform active:scale-95 ${
                    isSelected
                      ? 'ring-2 ring-[#B83B2A] ring-offset-2 ring-offset-[#FCF9F2]'
                      : 'hover:scale-105'
                  }`}
                >
                  <span
                    className={`block h-7 w-7 rounded-full shadow-inner ${color.bgClass} ${
                      color.needsLightRing ? 'border border-[#1E1C1A]/25' : ''
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 border-t border-[#1E1C1A]/8 pt-2">
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="土布底色切换">
              {FABRIC_OPTIONS.map((f) => {
                const isSelected = fabricId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectFabric(f.id)}
                    aria-label={`切换为${f.name}`}
                    aria-pressed={isSelected}
                    className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-[#B83B2A] bg-[#F5EFE4] text-[#B83B2A]'
                        : 'border-[#1E1C1A]/12 bg-transparent text-[#524B42] hover:border-[#1E1C1A]/30'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 rounded-[2px] border border-black/15 ${f.bgClass}`}
                    />
                    <span>{f.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 3: 4 Built-in Heritage Templates */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#6E655A]">
            <span>内置非遗底稿（点击载入并自由二创改色）</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="内置非遗底稿模板">
            {EMBROIDERY_TEMPLATES.map((tpl) => {
              const isActive = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleLoadTemplate(tpl.id)}
                  aria-pressed={isActive}
                  className={`flex flex-col items-center gap-1 rounded-lg border px-1.5 py-1.5 text-center transition-all active:scale-[0.98] ${
                    isActive
                      ? 'border-[#B83B2A] bg-[#FCF9F2] shadow-xs'
                      : 'border-[#1E1C1A]/12 bg-[#FCF9F2]/75 hover:border-[#1E1C1A]/30 hover:bg-[#FCF9F2]'
                  }`}
                >
                  <TemplateThumb
                    grid={tpl.grid}
                    isDark={tpl.recommendedFabric === 'indigo'}
                  />
                  <span className="text-[11px] font-medium whitespace-nowrap text-[#1E1C1A]">
                    {tpl.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Primary CTA */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => {
            latestGridRef.current = cloneGrid(grid);
            onProceed();
          }}
          className="group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#B83B2A] px-6 text-[15px] font-semibold tracking-[0.08em] text-[#F5EFE4] shadow-[0_8px_20px_-6px_rgba(184,59,42,0.45)] transition-all duration-150 hover:bg-[#9E3021] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]"
        >
          <span>生成我的非遗文创</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
