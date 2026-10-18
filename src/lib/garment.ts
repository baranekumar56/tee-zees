import type { FitId, PlateFit, ShirtView, Slot, ZoneId } from "@/lib/types";

export const LAYOUT_W = 900;
export const LAYOUT_H = 1060;

const STAMP = "#B12E26";

export type Plate = { x: number; y: number; w: number; h: number };

type Geom = {
  neckL: number;
  neckR: number;
  neckY: number;
  neckDip: number;
  shL: number;
  shR: number;
  shY: number;
  slOutL: number;
  slOutR: number;
  slOutY: number;
  slBotL: number;
  slBotR: number;
  slBotY: number;
  armL: number;
  armR: number;
  armY: number;
  hemL: number;
  hemR: number;
  hemY: number;
  hemDrop: number;
};

type PaintSlot = Pick<Slot, "fit" | "scale" | "rotate" | "ox" | "oy">;

export type PaintInput = {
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

export function paintGarment(input: PaintInput): Partial<Record<ZoneId, Plate>> {
  const { ctx, fit, view, color, dark } = input;
  const geom = geomFor(fit, view);
  const plates = platesFor(geom, view);
  ctx.clearRect(0, 0, LAYOUT_W, LAYOUT_H);
  drawShadow(ctx, geom);
  const shirt = shirtPath(geom);
  ctx.save();
  ctx.clip(shirt);
  ctx.fillStyle = bodyGradient(ctx, geom, color);
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
  drawForm(ctx, geom, color, dark);
  drawNoise(ctx);
  ctx.restore();
  drawSeams(ctx, geom, color);
  drawPrints(ctx, shirt, plates, input);
  ctx.save();
  ctx.clip(shirt);
  drawSheen(ctx, geom);
  ctx.restore();
  drawCollar(ctx, geom, color, view);
  drawCuffs(ctx, geom, color);
  if (view === "back") drawNeckLabel(ctx, geom, color, dark);
  if (input.guides) drawGuides(ctx, plates, input.activeZone);
  return plates;
}

function geomFor(fit: FitId, view: ShirtView): Geom {
  const front = view === "front";
  if (fit === "heavy") {
    return {
      neckL: 368,
      neckR: 532,
      neckY: front ? 158 : 146,
      neckDip: front ? 74 : 32,
      shL: 248,
      shR: 652,
      shY: 198,
      slOutL: 108,
      slOutR: 792,
      slOutY: 330,
      slBotL: 178,
      slBotR: 722,
      slBotY: 456,
      armL: 268,
      armR: 632,
      armY: 414,
      hemL: 252,
      hemR: 648,
      hemY: 948,
      hemDrop: 20,
    };
  }
  if (fit === "drop") {
    return {
      neckL: 384,
      neckR: 516,
      neckY: front ? 172 : 156,
      neckDip: front ? 64 : 28,
      shL: 214,
      shR: 686,
      shY: 236,
      slOutL: 78,
      slOutR: 822,
      slOutY: 372,
      slBotL: 150,
      slBotR: 750,
      slBotY: 528,
      armL: 232,
      armR: 668,
      armY: 478,
      hemL: 206,
      hemR: 694,
      hemY: 996,
      hemDrop: 16,
    };
  }
  return {
    neckL: 378,
    neckR: 522,
    neckY: front ? 148 : 136,
    neckDip: front ? 86 : 34,
    shL: 270,
    shR: 630,
    shY: 176,
    slOutL: 136,
    slOutR: 764,
    slOutY: 292,
    slBotL: 198,
    slBotR: 702,
    slBotY: 408,
    armL: 292,
    armR: 608,
    armY: 376,
    hemL: 280,
    hemR: 620,
    hemY: 908,
    hemDrop: 26,
  };
}

function platesFor(geom: Geom, view: ShirtView): Partial<Record<ZoneId, Plate>> {
  const torso = geom.armR - geom.armL;
  const top = geom.neckY + geom.neckDip + 16;
  const avail = geom.hemY - top - 70;
  if (view === "back") {
    const w = torso * 0.84;
    const h = Math.min(avail * 0.82, w * 1.05);
    return {
      back: {
        x: (geom.armL + geom.armR) / 2 - w / 2,
        y: top + 28,
        w,
        h,
      },
    };
  }
  const chestW = torso * 0.68;
  const chestH = Math.min(avail * 0.52, chestW * 0.92);
  const sw = Math.min(104, (geom.shL - geom.slOutL) * 0.7);
  const sh = sw * 0.78;
  return {
    chest: {
      x: (geom.armL + geom.armR) / 2 - chestW / 2,
      y: top + 8,
      w: chestW,
      h: chestH,
    },
    rightShoulder: {
      x: geom.shL - sw * 0.78,
      y: geom.shY + 6,
      w: sw,
      h: sh,
    },
    leftShoulder: {
      x: geom.shR - sw * 0.22,
      y: geom.shY + 6,
      w: sw,
      h: sh,
    },
  };
}

function shirtPath(geom: Geom): Path2D {
  const p = new Path2D();
  const cx = (geom.neckL + geom.neckR) / 2;
  p.moveTo(geom.neckL, geom.neckY);
  p.quadraticCurveTo((geom.neckL + geom.shL) / 2, geom.shY - 10, geom.shL, geom.shY);
  p.quadraticCurveTo(geom.slOutL + 40, geom.shY + 20, geom.slOutL, geom.slOutY);
  p.quadraticCurveTo(geom.slOutL - 8, (geom.slOutY + geom.slBotY) / 2 + 8, geom.slBotL, geom.slBotY);
  p.quadraticCurveTo((geom.slBotL + geom.armL) / 2, geom.slBotY - 16, geom.armL, geom.armY);
  p.lineTo(geom.hemL, geom.hemY);
  p.quadraticCurveTo(cx, geom.hemY + geom.hemDrop, geom.hemR, geom.hemY);
  p.lineTo(geom.armR, geom.armY);
  p.quadraticCurveTo((geom.slBotR + geom.armR) / 2, geom.slBotY - 16, geom.slBotR, geom.slBotY);
  p.quadraticCurveTo(geom.slOutR + 8, (geom.slOutY + geom.slBotY) / 2 + 8, geom.slOutR, geom.slOutY);
  p.quadraticCurveTo(geom.slOutR - 40, geom.shY + 20, geom.shR, geom.shY);
  p.quadraticCurveTo((geom.neckR + geom.shR) / 2, geom.shY - 10, geom.neckR, geom.neckY);
  p.quadraticCurveTo(cx, geom.neckY + geom.neckDip, geom.neckL, geom.neckY);
  p.closePath();
  return p;
}

function drawShadow(ctx: CanvasRenderingContext2D, geom: Geom) {
  ctx.save();
  ctx.filter = "blur(18px)";
  ctx.fillStyle = "rgba(28, 25, 21, 0.16)";
  ctx.beginPath();
  ctx.ellipse(
    (geom.hemL + geom.hemR) / 2,
    geom.hemY + 34,
    (geom.hemR - geom.hemL) * 0.42,
    16,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();
}

function bodyGradient(ctx: CanvasRenderingContext2D, geom: Geom, color: string): CanvasGradient {
  const gradient = ctx.createLinearGradient(geom.hemL - 20, 0, geom.hemR + 20, 0);
  gradient.addColorStop(0, shade(color, -0.18));
  gradient.addColorStop(0.18, shade(color, -0.05));
  gradient.addColorStop(0.48, shade(color, 0.07));
  gradient.addColorStop(0.8, shade(color, -0.04));
  gradient.addColorStop(1, shade(color, -0.2));
  return gradient;
}

function drawForm(ctx: CanvasRenderingContext2D, geom: Geom, color: string, dark: boolean) {
  const cx = (geom.armL + geom.armR) / 2;
  const chestY = geom.neckY + geom.neckDip + 120;
  const glow = ctx.createRadialGradient(cx - 30, chestY, 20, cx, chestY + 40, 280);
  glow.addColorStop(0, dark ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.38)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);

  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  const lower = ctx.createLinearGradient(0, geom.armY, 0, geom.hemY + 40);
  lower.addColorStop(0, "rgba(255,255,255,1)");
  lower.addColorStop(1, shade(color, -0.22));
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = lower;
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
  ctx.restore();

  const armShade = (x: number) => {
    const radial = ctx.createRadialGradient(x, geom.armY - 10, 8, x, geom.armY, 90);
    radial.addColorStop(0, "rgba(0,0,0,0.22)");
    radial.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = radial;
    ctx.fillRect(x - 100, geom.armY - 80, 200, 180);
  };
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  armShade(geom.armL);
  armShade(geom.armR);
  ctx.restore();
}

let noiseCanvas: HTMLCanvasElement | null = null;

function drawNoise(ctx: CanvasRenderingContext2D) {
  if (!noiseCanvas) {
    noiseCanvas = document.createElement("canvas");
    noiseCanvas.width = 160;
    noiseCanvas.height = 160;
    const nctx = noiseCanvas.getContext("2d");
    if (!nctx) return;
    const pixels = nctx.createImageData(160, 160);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = 90 + Math.random() * 110;
      pixels.data[i] = value;
      pixels.data[i + 1] = value;
      pixels.data[i + 2] = value;
      pixels.data[i + 3] = 55;
    }
    nctx.putImageData(pixels, 0, 0);
  }
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = 0.22;
  const pattern = ctx.createPattern(noiseCanvas, "repeat");
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
  }
  ctx.restore();
}

function drawSeams(ctx: CanvasRenderingContext2D, geom: Geom, color: string) {
  ctx.save();
  ctx.strokeStyle = shade(color, -0.28);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 4]);
  ctx.beginPath();
  ctx.moveTo(geom.neckL + 8, geom.neckY + 6);
  ctx.lineTo(geom.shL + 8, geom.shY + 4);
  ctx.moveTo(geom.neckR - 8, geom.neckY + 6);
  ctx.lineTo(geom.shR - 8, geom.shY + 4);
  ctx.moveTo(geom.armL, geom.armY + 8);
  ctx.lineTo(geom.hemL + 6, geom.hemY - 8);
  ctx.moveTo(geom.armR, geom.armY + 8);
  ctx.lineTo(geom.hemR - 6, geom.hemY - 8);
  ctx.stroke();
  ctx.restore();
}

function drawPrints(
  ctx: CanvasRenderingContext2D,
  shirt: Path2D,
  plates: Partial<Record<ZoneId, Plate>>,
  input: PaintInput,
) {
  const order: ZoneId[] =
    input.view === "front" ? ["rightShoulder", "leftShoulder", "chest"] : ["back"];
  for (const id of order) {
    const plate = plates[id];
    const image = input.images[id];
    if (!plate || !image) continue;
    drawPlateImage(ctx, shirt, plate, image, input.slots[id], input.dark);
  }
}

function drawPlateImage(
  ctx: CanvasRenderingContext2D,
  shirt: Path2D,
  plate: Plate,
  image: CanvasImageSource,
  slot: PaintSlot,
  dark: boolean,
) {
  const iw = imageWidth(image);
  const ih = imageHeight(image);
  if (!iw || !ih) return;
  const base =
    slot.fit === "cover" ? Math.max(plate.w / iw, plate.h / ih) : Math.min(plate.w / iw, plate.h / ih);
  const dw = iw * base * slot.scale;
  const dh = ih * base * slot.scale;
  const cx = plate.x + plate.w / 2 + slot.ox * plate.w * 0.35;
  const cy = plate.y + plate.h / 2 + slot.oy * plate.h * 0.35;

  ctx.save();
  ctx.clip(shirt);
  clipRound(ctx, plate);
  ctx.translate(cx, cy);
  ctx.rotate((slot.rotate * Math.PI) / 180);
  ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  ctx.save();
  ctx.clip(shirt);
  clipRound(ctx, plate);
  ctx.globalCompositeOperation = dark ? "soft-light" : "multiply";
  ctx.globalAlpha = dark ? 0.38 : 0.22;
  const bed = ctx.createLinearGradient(plate.x, plate.y, plate.x, plate.y + plate.h);
  bed.addColorStop(0, dark ? "rgba(255,255,255,0.65)" : "rgba(90,70,60,0.45)");
  bed.addColorStop(0.5, "rgba(255,255,255,0.15)");
  bed.addColorStop(1, "rgba(40,30,24,0.55)");
  ctx.fillStyle = bed;
  ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
  ctx.restore();
}

function drawSheen(ctx: CanvasRenderingContext2D, geom: Geom) {
  const cx = (geom.armL + geom.armR) / 2;
  const gradient = ctx.createRadialGradient(cx - 40, geom.neckY + 80, 10, cx, geom.neckY + 160, 340);
  gradient.addColorStop(0, "rgba(255,255,255,0.28)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
}

function drawCollar(ctx: CanvasRenderingContext2D, geom: Geom, color: string, view: ShirtView) {
  const cx = (geom.neckL + geom.neckR) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(geom.neckL, geom.neckY);
  ctx.quadraticCurveTo(cx, geom.neckY + geom.neckDip, geom.neckR, geom.neckY);
  ctx.strokeStyle = shade(color, -0.16);
  ctx.lineWidth = view === "front" ? 20 : 16;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = shade(color, 0.16);
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.7;
  ctx.stroke();
  ctx.restore();
}

function drawCuffs(ctx: CanvasRenderingContext2D, geom: Geom, color: string) {
  ctx.save();
  ctx.strokeStyle = shade(color, -0.2);
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(geom.slOutL, geom.slOutY);
  ctx.quadraticCurveTo(geom.slOutL - 4, (geom.slOutY + geom.slBotY) / 2, geom.slBotL, geom.slBotY);
  ctx.moveTo(geom.slOutR, geom.slOutY);
  ctx.quadraticCurveTo(geom.slOutR + 4, (geom.slOutY + geom.slBotY) / 2, geom.slBotR, geom.slBotY);
  const cx = (geom.hemL + geom.hemR) / 2;
  ctx.moveTo(geom.hemL, geom.hemY);
  ctx.quadraticCurveTo(cx, geom.hemY + geom.hemDrop, geom.hemR, geom.hemY);
  ctx.stroke();
  ctx.restore();
}

function drawNeckLabel(ctx: CanvasRenderingContext2D, geom: Geom, color: string, dark: boolean) {
  const w = 30;
  const h = 18;
  const x = (geom.neckL + geom.neckR) / 2 - w / 2;
  const y = geom.neckY + geom.neckDip + 10;
  ctx.save();
  ctx.fillStyle = dark ? shade(color, 0.22) : shade(color, -0.08);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = shade(color, dark ? 0.4 : -0.25);
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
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
  if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.width;
  return 0;
}

function imageHeight(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalHeight || source.height;
  if (source instanceof HTMLVideoElement) return source.videoHeight;
  if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.height;
  if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.height;
  return 0;
}

export function shade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const t = Math.min(1, Math.abs(amount));
  const mix = (channel: number) => Math.round(channel + (target - channel) * t);
  return rgbToHex(mix(r), mix(g), mix(b));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export function drawFitted(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  plate: Plate,
  fit: PlateFit,
) {
  const iw = imageWidth(image);
  const ih = imageHeight(image);
  const scale = fit === "cover" ? Math.max(plate.w / iw, plate.h / ih) : Math.min(plate.w / iw, plate.h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(image, plate.x + (plate.w - dw) / 2, plate.y + (plate.h - dh) / 2, dw, dh);
}
