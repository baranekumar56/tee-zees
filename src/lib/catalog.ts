import { preset, savedDesigns, type Design } from "./design";
import type { FitId } from "@/lib/types";

export type ShirtColor = {
  id: string;
  name: string;
  hex: string;
  dark: boolean;
};

export type Product = {
  design?: Design;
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

export function madeProduct(id: string, design: Design): Product {
  return {
    id,
    design,
    name: design.name,
    fit: "heavy",
    gsm: 200,
    fabric: design.fabric,
    basePrice: design.price,
    defaultColorId: "original",
    summary: design.style + " · " + design.pattern + " · Custom print",
  };
}
// Designs checked into the catalog ship with the storefront on the next build.
const designs = import.meta.glob<Design>("../catalog/*.json", { eager: true, import: "default" });
// Activate the tee only once its optimized model pair is present.
const packed = import.meta.glob("../models/*.json", { eager: true });
export const teeReady = Boolean(packed["../models/binarycloth-tee.json"]);
export const PRODUCTS: Product[] = [
  ...Object.entries(designs).map(([path, d]) =>
    madeProduct("style-" + path.split("/").pop()!.slice(0, -5), d),
  ),
  ...(teeReady
    ? [
        {
          id: "binarycloth-tee",
          name: "Sporty Tee",
          fit: "binarycloth-tee",
          gsm: 180,
          fabric: "Jersey",
          basePrice: 799,
          defaultColorId: "white",
          summary: "BINARYCLOTH regular fit sports tee.",
        } satisfies Product,
      ]
    : []),
  {
    id: "uv-hoodie",
    name: "UV Hoodie",
    fit: "uv-hoodie",
    gsm: 320,
    fabric: "Fleece",
    basePrice: 1499,
    defaultColorId: "sage",
    summary: "Pullover hoodie with a front pouch and a print area below the hood.",
  },
  madeProduct("striped-polo", preset("Striped polo")),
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
  const item = PRODUCTS.find((product) => product.id === id);
  if (item) return item;
  const d = savedDesigns()[id];
  if (id.startsWith("made-") && d) return madeProduct(id, d);
  return undefined;
}

export function getColor(id: string, design?: Design): ShirtColor {
  if (id === "original" && design)
    return {
      id,
      name: "Original",
      hex: design.base,
      dark: parseInt(design.base.slice(1, 3), 16) < 135,
    };
  return COLORS.find((color) => color.id === id) ?? COLORS[0];
}
