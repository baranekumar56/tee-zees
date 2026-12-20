export const ZONE_LIST = [
  {
    id: "chest",
    label: "Chest",
    hint: "Center chest plate",
    price: 249,
    view: "front",
  },
  {
    id: "leftShoulder",
    label: "Left shoulder",
    hint: "Wearer's left",
    price: 149,
    view: "front",
  },
  {
    id: "rightShoulder",
    label: "Right shoulder",
    hint: "Wearer's right",
    price: 149,
    view: "front",
  },
  {
    id: "back",
    label: "Back",
    hint: "Full back plate",
    price: 299,
    view: "back",
  },
] as const;

export type ZoneId = (typeof ZONE_LIST)[number]["id"];
export type ShirtView = "front" | "back";
export type FitId = import("./glb").GarmentModel | "classic" | "heavy" | "drop";
export type SizeId = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type PlateFit = "contain" | "cover";

export const SIZES: SizeId[] = ["XS", "S", "M", "L", "XL", "XXL"];

export type Slot = {
  sourceUrl: string | null;
  fileName: string | null;
  knockout: boolean;
  fit: PlateFit;
  scale: number;
  rotate: number;
  ox: number;
  oy: number;
};

export type Customer = {
  name: string;
  phone: string;
  city: string;
  note: string;
};

export type Draft = {
  v: 1;
  productId: string;
  colorId: string;
  size: SizeId;
  qty: number;
  slots: Record<ZoneId, Slot>;
  customer: Customer;
};

export function emptySlot(): Slot {
  return {
    sourceUrl: null,
    fileName: null,
    knockout: false,
    fit: "contain",
    scale: 1,
    rotate: 0,
    ox: 0,
    oy: 0,
  };
}

export function emptySlots(): Record<ZoneId, Slot> {
  return {
    chest: emptySlot(),
    leftShoulder: emptySlot(),
    rightShoulder: emptySlot(),
    back: emptySlot(),
  };
}
