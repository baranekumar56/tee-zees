import type { FitId } from "@/lib/types";

export type ShirtColor = {
  id: string;
  name: string;
  hex: string;
  dark: boolean;
};

export type Product = {
  id: string;
  name: string;
  fit: FitId;
  gsm: number;
  fabric: string;
  basePrice: number;
  defaultColorId: string;
  summary: string;
};

export const COLORS: ShirtColor[] = [
  { id: "white", name: "Optical white", hex: "#F3EFE6", dark: false },
  { id: "black", name: "Ink black", hex: "#1A1B1E", dark: true },
  { id: "navy", name: "Washed navy", hex: "#2A3548", dark: true },
  { id: "clay", name: "Kiln clay", hex: "#C45B45", dark: false },
  { id: "sage", name: "Studio sage", hex: "#6E8B74", dark: false },
];

export const PRODUCTS: Product[] = [
  {
    id: "everyday-crew",
    name: "Everyday Crew",
    fit: "classic",
    gsm: 180,
    fabric: "Combed cotton",
    basePrice: 599,
    defaultColorId: "white",
    summary: "Regular body, set-in sleeve. The blank you actually wear every week.",
  },
  {
    id: "heavy-street",
    name: "Heavy Street",
    fit: "heavy",
    gsm: 240,
    fabric: "Heavy cotton",
    basePrice: 849,
    defaultColorId: "black",
    summary: "Boxy and dense. A chest print sits on it without the shirt going limp.",
  },
  {
    id: "drop-studio",
    name: "Drop Studio",
    fit: "drop",
    gsm: 220,
    fabric: "Cotton jersey",
    basePrice: 799,
    defaultColorId: "navy",
    summary: "Oversized, shoulder dropped. The blank for a full back poster.",
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getColor(id: string): ShirtColor {
  return COLORS.find((color) => color.id === id) ?? COLORS[0];
}
