import type { ShirtView, ZoneId } from "./types";
import type { Plate } from "./garment";

export const styles = [
  "Striped polo",
  "Crew tee",
  "Kurti",
  "Anarkali",
  "Nehru jacket",
  "Lehenga",
  "Patiala",
  "Churidar",
  "Palazzo",
  "Dupatta",
  "Saree",
  "Kurta set",
  "Lehenga set",
] as const;
export const patterns = [
  "Solid",
  "Stripes",
  "Vertical",
  "Checks",
  "Plaid",
  "Dots",
  "Gradient",
  "Diamonds",
  "Block print",
  "Custom",
] as const;
export const brushes = [
  "Grab",
  "Inflate",
  "Deflate",
  "Smooth",
  "Pinch",
  "Flatten",
  "Restore",
  "Extend",
] as const;
export const tools = [
  "Rotate",
  "Pen",
  "Panel",
  "Cut",
  "Stitch",
  "Border",
  "Brush",
  "Print area",
] as const;
export type Tool = (typeof tools)[number];
export type Point = [number, number];
export type Layer = {
  name: string;
  kind: Tool | "Logo";
  side: ShirtView;
  points: Point[];
  hidden?: boolean;
  locked?: boolean;
  color: string;
  size: number;
  strength: number;
  brush: (typeof brushes)[number];
  mirror: boolean;
  image?: string;
  lift?: number;
  zone?: ZoneId;
};
export function preset(style: (typeof styles)[number]) {
  const polo = style === "Striped polo",
    kurta = ["Kurti", "Anarkali", "Kurta set", "Nehru jacket"].includes(style);
  return {
    style,
    name: style,
    price: 899,
    base: polo ? "#faf6ed" : "#a33936",
    accent: polo ? "#7994c0" : "#f4be64",
    trim: polo ? "#f9f3df" : "#dfa950",
    pattern: (polo ? "Stripes" : kurta ? "Block print" : "Solid") as (typeof patterns)[number],
    period: polo ? 160 : 64,
    ratio: 50,
    offset: 0,
    angle: 0,
    fabric: "Cotton",
    tile: "",
    width: polo ? 1.12 : 1,
    length: kurta ? 1.55 : 1,
    flare: style === "Anarkali" ? 1.1 : style === "Lehenga" ? 0.8 : kurta ? 0.22 : 0,
    sleeve: polo ? 1.55 : kurta ? 1.95 : 1,
    drop: polo ? 40 : 0,
    collar: polo ? "Polo" : style === "Nehru jacket" ? "Mandarin" : "Crew",
    collarSize: 1,
    buttons: polo ? 2 : kurta ? 5 : 0,
    pocket: false,
    hem: kurta || style === "Saree" || style.includes("Lehenga") ? 35 : 0,
    pleats: 16,
    drape: 25,
    gravity: 1,
    layers: [] as Layer[],
    scarf: style.endsWith("set"),
    slit: style === "Kurti" ? 100 : 0,
  };
}
export type Design = Omit<ReturnType<typeof preset>, "name"> & { name: string };
export const isTop = (d: Design) =>
  !["Lehenga", "Patiala", "Churidar", "Palazzo", "Dupatta"].includes(d.style);
export function areas(d: Design, side: ShirtView) {
  const top = isTop(d),
    set = d.style.endsWith("set") || d.style === "Saree";
  const y = set ? 220 : top ? 310 : 345;
  const result: Partial<Record<ZoneId, Plate>> =
    side === "front"
      ? {
          chest: { x: 315, y, w: 270, h: set ? 210 : 293 },
          ...(top
            ? {
                leftShoulder: { x: set ? 580 : 686, y: set ? 175 : 245, w: 80, h: 85 },
                rightShoulder: { x: set ? 240 : 134, y: set ? 175 : 245, w: 80, h: 85 },
              }
            : {}),
        }
      : { back: { x: 300, y: y - 30, w: 300, h: set ? 260 : 360 } };
  for (const l of d.layers)
    if (l.kind === "Print area" && !l.hidden && l.side === side && l.zone) {
      const [[x, y], [a, b]] = l.points;
      result[l.zone] = {
        x: Math.min(x, a),
        y: Math.min(y, b),
        w: Math.abs(a - x),
        h: Math.abs(b - y),
      };
    }
  return result;
}
export function savedDesigns(): Record<string, Design> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem("tz.catalog") || "{}");
  } catch {
    return {};
  }
}
