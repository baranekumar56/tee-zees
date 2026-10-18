import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LAYOUT_H, LAYOUT_W, paintGarment, type Plate } from "@/lib/garment";
import { loadDisplayImage } from "@/lib/imaging";
import { cn } from "@/lib/cn";
import type { FitId, ShirtView, Slot, ZoneId } from "@/lib/types";
import { ZONE_LIST } from "@/lib/types";

type Props = {
  color: string;
  dark: boolean;
  fit: FitId;
  view: ShirtView;
  slots: Record<ZoneId, Slot>;
  guides: boolean;
  activeZone: ZoneId | null;
  interactive?: boolean;
  label: string;
  onSelectZone?: (id: ZoneId) => void;
  onAdjust?: (id: ZoneId, patch: Partial<Pick<Slot, "ox" | "oy">>) => void;
};

const HIT_ORDER: Record<ShirtView, ZoneId[]> = {
  front: ["chest", "leftShoulder", "rightShoulder"],
  back: ["back"],
};

export function GarmentStage({
  color,
  dark,
  fit,
  view,
  slots,
  guides,
  activeZone,
  interactive = false,
  label,
  onSelectZone,
  onAdjust,
}: Props) {
  const platesRef = useRef<Partial<Record<ZoneId, Plate>>>({});
  const imagesRef = useRef<Partial<Record<ZoneId, CanvasImageSource | null>>>({});
  const slotsRef = useRef(slots);
  const seq = useRef(0);
  const dragRef = useRef<{
    id: ZoneId;
    x: number;
    y: number;
    ox: number;
    oy: number;
    plate: Plate;
  } | null>(null);
  const srcRef = useRef("");
  const [src, setSrc] = useState("");
  const [tick, setTick] = useState(0);
  slotsRef.current = slots;

  const sourceKey = ZONE_LIST.map((zone) => {
    const slot = slots[zone.id];
    return `${zone.id}:${slot.knockout ? 1 : 0}:${slot.sourceUrl ?? ""}`;
  }).join("|");

  useEffect(() => {
    let cancel = false;
    const current = slotsRef.current;
    void Promise.all(
      ZONE_LIST.map(async (zone) => {
        const slot = current[zone.id];
        if (!slot.sourceUrl) return [zone.id, null] as const;
        try {
          const image = await loadDisplayImage(slot.sourceUrl, slot.knockout);
          return [zone.id, image] as const;
        } catch {
          return [zone.id, null] as const;
        }
      }),
    ).then((pairs) => {
      if (cancel) return;
      const next: Partial<Record<ZoneId, CanvasImageSource | null>> = {};
      for (const [id, image] of pairs) next[id] = image;
      imagesRef.current = next;
      setTick((value) => value + 1);
    });
    return () => {
      cancel = true;
    };
  }, [sourceKey]);

  useLayoutEffect(() => {
    const token = ++seq.current;
    const canvas = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LAYOUT_W * dpr);
    canvas.height = Math.round(LAYOUT_H * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    platesRef.current = paintGarment({
      ctx,
      fit,
      view,
      color,
      dark,
      images: imagesRef.current,
      slots: slotsRef.current,
      guides,
      activeZone,
    });
    canvas.toBlob((blob) => {
      if (!blob || token !== seq.current) return;
      const url = URL.createObjectURL(blob);
      srcRef.current = url;
      setSrc((previous) => {
        if (previous && previous !== url) URL.revokeObjectURL(previous);
        return url;
      });
    }, "image/png");
  }, [activeZone, color, dark, fit, guides, slots, tick, view]);

  useEffect(() => {
    return () => {
      if (srcRef.current) URL.revokeObjectURL(srcRef.current);
    };
  }, []);

  function toPoint(event: React.PointerEvent<HTMLImageElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * LAYOUT_W,
      y: ((event.clientY - rect.top) / rect.height) * LAYOUT_H,
    };
  }

  function hitPlate(x: number, y: number): ZoneId | null {
    for (const id of HIT_ORDER[view]) {
      const plate = platesRef.current[id];
      if (!plate) continue;
      if (x >= plate.x && x <= plate.x + plate.w && y >= plate.y && y <= plate.y + plate.h) return id;
    }
    return null;
  }

  if (!src) return <div className="garment-frame" aria-hidden="true" />;

  return (
    <img
      src={src}
      alt={label}
      draggable={false}
      className={cn(
        "garment-frame",
        interactive && "touch-none cursor-grab active:cursor-grabbing",
      )}
      onPointerDown={(event) => {
        if (!interactive) return;
        const point = toPoint(event);
        const id = hitPlate(point.x, point.y);
        if (!id) return;
        onSelectZone?.(id);
        const plate = platesRef.current[id];
        if (!plate || !slots[id].sourceUrl) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
          id,
          x: point.x,
          y: point.y,
          ox: slots[id].ox,
          oy: slots[id].oy,
          plate,
        };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag) return;
        const point = toPoint(event);
        const ox = clamp(drag.ox + (point.x - drag.x) / (drag.plate.w * 0.35), -1, 1);
        const oy = clamp(drag.oy + (point.y - drag.y) / (drag.plate.h * 0.35), -1, 1);
        onAdjust?.(drag.id, { ox, oy });
      }}
      onPointerUp={() => {
        dragRef.current = null;
      }}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
    />
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
