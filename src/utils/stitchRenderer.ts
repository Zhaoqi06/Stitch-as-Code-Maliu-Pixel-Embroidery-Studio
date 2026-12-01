import {
  FabricOption,
  getThreadColorByHex,
  GRID_SIZE,
  StitchGrid,
  SymmetryMode,
} from '../types/embroidery';

export interface RenderEmbroideryOptions {
  /** Whether to draw the 16x16 grid & woven linen warp/weft background */
  showFabric?: boolean;
  /** Whether to draw counting grid lines */
  showGrid?: boolean;
  /** Symmetry guide axes to draw faintly on top of the linen */
  symmetryGuide?: SymmetryMode | null;
  /** Optional subtle pixel-code lattice glow intensity (0..1), used at end of Act 1 intro */
  codeGlow?: number;
  /** Inner padding in canvas pixels around the 16x16 grid */
  padding?: number;
  /** Optional hover preview cells */
  hoverCells?: Array<{ row: number; col: number }>;
  /** Hover color (null when erasing) */
  hoverColor?: string | null;
}

/**
 * Draw authentic woven linen fabric texture (warp & weft threads + micro-slub weave)
 * inside the given rectangular area.
 */
export function drawLinenFabric(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  fabric: FabricOption,
  cellSize: number
): void {
  ctx.save();
  ctx.fillStyle = fabric.hex;
  ctx.fillRect(x, y, width, height);

  // Fine woven warp & weft sub-threads (3 threads per embroidery cell)
  const step = Math.max(3, cellSize / 3);

  ctx.lineWidth = Math.max(0.8, step * 0.22);
  // Horizontal weft threads
  for (let py = y + step * 0.5; py < y + height; py += step) {
    ctx.strokeStyle = Math.floor(py / step) % 2 === 0 ? fabric.weaveLight : fabric.weaveDark;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + width, py);
    ctx.stroke();
  }

  // Vertical warp threads
  for (let px = x + step * 0.5; px < x + width; px += step) {
    ctx.strokeStyle = Math.floor(px / step) % 2 === 0 ? fabric.weaveDark : fabric.weaveLight;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + height);
    ctx.stroke();
  }

  // Tiny pin-hole weave intersections at grid corners (authentic counted-thread Aida/linen cloth)
  const holeRadius = Math.max(0.55, cellSize * 0.032);
  ctx.fillStyle = fabric.isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(110, 92, 68, 0.19)';
  for (let r = 0; r <= GRID_SIZE; r++) {
    const cy = y + r * cellSize;
    for (let c = 0; c <= GRID_SIZE; c++) {
      const cx = x + c * cellSize;
      ctx.beginPath();
      ctx.arc(cx, cy, holeRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draw a single 3D volumetric cotton cross-stitch (`\` under-thread + `/` over-thread)
 * inside the cell at (cx, cy, cellSize).
 */
export function drawCrossStitchCell(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  cellSize: number,
  hexColor: string,
  scale = 1
): void {
  const thread = getThreadColorByHex(hexColor);
  const inset = cellSize * 0.145;
  const centerX = cellX + cellSize / 2;
  const centerY = cellY + cellSize / 2;

  const halfSpan = (cellSize / 2 - inset) * scale;
  if (halfSpan <= 0.5) return;

  const x0 = centerX - halfSpan;
  const y0 = centerY - halfSpan;
  const x1 = centerX + halfSpan;
  const y1 = centerY + halfSpan;

  const baseWidth = Math.max(2.2, cellSize * 0.255 * scale);
  const shadowOffset = Math.max(0.9, cellSize * 0.048);

  const drawSingleThread = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    isTopStrand: boolean
  ) => {
    // 1. Soft fabric drop shadow beneath the strand
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isTopStrand ? 'rgba(14, 11, 8, 0.30)' : 'rgba(14, 11, 8, 0.22)';
    ctx.lineWidth = baseWidth * 1.04;
    ctx.beginPath();
    ctx.moveTo(ax + shadowOffset * 0.7, ay + shadowOffset);
    ctx.lineTo(bx + shadowOffset * 0.7, by + shadowOffset);
    ctx.stroke();

    // 2. Darkened edge contour for plump cotton volume
    ctx.strokeStyle = thread.shadow;
    ctx.lineWidth = baseWidth;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // 3. Main rich cotton thread body with subtle center-to-end gradient (simulating arched stitch over fabric)
    const grad = ctx.createLinearGradient(ax, ay, bx, by);
    grad.addColorStop(0, thread.shadow);
    grad.addColorStop(0.22, thread.hex);
    grad.addColorStop(0.5, isTopStrand ? thread.highlight : thread.hex);
    grad.addColorStop(0.78, thread.hex);
    grad.addColorStop(1, thread.shadow);

    ctx.strokeStyle = grad;
    ctx.lineWidth = baseWidth * 0.84;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // 4. Fine twisted-cotton sheen highlight ridge slightly offset toward upper-left light
    ctx.strokeStyle = thread.highlight;
    ctx.globalAlpha = isTopStrand ? 0.52 : 0.28;
    ctx.lineWidth = Math.max(0.85, baseWidth * 0.24);
    const hlShift = baseWidth * 0.14;
    ctx.beginPath();
    ctx.moveTo(ax + (bx - ax) * 0.16 - hlShift * 0.4, ay + (by - ay) * 0.16 - hlShift);
    ctx.lineTo(ax + (bx - ax) * 0.84 - hlShift * 0.4, ay + (by - ay) * 0.84 - hlShift);
    ctx.stroke();

    // 5. Subtle twisted-ply micro notches along the cotton strand
    ctx.strokeStyle = thread.shadow;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = Math.max(0.6, cellSize * 0.025);
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * (baseWidth * 0.28);
    const ny = (dx / len) * (baseWidth * 0.28);
    for (const t of [0.33, 0.5, 0.67]) {
      const mx = ax + dx * t;
      const my = ay + dy * t;
      ctx.beginPath();
      ctx.moveTo(mx - nx, my - ny);
      ctx.lineTo(mx + nx, my + ny);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Under-stitch: top-left to bottom-right (`\`)
  drawSingleThread(x0, y0, x1, y1, false);
  // Over-stitch: bottom-left to top-right (`/`)
  drawSingleThread(x0, y1, x1, y0, true);
}

/**
 * Render an entire 16x16 Maliu cross-stitch artwork onto any HTML5 Canvas context.
 */
export function renderEmbroideryCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grid: StitchGrid,
  fabric: FabricOption,
  options: RenderEmbroideryOptions = {}
): void {
  const {
    showFabric = true,
    showGrid = true,
    symmetryGuide = null,
    codeGlow = 0,
    padding = 0,
    hoverCells = [],
    hoverColor = null,
  } = options;

  const innerSize = Math.min(width, height) - padding * 2;
  const originX = (width - innerSize) / 2;
  const originY = (height - innerSize) / 2;
  const cellSize = innerSize / GRID_SIZE;

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  if (showFabric) {
    drawLinenFabric(ctx, 0, 0, width, height, fabric, cellSize);
  }

  // Counted-thread grid lines
  if (showGrid) {
    ctx.save();
    ctx.strokeStyle = fabric.gridLine;
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      const posX = Math.round(originX + i * cellSize) + 0.5;
      const posY = Math.round(originY + i * cellSize) + 0.5;

      ctx.beginPath();
      ctx.moveTo(posX, originY);
      ctx.lineTo(posX, originY + innerSize);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(originX, posY);
      ctx.lineTo(originX + innerSize, posY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Symmetry guide axes (dashed traditional counting guides)
  if (symmetryGuide && symmetryGuide !== 'free') {
    ctx.save();
    ctx.strokeStyle = fabric.axisLine;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);

    const midX = originX + innerSize / 2;
    const midY = originY + innerSize / 2;

    // Horizontal & Vertical mirror lines
    ctx.beginPath();
    ctx.moveTo(midX, originY);
    ctx.lineTo(midX, originY + innerSize);
    ctx.moveTo(originX, midY);
    ctx.lineTo(originX + innerSize, midY);
    ctx.stroke();

    if (symmetryGuide === 'eight-way') {
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + innerSize, originY + innerSize);
      ctx.moveTo(originX + innerSize, originY);
      ctx.lineTo(originX, originY + innerSize);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hover preview highlights
  if (hoverCells.length > 0) {
    ctx.save();
    for (const pt of hoverCells) {
      const cx = originX + pt.col * cellSize;
      const cy = originY + pt.row * cellSize;
      ctx.fillStyle = hoverColor
        ? `${hoverColor}2B`
        : fabric.isDark
          ? 'rgba(245, 239, 228, 0.16)'
          : 'rgba(184, 59, 42, 0.14)';
      ctx.fillRect(cx + 1, cy + 1, cellSize - 2, cellSize - 2);
    }
    ctx.restore();
  }

  // Render all 3D cross-stitch cells
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const hex = grid[r]?.[c];
      if (!hex) continue;
      drawCrossStitchCell(ctx, originX + c * cellSize, originY + r * cellSize, cellSize, hex, 1);
    }
  }

  // Optional pixel-coordinate lattice shimmer (for Act 1 "Stitch as Code" reveal)
  if (codeGlow > 0.01) {
    ctx.save();
    const alpha = Math.min(1, codeGlow);
    // Subtle luminous coordinate dots at stitched cell centers
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!grid[r]?.[c]) continue;
        const cx = originX + (c + 0.5) * cellSize;
        const cy = originY + (r + 0.5) * cellSize;
        ctx.fillStyle = `rgba(245, 239, 228, ${0.42 * alpha})`;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1.2, cellSize * 0.065), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp corner coordinate brackets framing the 16x16 pixel matrix
    ctx.strokeStyle = `rgba(184, 59, 42, ${0.55 * alpha})`;
    ctx.lineWidth = 1.5;
    const bLen = Math.max(10, cellSize * 0.75);
    const pad = 4;
    const corners: Array<[number, number, number, number]> = [
      [originX + pad, originY + pad, 1, 1],
      [originX + innerSize - pad, originY + pad, -1, 1],
      [originX + pad, originY + innerSize - pad, 1, -1],
      [originX + innerSize - pad, originY + innerSize - pad, -1, -1],
    ];
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x, y + sy * bLen);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * bLen, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Generate a clean high-resolution DataURL of the current embroidery piece
 * (used in Act 4 live merch previews — transparent or fabric-backed).
 */
export function renderEmbroideryToDataUrl(
  grid: StitchGrid,
  fabric: FabricOption,
  size = 512,
  showFabric = false
): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  renderEmbroideryCanvas(ctx, size, size, grid, fabric, {
    showFabric,
    showGrid: false,
    symmetryGuide: null,
    padding: showFabric ? Math.round(size * 0.05) : Math.round(size * 0.03),
  });

  return canvas.toDataURL('image/png');
}
