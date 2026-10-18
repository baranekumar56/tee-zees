const cache = new Map<string, Promise<CanvasImageSource>>();

export async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not read that image.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  if (await canvasHasTransparency(canvas)) return canvas.toDataURL("image/png");
  return canvas.toDataURL("image/jpeg", 0.88);
}

async function canvasHasTransparency(canvas: HTMLCanvasElement): Promise<boolean> {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.length; i += 64) {
    if (data[i] < 250) return true;
  }
  return false;
}

export function loadDisplayImage(sourceUrl: string, knockout: boolean): Promise<CanvasImageSource> {
  const key = `${knockout ? "k" : "r"}:${sourceUrl.length}:${sourceUrl.slice(0, 48)}:${sourceUrl.slice(-24)}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const pending = decodeImage(sourceUrl)
    .then((image) => (knockout ? whiteKnockout(image) : image))
    .catch((error: unknown) => {
      cache.delete(key);
      throw error;
    });
  cache.set(key, pending);
  return pending;
}

export function decodeImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not read that image."));
    image.src = src;
  });
}

export async function bundledSample(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Sample failed to load.");
  const blob = await response.blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sample failed to load.");
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  cornerKnockout(ctx, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

function cornerKnockout(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;
  const points = [
    [2, 2],
    [width - 3, 2],
    [2, height - 3],
    [width - 3, height - 3],
  ];
  let r = 0;
  let g = 0;
  let b = 0;
  for (const [x, y] of points) {
    const index = (y * width + x) * 4;
    r += data[index];
    g += data[index + 1];
    b += data[index + 2];
  }
  r /= points.length;
  g /= points.length;
  b /= points.length;
  for (let i = 0; i < data.length; i += 4) {
    const dist = Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b);
    if (dist < 34) data[i + 3] = 0;
    else if (dist < 68) data[i + 3] = Math.min(data[i + 3], Math.round(((dist - 34) / 34) * 255));
  }
  ctx.putImageData(image, 0, 0);
}

function whiteKnockout(image: CanvasImageSource): HTMLCanvasElement {
  const width = sourceWidth(image);
  const height = sourceHeight(image);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  const { data } = pixels;
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max - min;
    const lum = data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
    if (lum > 244 && sat < 14) data[i + 3] = 0;
    else if (lum > 226 && sat < 26) {
      const fade = (244 - lum) / 18;
      data[i + 3] = Math.min(data[i + 3], Math.round(Math.max(0, fade) * 255));
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function sourceWidth(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalWidth || source.width;
  if (source instanceof HTMLVideoElement) return source.videoWidth;
  if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.width;
  if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.width;
  return 0;
}

function sourceHeight(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalHeight || source.height;
  if (source instanceof HTMLVideoElement) return source.videoHeight;
  if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.height;
  if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.height;
  return 0;
}

export async function makeSunPrint(): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#B12E26";
  for (let i = 0; i < 20; i += 1) {
    ctx.save();
    ctx.translate(400, 400);
    ctx.rotate((i * Math.PI) / 10);
    ctx.beginPath();
    ctx.moveTo(-20, -128);
    ctx.lineTo(0, -348);
    ctx.lineTo(20, -128);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(400, 400, 112, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(400, 400, 46, 0, Math.PI * 2);
  ctx.fill();
  return canvas.toDataURL("image/png");
}

export async function makeMarkPrint(): Promise<string> {
  await document.fonts.load("600 280px Fraunces");
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.strokeStyle = "#1C1915";
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(320, 320, 268, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(320, 320, 228, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#1C1915";
  ctx.font = "600 300px Fraunces, Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Z", 320, 338);
  return canvas.toDataURL("image/png");
}
