import { FabricOption, StitchGrid } from '../types/embroidery';
import { countStitches } from './embroidery';
import { drawLinenFabric, renderEmbroideryCanvas } from './stitchRenderer';

export interface PosterConfig {
  grid: StitchGrid;
  fabric: FabricOption;
  quote: string;
  author: string;
  templateLabel?: string;
}

const POSTER_W = 750;
const POSTER_H = 1334;

const CREAM_PAPER: FabricOption = {
  id: 'cream',
  name: '米白土布',
  shortName: '米白布',
  hex: '#F5EFE4',
  bgClass: 'bg-[#F5EFE4]',
  weaveLight: 'rgba(255, 253, 248, 0.50)',
  weaveDark: 'rgba(182, 165, 136, 0.16)',
  gridLine: 'rgba(155, 138, 112, 0.15)',
  axisLine: 'rgba(184, 59, 42, 0.2)',
  isDark: false,
};

function formatDateChinese(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/**
 * Draw a traditional cinnabar red Chinese seal chop stamp (印章) using pure Canvas vectors.
 */
function drawSealStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  chars: [string, string]
): void {
  ctx.save();
  ctx.strokeStyle = '#B83B2A';
  ctx.fillStyle = '#B83B2A';
  ctx.lineWidth = 3;

  // Rounded-corner carved seal border
  const r = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, r);
  ctx.stroke();

  // Inner fine hairline
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, size - 8, size - 8, 3);
  ctx.stroke();

  ctx.font = `700 ${Math.round(size * 0.36)}px "Noto Serif SC", "Songti SC", "STSong", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(chars[0], x + size / 2, y + size * 0.32);
  ctx.fillText(chars[1], x + size / 2, y + size * 0.7);
  ctx.restore();
}

/**
 * Generate a 750x1334 high-resolution vertical commemorative poster PNG DataURL
 * using pure offscreen HTML5 Canvas (zero external image dependencies).
 */
export function generateCommemorativePoster(config: PosterConfig): string {
  const canvas = document.createElement('canvas');
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const serifFont = '"Noto Serif SC", "Songti SC", "STSong", serif';
  const sansFont = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';

  // 1. Full-bleed warm linen paper backdrop
  drawLinenFabric(ctx, 0, 0, POSTER_W, POSTER_H, CREAM_PAPER, 26);

  // Subtle warm vignette around poster edges
  const vignette = ctx.createRadialGradient(
    POSTER_W / 2,
    POSTER_H * 0.44,
    180,
    POSTER_W / 2,
    POSTER_H * 0.5,
    POSTER_H * 0.68
  );
  vignette.addColorStop(0, 'rgba(255, 252, 246, 0.14)');
  vignette.addColorStop(1, 'rgba(130, 108, 76, 0.14)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // 2. Outer double editorial frame with traditional stepped corner brackets
  ctx.save();
  ctx.strokeStyle = 'rgba(30, 28, 26, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, POSTER_W - 68, POSTER_H - 68);

  ctx.strokeStyle = 'rgba(184, 59, 42, 0.32)';
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, POSTER_W - 84, POSTER_H - 84);
  ctx.restore();

  // 3. Top editorial masthead
  ctx.save();
  ctx.fillStyle = '#B83B2A';
  ctx.font = `500 20px ${sansFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('蜀道遗韵 · 青年焕新 · 广元朝天国家级非遗', POSTER_W / 2, 78);

  ctx.fillStyle = '#1E1C1A';
  ctx.font = `700 58px ${serifFont}`;
  ctx.fillText('针脚即代码', POSTER_W / 2, 118);

  ctx.fillStyle = '#5C554C';
  ctx.font = `400 22px ${sansFont}`;
  ctx.fillText('麻 柳 像 素 非 遗 工 坊', POSTER_W / 2, 194);

  // Subtle top hairline divider with central diamond stitch accent
  ctx.strokeStyle = 'rgba(30, 28, 26, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(110, 240);
  ctx.lineTo(POSTER_W / 2 - 22, 240);
  ctx.moveTo(POSTER_W / 2 + 22, 240);
  ctx.lineTo(POSTER_W - 110, 240);
  ctx.stroke();

  ctx.fillStyle = '#B83B2A';
  ctx.beginPath();
  ctx.moveTo(POSTER_W / 2, 232);
  ctx.lineTo(POSTER_W / 2 + 8, 240);
  ctx.lineTo(POSTER_W / 2, 248);
  ctx.lineTo(POSTER_W / 2 - 8, 240);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Center high-resolution cross-stitch artwork mounted inside an archival mat frame
  const matSize = 576;
  const matX = (POSTER_W - matSize) / 2;
  const matY = 278;

  // Soft elevation shadow behind the embroidered patch
  ctx.save();
  ctx.shadowColor = 'rgba(30, 24, 16, 0.16)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FCF9F2';
  ctx.fillRect(matX, matY, matSize, matSize);
  ctx.restore();

  ctx.strokeStyle = 'rgba(30, 28, 26, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(matX, matY, matSize, matSize);

  // Render the user's actual 16x16 cross-stitch canvas onto a high-res sub-canvas
  const artSize = 520;
  const artCanvas = document.createElement('canvas');
  artCanvas.width = artSize;
  artCanvas.height = artSize;
  const artCtx = artCanvas.getContext('2d');
  if (artCtx) {
    renderEmbroideryCanvas(artCtx, artSize, artSize, config.grid, config.fabric, {
      showFabric: true,
      showGrid: true,
      symmetryGuide: null,
      padding: 20,
    });
    ctx.drawImage(artCanvas, matX + 28, matY + 28, artSize, artSize);
  }

  // Fine inner border around the cloth swatch
  ctx.strokeStyle = config.fabric.isDark
    ? 'rgba(245, 239, 228, 0.25)'
    : 'rgba(130, 110, 82, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(matX + 28, matY + 28, artSize, artSize);

  // Small technical archive caption directly under artwork frame
  const stitchTotal = countStitches(config.grid);
  ctx.save();
  ctx.fillStyle = '#6E655A';
  ctx.font = `400 18px ${sansFont}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `16 × 16 数纱点阵  ·  共 ${stitchTotal} 针十字挑花  ·  ${config.fabric.name}`,
    POSTER_W / 2,
    matY + matSize + 24
  );
  ctx.restore();

  // 5. Blessing Quote & Artisan Signature Block
  const quoteY = 936;
  ctx.save();
  ctx.fillStyle = '#1E1C1A';
  ctx.font = `700 40px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`「${config.quote}」`, POSTER_W / 2, quoteY);

  ctx.fillStyle = '#6C645A';
  ctx.font = `400 20px ${serifFont}`;
  ctx.fillText('不用底稿，数纱为格——经纬之间写下数字时代的巴蜀绣韵', POSTER_W / 2, quoteY + 66);
  ctx.restore();

  // Signature + Date + Red Seal Stamp row
  const sigRowY = 1074;
  const authorName = config.author.trim() || '蜀道青年';
  const dateStr = formatDateChinese(new Date());

  ctx.save();
  ctx.strokeStyle = 'rgba(30, 28, 26, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(96, sigRowY - 22);
  ctx.lineTo(POSTER_W - 96, sigRowY - 22);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#7A7166';
  ctx.font = `400 19px ${sansFont}`;
  ctx.fillText('绣匠署名', 102, sigRowY);

  ctx.fillStyle = '#1E1C1A';
  ctx.font = `700 30px ${serifFont}`;
  ctx.fillText(authorName, 102, sigRowY + 28);

  ctx.fillStyle = '#7A7166';
  ctx.font = `400 18px ${sansFont}`;
  ctx.fillText(`落针日期  ${dateStr}`, 102, sigRowY + 72);

  // Carved cinnabar red seal on the right
  drawSealStamp(ctx, POSTER_W - 180, sigRowY + 4, 78, ['麻', '柳']);
  ctx.restore();

  // 6. Bottom Competition Footer Credit
  ctx.save();
  ctx.fillStyle = '#2B4C6F';
  ctx.fillRect(96, 1208, POSTER_W - 192, 2);

  ctx.fillStyle = '#4A433C';
  ctx.font = `500 20px ${sansFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('第一届蜀道非遗 IP 设计大赛 · 广元麻柳刺绣数字焕新', POSTER_W / 2, 1230);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
