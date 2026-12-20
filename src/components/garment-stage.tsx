import { RotateCcw, RotateCw, Scan } from "lucide-react";
import type { Pose } from "@/lib/mesh";
import { useEffect, useMemo, useLayoutEffect, useRef, useState } from "react";
import { LAYOUT_H, LAYOUT_W, paintGarment, printAtlas, type Plate } from "@/lib/garment";
import { loadDisplayImage } from "@/lib/imaging";
import { cn } from "@/lib/cn";
import type { FitId, ShirtView, Slot, ZoneId } from "@/lib/types";
import { ZONE_LIST } from "@/lib/types";

type Props = {
  design?: import("@/lib/design").Design;
  color: string;
  dark: boolean;
  fit: FitId;
  view: ShirtView;
  slots: Record<ZoneId, Slot>;
  guides: boolean;
  activeZone: ZoneId | null;
  interactive?: boolean;
  orbit?: boolean;
  label: string;
  onSelectZone?: (id: ZoneId) => void;
  onAdjust?: (id: ZoneId, patch: Partial<Pick<Slot, "ox" | "oy">>) => void;
};

const HIT_ORDER: Record<ShirtView, ZoneId[]> = {
  front: ["chest", "leftShoulder", "rightShoulder"],
  back: ["back"],
};

export function GarmentStage({
  design,
  color,
  dark,
  fit,
  view,
  slots,
  guides,
  activeZone,
  interactive = false,
  orbit = false,
  label,
  onSelectZone,
  onAdjust,
}: Props) {
  const initial = { yaw: view === "back" ? Math.PI : 0, pitch: 0, roll: 0, moving: false };
  const [pose, setPose] = useState<Pose>(initial);
  const pointer = useRef<{ id: number; x: number; y: number; start: Pose } | null>(null);
  const atlas = useRef<ReturnType<typeof printAtlas>>(undefined);
  useLayoutEffect(() => {
    atlas.current = undefined;
  }, [slots, design, fit]);
  const platesRef = useRef<Partial<Record<ZoneId, Plate>>>({});
  const imagesRef = useRef<Partial<Record<ZoneId, CanvasImageSource | null>>>({});
  const slotsRef = useRef(slots);
  const seq = useRef(0);
  const buffer = useRef<HTMLCanvasElement | null>(null);
  const busy = useRef(false);
  const queued = useRef<(() => void) | null>(null);
  const rotating = useRef(false);
  const dragRef = useRef<{
    id: ZoneId;
    x: number;
    y: number;
    ox: number;
    oy: number;
    plate: Plate;
  } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("Loading garment…");
  const [tick, setTick] = useState(0);
  slotsRef.current = slots;

  const sourceKey = useMemo(
    () =>
      ZONE_LIST.map((zone) => {
        const slot = slots[zone.id];
        return `${zone.id}:${slot.knockout ? 1 : 0}:${slot.sourceUrl ?? ""}`;
      }).join("|"),
    [slots],
  );

  useEffect(() => {
    let cancel = false;
    const current = slotsRef.current;
    if (
      !ZONE_LIST.some((z) => current[z.id].sourceUrl) &&
      !Object.values(imagesRef.current).some(Boolean)
    )
      return;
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
      atlas.current = undefined;
      setTick((value) => value + 1);
    });
    return () => {
      cancel = true;
    };
  }, [sourceKey]);

  useLayoutEffect(() => {
    const token = ++seq.current;
    rotating.current = orbit && pose.moving;
    // Keep one paint in flight. Pointer events replace the waiting frame.
    const paint = () => {
      const canvas = (buffer.current ??= document.createElement("canvas"));
      if (canvas.width !== LAYOUT_W) {
        canvas.width = LAYOUT_W;
        canvas.height = LAYOUT_H;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      busy.current = true;
      ctx.clearRect(0, 0, LAYOUT_W, LAYOUT_H);
      void paintGarment({
        ctx,
        fit,
        design,
        view,
        color,
        dark,
        images: imagesRef.current,
        slots: slotsRef.current,
        guides: guides && !orbit,
        pose: orbit ? pose : undefined,
        atlas: orbit
          ? (atlas.current ??= printAtlas(imagesRef.current, slotsRef.current, design, fit))
          : undefined,
        activeZone,
      })
        .then((plates) => {
          if ((seq.current !== token && !(pose.moving && rotating.current)) || !canvasRef.current)
            return;
          platesRef.current = plates;
          const target = canvasRef.current.getContext("2d")!;
          target.clearRect(0, 0, LAYOUT_W, LAYOUT_H);
          target.drawImage(canvas, 0, 0);
          setStatus("");
        })
        .catch(() => {
          if (seq.current === token) setStatus("Couldn’t load the garment. Reload to try again.");
        })
        .finally(() => {
          busy.current = false;
          const next = queued.current;
          queued.current = null;
          next?.();
        });
    };
    const frame = requestAnimationFrame(() => {
      if (busy.current) queued.current = paint;
      else paint();
    });
    return () => {
      cancelAnimationFrame(frame);
      queued.current = null;
    };
  }, [activeZone, color, dark, fit, guides, slots, tick, view, orbit, pose, design]);

  function toPoint(event: React.PointerEvent<HTMLCanvasElement>) {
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
      if (x >= plate.x && x <= plate.x + plate.w && y >= plate.y && y <= plate.y + plate.h)
        return id;
    }
    return null;
  }

  return (
    <div className={cn("relative", orbit && "pb-9")}>
      {status && (
        <div role="status" className="absolute inset-0 grid place-items-center text-muted">
          {status}
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={LAYOUT_W}
        height={LAYOUT_H}
        role="img"
        aria-label={
          orbit ? label + ". Drag or use arrow keys to rotate. Q and E roll. Home resets." : label
        }
        tabIndex={orbit ? 0 : undefined}
        onKeyDown={(event) => {
          if (!orbit) return;
          const step = Math.PI / 12;
          const key = event.key.toLowerCase();
          if (key === "home") setPose(initial);
          else if (["arrowleft", "arrowright", "arrowup", "arrowdown", "q", "e"].includes(key)) {
            setPose((p) => ({
              ...p,
              yaw: p.yaw + (key === "arrowleft" ? -step : key === "arrowright" ? step : 0),
              pitch: p.pitch + (key === "arrowup" ? step : key === "arrowdown" ? -step : 0),
              roll: p.roll + (key === "q" ? step : key === "e" ? -step : 0),
            }));
          } else return;
          event.preventDefault();
        }}
        draggable={false}
        className={cn(
          "garment-frame",
          (interactive || orbit) && "touch-none cursor-grab active:cursor-grabbing",
        )}
        onPointerDown={(event) => {
          if (orbit) {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pointer.current = {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
              start: pose,
            };
            return;
          }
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
          if (orbit) {
            const drag = pointer.current;
            if (!drag || drag.id !== event.pointerId) return;
            const scale = (Math.PI * 1.35) / event.currentTarget.clientWidth;
            setPose({
              ...drag.start,
              moving: true,
              yaw: drag.start.yaw + (event.clientX - drag.x) * scale,
              pitch: drag.start.pitch - (event.clientY - drag.y) * scale,
            });
            return;
          }
          const drag = dragRef.current;
          if (!drag) return;
          const point = toPoint(event);
          const ox = clamp(drag.ox + (point.x - drag.x) / (drag.plate.w * 0.35), -1, 1);
          const oy = clamp(drag.oy + (point.y - drag.y) / (drag.plate.h * 0.35), -1, 1);
          onAdjust?.(drag.id, { ox, oy });
        }}
        onLostPointerCapture={(event) => {
          if (pointer.current?.id === event.pointerId) {
            pointer.current = null;
            setPose((p) => ({ ...p, moving: false }));
          }
          dragRef.current = null;
        }}
      />
      {orbit && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1">
          <button
            type="button"
            aria-label="Roll left"
            title="Roll left"
            className="grid size-10 place-items-center rounded-full bg-card shadow-sm hover:text-stamp"
            onClick={() => setPose((p) => ({ ...p, roll: p.roll + Math.PI / 12 }))}
          >
            <RotateCcw size={17} />
          </button>
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-medium shadow-sm hover:text-stamp"
            onClick={() => setPose(initial)}
          >
            <Scan size={17} />
            Reset view
          </button>
          <button
            type="button"
            aria-label="Roll right"
            title="Roll right"
            className="grid size-10 place-items-center rounded-full bg-card shadow-sm hover:text-stamp"
            onClick={() => setPose((p) => ({ ...p, roll: p.roll - Math.PI / 12 }))}
          >
            <RotateCw size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
