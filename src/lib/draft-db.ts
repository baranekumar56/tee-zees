import { getProduct } from "@/lib/catalog";
import {
  emptySlot,
  emptySlots,
  SIZES,
  ZONE_LIST,
  type Draft,
  type SizeId,
  type ZoneId,
} from "@/lib/types";

const DB_NAME = "tee-zees";
const STORE = "drafts";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open drafts."));
  });
}

export function createDraft(productId: string): Draft {
  const product = getProduct(productId);
  return {
    v: 1,
    productId,
    colorId: product?.defaultColorId ?? "white",
    size: "M",
    qty: 1,
    slots: emptySlots(),
    customer: { name: "", phone: "", city: "", note: "" },
  };
}

function isSize(value: unknown): value is SizeId {
  return typeof value === "string" && (SIZES as string[]).includes(value);
}

export function normalizeDraft(value: unknown, productId: string): Draft {
  const base = createDraft(productId);
  if (!value || typeof value !== "object") return base;
  const raw = value as Partial<Draft>;
  if (raw.v !== 1 || raw.productId !== productId) return base;
  const slots = emptySlots();
  for (const zone of ZONE_LIST) {
    const incoming = raw.slots?.[zone.id as ZoneId];
    if (incoming && typeof incoming === "object") {
      slots[zone.id] = {
        ...emptySlot(),
        ...incoming,
        sourceUrl: typeof incoming.sourceUrl === "string" ? incoming.sourceUrl : null,
        fileName: typeof incoming.fileName === "string" ? incoming.fileName : null,
        scale: clamp(incoming.scale, 0.7, 1.6, 1),
        rotate: clamp(incoming.rotate, -180, 180, 0),
        ox: clamp(incoming.ox, -1, 1, 0),
        oy: clamp(incoming.oy, -1, 1, 0),
        fit: incoming.fit === "cover" ? "cover" : "contain",
        knockout: Boolean(incoming.knockout),
      };
    }
  }
  return {
    ...base,
    colorId: typeof raw.colorId === "string" ? raw.colorId : base.colorId,
    size: isSize(raw.size) ? raw.size : "M",
    qty: clamp(raw.qty, 1, 8, 1),
    slots,
    customer: {
      name: raw.customer?.name ?? "",
      phone: raw.customer?.phone ?? "",
      city: raw.customer?.city ?? "",
      note: raw.customer?.note ?? "",
    },
  };
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export async function loadDraft(productId: string): Promise<Draft> {
  try {
    const db = await openDb();
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get(productId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return normalizeDraft(raw, productId);
  } catch {
    return createDraft(productId);
  }
}

export async function saveDraft(draft: Draft): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.objectStore(STORE).put(draft, draft.productId);
    });
    db.close();
  } catch {
    // Drafts are a convenience. The build still works for this visit.
  }
}
