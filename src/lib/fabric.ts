import type { Design, Layer, Point } from "./design";
import { loadDisplayImage } from "./imaging";
import type { ShirtView } from "./types";

function motif(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.6, r * 0.16, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
export function path(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
}
async function decoration(ctx: CanvasRenderingContext2D, l: Layer) {
  const points = l.points;
  ctx.save();
  ctx.fillStyle = ctx.strokeStyle = l.color;
  ctx.lineWidth = l.size;
  ctx.lineJoin = ctx.lineCap = "round";
  path(ctx, points);
  if (l.kind === "Logo" && l.image) {
    const [[x, y], [a, b]] = points;
    ctx.drawImage(await loadDisplayImage(l.image, false), x, y, a - x, b - y);
  } else if (l.kind === "Panel") {
    ctx.closePath();
    ctx.fill();
  } else if (l.kind === "Stitch") {
    ctx.setLineDash([l.size * 2, l.size * 1.5]);
    ctx.stroke();
  } else if (l.kind === "Border") {
    ctx.stroke();
    ctx.fillStyle = "#fff1bc";
    let distance = 0;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [a, b] = points[i],
        len = Math.hypot(a - x, b - y);
      while (distance < len) {
        motif(ctx, x + ((a - x) * distance) / len, y + ((b - y) * distance) / len, l.size * 0.43);
        distance += l.size * 1.12;
      }
      distance -= len;
    }
  }
  ctx.restore();
}
export async function fabric(d: Design, side: ShirtView, base: string, art?: Uint8ClampedArray) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1060;
  const c = canvas.getContext("2d")!;
  c.fillStyle = base;
  c.fillRect(0, 0, 900, 1060);
  c.save();
  c.translate(450, 530);
  c.rotate(((side === "front" ? 1 : -1) * d.angle * Math.PI) / 180);
  c.translate(0, d.offset);
  const p = d.period,
    w = (d.ratio * p) / 100;
  c.fillStyle = d.accent;
  if (d.pattern === "Gradient") {
    const g = c.createLinearGradient(0, -490, 0, 490);
    g.addColorStop(0, base);
    g.addColorStop(1, d.accent);
    c.fillStyle = g;
    c.fillRect(-900, -1000, 1800, 2000);
  } else if (d.pattern !== "Solid") {
    const tile = d.pattern === "Custom" && d.tile ? await loadDisplayImage(d.tile, false) : null;
    for (let i = -Math.ceil(1000 / p); i <= Math.ceil(1000 / p); i++) {
      const x = i * p;
      if (["Stripes", "Checks", "Plaid"].includes(d.pattern)) {
        c.globalAlpha = d.pattern === "Stripes" ? 1 : 0.6;
        c.fillRect(-900, x, 1800, w);
      }
      if (["Vertical", "Checks", "Plaid"].includes(d.pattern)) c.fillRect(x, -1000, w, 2000);
      if (d.pattern === "Plaid") {
        c.fillStyle = d.trim;
        c.fillRect(x + w + 3, -1000, 2, 2000);
        c.fillRect(-900, x + w + 3, 1800, 2);
        c.fillStyle = d.accent;
      }
      if (["Dots", "Diamonds", "Block print", "Custom"].includes(d.pattern))
        for (let j = -Math.ceil(1000 / p); j <= Math.ceil(1000 / p); j++) {
          const y = j * p;
          if (tile) c.drawImage(tile, x, y, p, p);
          else if (d.pattern === "Block print") motif(c, x, y, w * 0.54);
          else if (d.pattern === "Diamonds") {
            path(c, [
              [x - w / 2, y],
              [x, y - w / 2],
              [x + w / 2, y],
              [x, y + w / 2],
            ]);
            c.fill();
          } else if (d.pattern === "Dots") {
            c.beginPath();
            c.arc(x, y, w / 2, 0, Math.PI * 2);
            c.fill();
          }
        }
    }
  }
  c.restore();
  for (const layer of d.layers)
    if (!layer.hidden && layer.side === side) await decoration(c, layer);
  if (art) {
    const sheet = document.createElement("canvas");
    sheet.width = 900;
    sheet.height = 1060;
    const start = side === "front" ? 0 : 900 * 1060 * 4;
    sheet
      .getContext("2d")!
      .putImageData(
        new ImageData(
          new Uint8ClampedArray(art.subarray(start, start + 900 * 1060 * 4)),
          900,
          1060,
        ),
        0,
        0,
      );
    c.drawImage(sheet, 0, 0);
  }
  c.globalCompositeOperation = "destination-out";
  for (const layer of d.layers)
    if (layer.side === side && !layer.hidden && layer.kind === "Cut") {
      path(c, layer.points);
      c.fill();
    }
  return canvas;
}
