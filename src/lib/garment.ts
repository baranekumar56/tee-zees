import { areas, type Design } from "./design";
import { projectedSurface } from "./projection";
import { type Pose } from "./mesh";
import type { FitId, ShirtView, Slot, ZoneId } from "@/lib/types";

export const LAYOUT_W = 900;
export const LAYOUT_H = 1060;

const STAMP = "#B12E26";

export type Plate = { x: number; y: number; w: number; h: number };

type PaintSlot = Pick<Slot, "fit" | "scale" | "rotate" | "ox" | "oy">;

export type PaintInput = {
  design?: Design;
  pose?: Pose;
  atlas?: Uint8ClampedArray | HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  fit: FitId;
  view: ShirtView;
  color: string;
  dark: boolean;
  images: Partial<Record<ZoneId, CanvasImageSource | null>>;
  slots: Record<ZoneId, PaintSlot>;
  guides: boolean;
  activeZone: ZoneId | null;
};

function platesFor(view: ShirtView, fit?: FitId) {
  if (fit === "uv-hoodie")
    return view === "front"
      ? {
          chest: { x: 320, y: 368, w: 260, h: 208 },
          leftShoulder: { x: 629, y: 342, w: 69, h: 76 },
          rightShoulder: { x: 202, y: 342, w: 69, h: 76 },
        }
      : { back: { x: 338, y: 398, w: 224, h: 278 } };
  const plates: Partial<Record<ZoneId, Plate>> =
    view === "front"
      ? {
          chest: { x: 284, y: 236, w: 332, h: 378 },
          rightShoulder: { x: 93, y: 232, w: 92, h: 96 },
          leftShoulder: { x: 715, y: 232, w: 92, h: 96 },
        }
      : { back: { x: 264, y: 200, w: 372, h: 482 } };
  return plates;
}
export function printAtlas(
  images: PaintInput["images"],
  slots: PaintInput["slots"],
  design?: Design,
  fit?: FitId,
) {
  if (!Object.values(images).some(Boolean)) return undefined;
  const layer = document.createElement("canvas");
  layer.width = LAYOUT_W;
  layer.height = LAYOUT_H * 2;
  const ink = layer.getContext("2d", {
    willReadFrequently: fit !== "uv-hoodie" && fit !== "binarycloth-tee",
  })!;
  for (const side of ["front", "back"] as const) {
    const plates = design ? areas(design, side) : platesFor(side, fit);
    for (const [id, plate] of Object.entries(plates) as [ZoneId, Plate][]) {
      const image = images[id];
      if (image) drawPlateImage(ink, plate, image, slots[id]);
    }
    ink.translate(0, LAYOUT_H);
  }
  if (fit === "uv-hoodie" || fit === "binarycloth-tee") return layer;
  return ink.getImageData(0, 0, LAYOUT_W, LAYOUT_H * 2).data;
}
export async function paintGarment(input: PaintInput) {
  const { ctx, view, fit, images, color, pose } = input;
  if (fit === "uv-hoodie" || fit === "binarycloth-tee") {
    const { renderModel } = await import("./glb");
    const plates = platesFor(view, fit);
    const art = input.atlas ?? printAtlas(images, input.slots, undefined, fit);
    await renderModel(
      ctx,
      fit,
      pose ?? { yaw: view === "back" ? Math.PI : 0, pitch: 0, roll: 0, moving: false },
      color,
      art instanceof HTMLCanvasElement ? art : undefined,
    );
    if (input.guides) drawGuides(ctx, plates, input.activeZone);
    return plates;
  }
  if (input.design) {
    const { renderDesign } = await import("./tailor");
    const plates = areas(input.design, view);
    const art = input.atlas ?? printAtlas(images, input.slots, input.design);
    await renderDesign(
      ctx,
      input.design,
      pose ?? { yaw: view === "front" ? 0 : Math.PI, pitch: 0, roll: 0, moving: false },
      color,
      art instanceof Uint8ClampedArray ? art : undefined,
    );
    if (input.guides) drawGuides(ctx, plates, input.activeZone);
    return plates;
  }
  const fitWidth = fit === "classic" ? 0.93 : fit === "drop" ? 1.04 : 1;
  const fitHeight = fit === "drop" ? 0.95 : 1;
  const { shade, texel, w, h } = await projectedSurface(view, pose, fitWidth, fitHeight);
  const plates = platesFor(view);
  const sheet = input.atlas ?? printAtlas(images, input.slots);
  const art = sheet instanceof Uint8ClampedArray ? sheet : undefined;
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const ink = layer.getContext("2d")!;
  const out = ink.createImageData(w, h);
  const base = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < shade.length; i++) {
    const value = shade[i];
    if (!value) continue;
    const j = texel[i],
      alpha = art ? art[j + 3] / 255 : 0;
    for (let channel = 0; channel < 3; channel++) {
      const pigment =
        art && alpha ? base[channel] * (1 - alpha) + art[j + channel] * alpha : base[channel];
      out.data[i * 4 + channel] =
        pigment * value * (1 - 0.00063 * pigment) + Math.max(0, value - 0.64) * 19;
    }
    out.data[i * 4 + 3] = 255;
  }
  ink.putImageData(out, 0, 0);
  const width = pose ? 1 : fitWidth;
  const height = pose ? 1 : fitHeight;
  const dx = 450 * (1 - width),
    dy = 530 * (1 - height);
  ctx.save();
  ctx.translate(dx, dy);
  ctx.scale(width, height);
  ctx.shadowColor = "rgba(38,25,15,.27)";
  ctx.shadowBlur = pose?.moving ? 0 : 24;
  ctx.shadowOffsetY = pose?.moving ? 0 : 18;
  ctx.drawImage(layer, 0, 0, LAYOUT_W, LAYOUT_H);
  ctx.restore();
  for (const plate of Object.values(plates)) {
    plate.x = dx + plate.x * width;
    plate.y = dy + plate.y * height;
    plate.w *= width;
    plate.h *= height;
  }
  if (input.guides) drawGuides(ctx, plates, input.activeZone);
  return plates;
}
function drawPlateImage(
  ctx: CanvasRenderingContext2D,
  plate: Plate,
  image: CanvasImageSource,
  slot: PaintSlot,
) {
  const iw = imageWidth(image);
  const ih = imageHeight(image);
  if (!iw || !ih) return;
  const base =
    slot.fit === "cover"
      ? Math.max(plate.w / iw, plate.h / ih)
      : Math.min(plate.w / iw, plate.h / ih);
  const dw = iw * base * slot.scale;
  const dh = ih * base * slot.scale;
  const cx = plate.x + plate.w / 2 + slot.ox * plate.w * 0.35;
  const cy = plate.y + plate.h / 2 + slot.oy * plate.h * 0.35;

  ctx.save();
  clipRound(ctx, plate);
  ctx.translate(cx, cy);
  ctx.rotate((slot.rotate * Math.PI) / 180);
  ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}
const GUIDE_LABEL: Record<ZoneId, string> = {
  chest: "Chest",
  leftShoulder: "Left shoulder",
  rightShoulder: "Right shoulder",
  back: "Back",
};

function drawGuides(
  ctx: CanvasRenderingContext2D,
  plates: Partial<Record<ZoneId, Plate>>,
  active: ZoneId | null,
) {
  for (const [id, plate] of Object.entries(plates) as [ZoneId, Plate][]) {
    const on = id === active;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 12);
    ctx.strokeStyle = "rgba(255,252,248,0.92)";
    ctx.lineWidth = on ? 4 : 3;
    ctx.setLineDash(on ? [] : [5, 5]);
    ctx.stroke();
    ctx.strokeStyle = STAMP;
    ctx.globalAlpha = on ? 1 : 0.75;
    ctx.lineWidth = on ? 1.75 : 1.25;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.font = "600 13px Outfit, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    const label = GUIDE_LABEL[id];
    const tx = plate.x + plate.w / 2;
    const ty = plate.y - 6;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(243,238,230,0.92)";
    ctx.strokeText(label, tx, ty);
    ctx.fillStyle = STAMP;
    ctx.fillText(label, tx, ty);
    ctx.restore();
  }
}

function clipRound(ctx: CanvasRenderingContext2D, plate: Plate) {
  ctx.beginPath();
  ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 12);
  ctx.clip();
}

function imageWidth(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalWidth || source.width;
  if (source instanceof HTMLVideoElement) return source.videoWidth;
  if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.width;
  if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas)
    return source.width;
  return 0;
}

function imageHeight(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalHeight || source.height;
  if (source instanceof HTMLVideoElement) return source.videoHeight;
  if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.height;
  if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas)
    return source.height;
  return 0;
}
