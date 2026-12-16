import { getColor, type Product } from "@/lib/catalog";
import { formatInr } from "@/lib/format";
import { LAYOUT_H, LAYOUT_W, paintGarment } from "@/lib/garment";
import { loadDisplayImage } from "@/lib/imaging";
import type { Draft, ZoneId } from "@/lib/types";
import { ZONE_LIST } from "@/lib/types";

export async function renderProofSheet(
  product: Product,
  draft: Draft,
  code: string,
  total: number,
): Promise<HTMLCanvasElement> {
  await document.fonts.load("600 28px Fraunces").catch(() => []);
  const images = {} as Partial<Record<ZoneId, CanvasImageSource | null>>;
  await Promise.all(
    ZONE_LIST.map(async (zone) => {
      const slot = draft.slots[zone.id];
      images[zone.id] = slot.sourceUrl
        ? await loadDisplayImage(slot.sourceUrl, slot.knockout)
        : null;
    }),
  );
  const color = getColor(draft.colorId, product.design);
  const sheet = document.createElement("canvas");
  sheet.width = 1800;
  sheet.height = 1120;
  const ctx = sheet.getContext("2d");
  if (!ctx) return sheet;
  ctx.fillStyle = "#F3EEE6";
  ctx.fillRect(0, 0, sheet.width, sheet.height);

  const front = await renderView(product, draft, color.hex, color.dark, "front", images);
  const back = await renderView(product, draft, color.hex, color.dark, "back", images);
  const scale = 860 / LAYOUT_H;
  const dw = LAYOUT_W * scale;
  const dh = LAYOUT_H * scale;
  ctx.drawImage(front, 70, 70, dw, dh);
  ctx.drawImage(back, sheet.width - dw - 70, 70, dw, dh);

  ctx.fillStyle = "#1C1915";
  ctx.font = "600 28px Fraunces, Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Tee Zees", 70, 1040);
  ctx.font = "500 22px Outfit, sans-serif";
  ctx.fillText(
    `${code}  ·  ${product.name}  ·  ${color.name}  ·  ${draft.size}  ·  ${formatInr(total)}`,
    280,
    1036,
  );
  ctx.font = "600 16px Outfit, sans-serif";
  ctx.fillStyle = "#564F47";
  ctx.textAlign = "center";
  ctx.fillText("FRONT", 70 + dw / 2, 56);
  ctx.fillText("BACK", sheet.width - 70 - dw / 2, 56);
  ctx.font = "16px Outfit, sans-serif";
  ctx.fillText(
    "Adapted from Tshirt by Tabbuso · sketchfab.com/3d-models/5a21282b2e454d1696547148f617d3d0 · creativecommons.org/licenses/by/4.0/",
    900,
    1090,
  );
  return sheet;
}

async function renderView(
  product: Product,
  draft: Draft,
  color: string,
  dark: boolean,
  view: "front" | "back",
  images: Partial<Record<ZoneId, CanvasImageSource | null>>,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = LAYOUT_W;
  canvas.height = LAYOUT_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = "#E6DED0";
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
  await paintGarment({
    ctx,
    fit: product.fit,
    design: product.design,
    view,
    color,
    dark,
    images,
    slots: draft.slots,
    guides: false,
    activeZone: null,
  });
  return canvas;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = filename;
  link.click();
}
