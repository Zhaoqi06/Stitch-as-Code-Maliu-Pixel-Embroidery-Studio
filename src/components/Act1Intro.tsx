import { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { FABRIC_OPTIONS, StitchGrid } from '../types/embroidery';
import {
  createEmptyGrid,
  getRadialStitchSequence,
  getTemplateById,
} from '../utils/embroidery';
import { renderEmbroideryCanvas } from '../utils/stitchRenderer';

interface Act1IntroProps {
  onEnter: () => void;
}

const FLOWER_TEMPLATE = getTemplateById('octagonal-flower');
const STITCH_SEQUENCE = getRadialStitchSequence(FLOWER_TEMPLATE.grid);
const CREAM_FABRIC = FABRIC_OPTIONS[0];

export function Act1Intro({ onEnter }: Act1IntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [stitchedCount, setStitchedCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displaySize = 272;
    canvas.width = displaySize * dpr;
    canvas.height = displaySize * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      renderEmbroideryCanvas(ctx, displaySize, displaySize, FLOWER_TEMPLATE.grid, CREAM_FABRIC, {
        showFabric: true,
        showGrid: true,
        padding: 12,
        codeGlow: 0.75,
      });
      setStitchedCount(STITCH_SEQUENCE.length);
      setIsCompleted(true);
      return;
    }

    const workingGrid: StitchGrid = createEmptyGrid();
    let currentIndex = 0;
    let rafId = 0;
    let lastTick = performance.now();
    let glowPhase = 0;
    let done = false;

    setStitchedCount(0);
    setIsCompleted(false);

    // Draw initial bare linen grid immediately on frame 0
    renderEmbroideryCanvas(ctx, displaySize, displaySize, workingGrid, CREAM_FABRIC, {
      showFabric: true,
      showGrid: true,
      padding: 12,
      codeGlow: 0,
    });

    const step = (now: number) => {
      if (!done) {
        const elapsed = now - lastTick;
        // Stitch ~2 cells every 24ms so the 16x16 octagonal flower blooms briskly in ~2.2s
        if (elapsed >= 24) {
          lastTick = now;
          const batch = 2;
          for (let i = 0; i < batch && currentIndex < STITCH_SEQUENCE.length; i++) {
            const cell = STITCH_SEQUENCE[currentIndex];
            workingGrid[cell.row][cell.col] = cell.color;
            currentIndex++;
          }
          setStitchedCount(currentIndex);

          if (currentIndex >= STITCH_SEQUENCE.length) {
            done = true;
            setIsCompleted(true);
          }

          renderEmbroideryCanvas(ctx, displaySize, displaySize, workingGrid, CREAM_FABRIC, {
            showFabric: true,
            showGrid: true,
            padding: 12,
            codeGlow: 0,
          });
        }
        rafId = requestAnimationFrame(step);
      } else {
        // Gentle pixel-coordinate lattice shimmer after stitching completes
        glowPhase += 0.04;
        const glow = 0.45 + Math.sin(glowPhase) * 0.35;
        renderEmbroideryCanvas(ctx, displaySize, displaySize, workingGrid, CREAM_FABRIC, {
          showFabric: true,
          showGrid: true,
          padding: 12,
          codeGlow: glow,
        });
        if (glowPhase < Math.PI * 3.5) {
          rafId = requestAnimationFrame(step);
        } else {
          // Settle calmly at a crisp subtle pixel-code lattice glow (saves CPU)
          renderEmbroideryCanvas(ctx, displaySize, displaySize, workingGrid, CREAM_FABRIC, {
            showFabric: true,
            showGrid: true,
            padding: 12,
            codeGlow: 0.6,
          });
        }
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [replayKey]);

  return (
    <section
      aria-label="开屏破题"
      className="flex flex-1 flex-col justify-between px-6 pt-5 pb-7"
    >
      {/* Top quiet editorial masthead */}
      <header className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-3 text-[11px] tracking-[0.14em] text-[#6B6257]">
        <span>第一届蜀道非遗 IP 设计大赛</span>
        <span>广元朝天 · 麻柳刺绣</span>
      </header>

      {/* Center focal anchor: 16x16 auto-stitching embroidery frame */}
      <div className="my-4 flex flex-col items-center">
        <div className="relative rounded-sm border border-[#1E1C1A]/15 bg-[#FCF9F2] p-3 shadow-[0_14px_34px_-14px_rgba(30,24,18,0.22)]">
          {/* Subtle corner registration marks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -left-1 h-2.5 w-2.5 border-t-2 border-l-2 border-[#B83B2A]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 h-2.5 w-2.5 border-t-2 border-r-2 border-[#B83B2A]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -left-1 h-2.5 w-2.5 border-b-2 border-l-2 border-[#B83B2A]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1 -bottom-1 h-2.5 w-2.5 border-r-2 border-b-2 border-[#B83B2A]"
          />

          <canvas
            ref={canvasRef}
            data-testid="intro-canvas"
            data-stitched={stitchedCount}
            data-completed={isCompleted ? 'true' : 'false'}
            className="block h-[272px] w-[272px] rounded-[2px] border border-[#1E1C1A]/10"
            aria-label="麻柳刺绣十六乘十六八角花自动十字挑花演示画布"
          />
        </div>

        {/* Quiet caption + replay trigger */}
        <div className="mt-3 flex items-center gap-3 text-xs text-[#6E655A]">
          <span className="tabular-nums">
            16 × 16 麻柳八角花 · {stitchedCount}/{STITCH_SEQUENCE.length} 针
          </span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex items-center gap-1 font-medium text-[#B83B2A] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                重播挑花
              </button>
            </>
          )}
        </div>
      </div>

      {/* Editorial title lockup & golden quote */}
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-3">
          <h1 className="font-editorial text-[36px] leading-tight font-bold tracking-[0.12em] text-[#1E1C1A]">
            针脚即代码
          </h1>
          <span
            aria-hidden="true"
            className="seal-mark flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded-[3px] text-[11px] font-bold tracking-tight"
          >
            <span>麻</span>
            <span>柳</span>
          </span>
        </div>

        <p className="mt-2 text-[13px] font-medium tracking-[0.12em] text-[#2B4C6F]">
          麻柳像素非遗工坊 · 蜀道遗韵·青年焕新
        </p>

        <blockquote className="mt-5 max-w-[330px] border-y border-[#1E1C1A]/12 py-3.5 font-editorial text-[14px] leading-[1.85] text-[#453E36]">
          “不用底稿，数纱为格——百年前的广元绣娘，早已写下了最早的像素代码。”
        </blockquote>
      </div>

      {/* Bottom primary CTA */}
      <div className="mt-6">
        <button
          type="button"
          onClick={onEnter}
          className="group flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[#B83B2A] px-6 text-[15px] font-semibold tracking-[0.1em] text-[#F5EFE4] shadow-[0_8px_20px_-6px_rgba(184,59,42,0.45)] transition-all duration-150 hover:bg-[#9E3021] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]"
        >
          <span>进入非遗工坊</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
