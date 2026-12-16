import { getColor, type Product } from "@/lib/catalog";
import { formatInr } from "@/lib/format";
import { ZONE_LIST, type Draft, type ZoneId } from "@/lib/types";

/**
 * Studio WhatsApp in E.164 digits, no plus.
 * Leave empty until the real line is set — the order still opens WhatsApp
 * and asks which chat to use. Example: "9198XXXXXXX".
 */
export const STUDIO_WHATSAPP = "";

export type QuoteLine = {
  id: string;
  label: string;
  amount: number | null;
};

export type Quote = {
  lines: QuoteLine[];
  unit: number;
  total: number;
  printCount: number;
};

export function quote(product: Product, draft: Draft): Quote {
  const lines: QuoteLine[] = [{ id: "base", label: product.name, amount: product.basePrice }];
  let printCount = 0;
  for (const zone of ZONE_LIST) {
    const placed = Boolean(draft.slots[zone.id].sourceUrl);
    if (placed) printCount += 1;
    lines.push({
      id: zone.id,
      label: placed ? `${zone.label} print` : zone.label,
      amount: placed ? zone.price : null,
    });
  }
  const unit = lines.reduce((sum, line) => sum + (line.amount ?? 0), 0);
  const qty = clampQty(draft.qty);
  return { lines, unit, total: unit * qty, printCount };
}

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(8, Math.max(1, Math.round(qty)));
}

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeOrderCode(): string {
  let code = "TZ-";
  for (let i = 0; i < 4; i += 1) {
    code += ALPHA[Math.floor(Math.random() * ALPHA.length)];
  }
  return code;
}

export function buildOrderMessage(
  product: Product,
  draft: Draft,
  code: string,
  total: number,
): string {
  const color = getColor(draft.colorId, product.design);
  const prints = ZONE_LIST.map((zone) => {
    const slot = draft.slots[zone.id];
    const name = slot.sourceUrl ? (slot.fileName ?? "custom image") : "no print";
    return `• ${zone.label}: ${name}`;
  });
  const customer = draft.customer;
  const lines = [
    `Tee Zees order ${code}`,
    "",
    `Garment: ${product.name} · ${color.name}`,
    `Size: ${draft.size} · Qty: ${clampQty(draft.qty)}`,
    `Total: ${formatInr(total)}`,
    "",
    "Prints:",
    ...prints,
    "",
    `Name: ${customer.name.trim()}`,
    `Phone: ${customer.phone.trim()}`,
    `City: ${customer.city.trim()}`,
  ];
  if (customer.note.trim()) lines.push(`Note: ${customer.note.trim()}`);
  lines.push(
    "",
    `Please send a UPI request for ${formatInr(total)}. I will share the proof image in this chat. Please wait for my yes before printing.`,
  );
  return lines.join("\n");
}

export function whatsappHref(message: string): string {
  const text = encodeURIComponent(message);
  const phone = STUDIO_WHATSAPP.replace(/\D/g, "");
  if (phone) return `https://wa.me/${phone}?text=${text}`;
  return `https://api.whatsapp.com/send?text=${text}`;
}

export function placedFileName(draft: Draft, id: ZoneId): string {
  const slot = draft.slots[id];
  if (!slot.sourceUrl) return "No print";
  return slot.fileName ?? "Custom image";
}
