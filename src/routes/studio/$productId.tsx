import { areas } from "@/lib/design";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, Minus, Plus, Upload } from "lucide-react";
import { Button } from "@/components/button";
import { GarmentStage } from "@/components/garment-stage";
import { SiteHeader } from "@/components/site-header";
import { COLORS, getColor, getProduct } from "@/lib/catalog";
import { loadDraft, saveDraft } from "@/lib/draft-db";
import { formatInr } from "@/lib/format";
import { makeHillsPrint, compressImage, makeMarkPrint, makeSunPrint } from "@/lib/imaging";
import { cn } from "@/lib/cn";
import {
  buildOrderMessage,
  clampQty,
  makeOrderCode,
  placedFileName,
  quote,
  whatsappHref,
} from "@/lib/order";
import { downloadCanvas, renderProofSheet } from "@/lib/proof";
import {
  emptySlot,
  SIZES,
  ZONE_LIST,
  type Draft,
  type PlateFit,
  type ShirtView,
  type Slot,
  type ZoneId,
} from "@/lib/types";

export const Route = createFileRoute("/studio/$productId")({
  component: StudioPage,
});

const SAMPLES = [
  { id: "sun", name: "Sun" },
  { id: "mark", name: "Mark" },
  { id: "hills", name: "Hills" },
] as const;

function StudioPage() {
  const { productId } = Route.useParams();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  if (productId.startsWith("made-") && !ready) return <p className="p-6">Opening design…</p>;
  const product = getProduct(productId);
  if (!product) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <main className="mx-auto max-w-lg px-4 py-20 text-center">
          <h1 className="font-display text-4xl">That blank isn’t in the rack.</h1>
          <Link
            to="/"
            className="mt-6 inline-flex h-12 items-center text-sm font-semibold text-stamp"
          >
            Back to the blanks
          </Link>
        </main>
      </div>
    );
  }
  return <Studio key={product.id} productId={product.id} />;
}

function Studio({ productId }: { productId: string }) {
  const [product] = useState(() => getProduct(productId)!);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [step, setStep] = useState<"build" | "proof">("build");
  const [orbit, setOrbit] = useState(true);
  const [view, setView] = useState<ShirtView>("front");
  const [activeZone, setActiveZone] = useState<ZoneId>("chest");
  const [guides, setGuides] = useState(false);
  const [orderCode, setOrderCode] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [armClear, setArmClear] = useState(false);
  const [busy, setBusy] = useState<"sample" | "proof" | "buy" | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef<ZoneId>("chest");

  useEffect(() => {
    let live = true;
    void loadDraft(product.id).then((saved) => {
      if (live) setDraft(saved);
    });
    return () => {
      live = false;
    };
  }, [product.id]);

  useEffect(() => {
    if (!draft) return;
    const timer = window.setTimeout(() => {
      void saveDraft(draft);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [draft]);

  if (!draft) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <p className="text-sm text-muted">Opening {product.name}…</p>
          <div className="stage-well mt-4 h-96" />
        </main>
      </div>
    );
  }

  const color = getColor(draft.colorId, product.design);
  const pricing = quote(product, draft);
  const active = ZONE_LIST.find((zone) => zone.id === activeZone) ?? ZONE_LIST[0];

  function patch(next: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...next } : current));
  }

  function patchSlot(id: ZoneId, slotPatch: Partial<Slot>) {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        slots: { ...current.slots, [id]: { ...current.slots[id], ...slotPatch } },
      };
    });
  }

  function selectZone(id: ZoneId) {
    setOrbit(false);
    setActiveZone(id);
    const zone = ZONE_LIST.find((item) => item.id === id);
    if (zone) setView(zone.view);
    setError("");
  }

  async function onFile(file: File | undefined, zoneId: ZoneId) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Use a PNG, JPG, or WebP.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("That file is over 12 MB. Export a smaller image.");
      return;
    }
    setError("");
    try {
      const sourceUrl = await compressImage(file);
      patchSlot(zoneId, { sourceUrl, fileName: file.name, knockout: false });
      selectZone(zoneId);
    } catch {
      setError("Couldn’t read that image. Try another file.");
    }
  }

  async function applySample(sampleId: (typeof SAMPLES)[number]["id"]) {
    setBusy("sample");
    setError("");
    try {
      const sourceUrl =
        sampleId === "sun"
          ? await makeSunPrint()
          : sampleId === "mark"
            ? await makeMarkPrint(color.dark ? "#F3EEE6" : "#1C1915")
            : makeHillsPrint();
      const name = SAMPLES.find((sample) => sample.id === sampleId)?.name ?? "Sample";
      patchSlot(activeZone, {
        sourceUrl,
        fileName: name,
        knockout: false,
        fit: "contain",
        scale: active.view === "front" && active.id !== "chest" ? 0.92 : 1,
      });
    } catch {
      setError("Couldn’t load that sample.");
    } finally {
      setBusy(null);
    }
  }

  function finish() {
    if (pricing.printCount === 0) {
      setError("Add at least one print before finishing.");
      return;
    }
    setOrderCode((current) => current || makeOrderCode());
    setStep("proof");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen pb-28 lg:pb-10">
      <SiteHeader />
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-muted"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Blanks
          </Link>
          <div className="text-center">
            <p className="font-display text-xl leading-none">{product.name}</p>
            <p className="mt-1 text-sm text-muted">
              {product.design ? product.fabric : product.gsm + " GSM"} ·{" "}
              {step === "build" ? "Building" : "Proof"}
            </p>
          </div>
          <p className="font-display text-xl tabular-nums">{formatInr(pricing.total)}</p>
        </div>
      </div>

      {step === "build" ? (
        <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
          <section className="lg:sticky lg:top-28 lg:col-span-7 lg:self-start">
            <div className="stage-well p-3 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex rounded-xl bg-card p-1">
                  <button
                    type="button"
                    aria-pressed={orbit}
                    className={cn(
                      "h-10 rounded-lg px-3 text-sm font-semibold",
                      orbit ? "bg-ink text-card" : "text-muted",
                    )}
                    onClick={() => setOrbit(true)}
                  >
                    3D
                  </button>
                  {(["front", "back"] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      aria-pressed={!orbit && view === side}
                      onClick={() => selectZone(side === "back" ? "back" : "chest")}
                      className={cn(
                        "h-10 rounded-lg px-3 text-sm font-semibold",
                        !orbit && view === side ? "bg-ink text-card" : "text-muted",
                      )}
                    >
                      {side === "front" ? "Front" : "Back"}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-pressed={!orbit && guides}
                  onClick={() => {
                    setOrbit(false);
                    setGuides(orbit ? true : !guides);
                  }}
                  className={cn(
                    "h-10 rounded-lg px-3 text-sm font-semibold",
                    !orbit && guides ? "bg-stamp-soft text-stamp" : "text-muted",
                  )}
                >
                  {!orbit && guides ? "Plates on" : "Plates off"}
                </button>
              </div>
              <div
                className="mx-auto max-w-md"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const file = event.dataTransfer.files[0];
                  void onFile(file, activeZone);
                }}
              >
                <GarmentStage
                  key={orbit ? "orbit" : "edit"}
                  orbit={orbit}
                  color={color.hex}
                  dark={color.dark}
                  fit={product.fit}
                  design={product.design}
                  view={view}
                  slots={draft.slots}
                  guides={guides}
                  activeZone={activeZone}
                  interactive
                  label={`${product.name} in ${color.name}, ${orbit ? "3D" : view} view`}
                  onSelectZone={selectZone}
                  onAdjust={(id, placement) => patchSlot(id, placement)}
                />
              </div>
              <p className="mt-3 text-center text-sm text-muted">
                {orbit
                  ? "Drag to turn and tilt. Choose Front or Back to move a print."
                  : `Drag a print inside its plate. Drop a file to fill ${active.label.toLowerCase()}.`}
              </p>
            </div>
          </section>

          <aside className="flex flex-col gap-5 lg:col-span-5">
            <section className="rounded-2xl border border-line bg-card p-4">
              <h2 className="text-sm font-semibold">Colour</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(product.design ? [getColor("original", product.design), ...COLORS] : COLORS).map(
                  (swatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      aria-label={swatch.name}
                      aria-pressed={draft.colorId === swatch.id}
                      onClick={() => patch({ colorId: swatch.id })}
                      className={cn(
                        "size-11 rounded-full border",
                        draft.colorId === swatch.id
                          ? "border-ink ring-2 ring-ink ring-offset-2 ring-offset-card"
                          : "border-line",
                      )}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ),
                )}
              </div>
              <p className="mt-3 text-sm text-muted">{color.name}</p>
              <h2 className="mt-5 text-sm font-semibold">Size</h2>
              <div className="mt-3 grid grid-cols-6 gap-1">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={draft.size === size}
                    onClick={() => patch({ size })}
                    className={cn(
                      "h-11 rounded-lg text-sm font-semibold",
                      draft.size === size ? "bg-ink text-card" : "bg-paper-deep text-ink",
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">Same price from XS to XXL.</p>
              <div className="mt-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Quantity</h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Fewer"
                    onClick={() => patch({ qty: clampQty(draft.qty - 1) })}
                    className="grid size-11 place-items-center rounded-lg bg-paper-deep"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <span className="w-6 text-center font-semibold tabular-nums">{draft.qty}</span>
                  <button
                    type="button"
                    aria-label="More"
                    onClick={() => patch({ qty: clampQty(draft.qty + 1) })}
                    className="grid size-11 place-items-center rounded-lg bg-paper-deep"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-card p-2">
              {ZONE_LIST.filter(
                (zone) => !product.design || areas(product.design, zone.view)[zone.id],
              ).map((zone) => {
                const slot = draft.slots[zone.id];
                const open = zone.id === activeZone;
                return (
                  <div key={zone.id} className={cn("rounded-xl", open && "bg-stamp-soft")}>
                    <button
                      type="button"
                      aria-pressed={open}
                      onClick={() => selectZone(zone.id)}
                      className="flex w-full items-center gap-3 px-3 py-3 text-left"
                    >
                      {slot.sourceUrl ? (
                        <img
                          src={slot.sourceUrl}
                          alt=""
                          className="media-edge size-12 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="grid size-12 place-items-center rounded-lg bg-paper text-muted">
                          <Upload className="size-4" aria-hidden="true" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{zone.label}</span>
                        <span className="block truncate text-sm text-muted">
                          {slot.sourceUrl ? (slot.fileName ?? "Custom image") : zone.hint}
                        </span>
                      </span>
                      <span className="text-sm tabular-nums">
                        {slot.sourceUrl ? formatInr(zone.price) : "—"}
                      </span>
                    </button>
                    {open ? (
                      <div className="px-3 pb-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="ink"
                            className="h-11"
                            onClick={() => {
                              uploadTarget.current = zone.id;
                              fileRef.current?.click();
                            }}
                          >
                            <Upload className="size-4" aria-hidden="true" />
                            {slot.sourceUrl ? "Replace" : "Upload"}
                          </Button>
                          {slot.sourceUrl ? (
                            <Button
                              variant="line"
                              className="h-11"
                              onClick={() => patchSlot(zone.id, emptySlot())}
                            >
                              Remove
                            </Button>
                          ) : null}
                        </div>
                        <div className="mt-4">
                          <p className="text-sm font-medium">Studio samples</p>
                          <div className="mt-2 flex gap-2">
                            {SAMPLES.map((sample) => (
                              <button
                                key={sample.id}
                                type="button"
                                disabled={busy === "sample"}
                                onClick={() => void applySample(sample.id)}
                                className="h-11 rounded-lg border border-line bg-card px-3 text-sm font-semibold disabled:opacity-40"
                              >
                                {sample.name}
                              </button>
                            ))}
                          </div>
                        </div>
                        {slot.sourceUrl ? (
                          <div className="mt-4 space-y-3">
                            <div className="flex rounded-xl bg-card p-1">
                              {(
                                [
                                  ["contain", "Fit"],
                                  ["cover", "Fill"],
                                ] as const
                              ).map(([mode, label]) => (
                                <button
                                  key={mode}
                                  type="button"
                                  aria-pressed={slot.fit === mode}
                                  onClick={() => patchSlot(zone.id, { fit: mode as PlateFit })}
                                  className={cn(
                                    "h-10 flex-1 rounded-lg text-sm font-semibold",
                                    slot.fit === mode ? "bg-ink text-card" : "text-muted",
                                  )}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                            <label className="block text-sm">
                              <span className="flex justify-between">
                                Scale <span className="tabular-nums">{slot.scale.toFixed(2)}</span>
                              </span>
                              <input
                                type="range"
                                min={0.7}
                                max={1.6}
                                step={0.01}
                                value={slot.scale}
                                onChange={(event) =>
                                  patchSlot(zone.id, { scale: Number(event.target.value) })
                                }
                              />
                            </label>
                            <label className="block text-sm">
                              <span className="flex justify-between">
                                Rotate{" "}
                                <span className="tabular-nums">{Math.round(slot.rotate)}°</span>
                              </span>
                              <input
                                type="range"
                                min={-180}
                                max={180}
                                step={1}
                                value={slot.rotate}
                                onChange={(event) =>
                                  patchSlot(zone.id, { rotate: Number(event.target.value) })
                                }
                              />
                            </label>
                            <label className="flex items-center gap-3 text-sm">
                              <input
                                type="checkbox"
                                className="size-5 accent-stamp"
                                checked={slot.knockout}
                                onChange={(event) =>
                                  patchSlot(zone.id, { knockout: event.target.checked })
                                }
                              />
                              Knock out white background
                            </label>
                            <button
                              type="button"
                              className="text-sm font-semibold text-stamp"
                              onClick={() =>
                                patchSlot(zone.id, {
                                  scale: 1,
                                  rotate: 0,
                                  ox: 0,
                                  oy: 0,
                                  fit: "contain",
                                })
                              }
                            >
                              Center this plate
                            </button>
                          </div>
                        ) : (
                          <p className="mt-3 text-sm text-muted">
                            PNG with transparency prints cleanest. JPEGs can knock out a white
                            backdrop.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </section>

            <PriceCard pricing={pricing} qty={draft.qty} />
            {error ? <p className="text-sm font-medium text-stamp">{error}</p> : null}
            <div className="hidden items-center justify-between gap-3 lg:flex">
              <button
                type="button"
                className="text-sm font-semibold text-muted"
                onClick={() => {
                  if (!armClear) {
                    setArmClear(true);
                    return;
                  }
                  patch({
                    slots: {
                      chest: emptySlot(),
                      leftShoulder: emptySlot(),
                      rightShoulder: emptySlot(),
                      back: emptySlot(),
                    },
                  });
                  setArmClear(false);
                }}
              >
                {armClear ? "Confirm clear" : "Clear prints"}
              </button>
              <Button onClick={finish} disabled={pricing.printCount === 0}>
                Finish building
              </Button>
            </div>
          </aside>
        </main>
      ) : (
        <Proof
          productId={product.id}
          draft={draft}
          orderCode={orderCode}
          busy={busy === "proof" || busy === "buy"}
          fieldErrors={fieldErrors}
          onBack={() => setStep("build")}
          onCustomer={(customer) => patch({ customer })}
          onSaveProof={async () => {
            setBusy("proof");
            try {
              const sheet = await renderProofSheet(product, draft, orderCode, pricing.total);
              downloadCanvas(sheet, `tee-zees-${orderCode}.png`);
            } finally {
              setBusy(null);
            }
          }}
          onBuy={async () => {
            const nextErrors = validate(draft);
            setFieldErrors(nextErrors);
            if (Object.keys(nextErrors).length > 0) return;
            const message = buildOrderMessage(product, draft, orderCode, pricing.total);
            window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
            setBusy("buy");
            try {
              const sheet = await renderProofSheet(product, draft, orderCode, pricing.total);
              downloadCanvas(sheet, `tee-zees-${orderCode}.png`);
            } finally {
              setBusy(null);
            }
          }}
        />
      )}

      {step === "build" ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">Total · qty {draft.qty}</p>
              <p className="font-display text-xl tabular-nums">{formatInr(pricing.total)}</p>
            </div>
            <Button onClick={finish} disabled={pricing.printCount === 0}>
              Finish building
            </Button>
          </div>
        </div>
      ) : null}

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          void onFile(file, uploadTarget.current);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function PriceCard({ pricing, qty }: { pricing: ReturnType<typeof quote>; qty: number }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-4">
      <h2 className="text-sm font-semibold">This build</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {pricing.lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-4">
            <span className={line.amount == null ? "text-muted" : ""}>{line.label}</span>
            <span className="tabular-nums">
              {line.amount == null ? "—" : formatInr(line.amount)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t border-line pt-3 text-sm">
        <span>Qty {qty}</span>
        <span className="font-display text-2xl tabular-nums">{formatInr(pricing.total)}</span>
      </div>
    </section>
  );
}

function Proof({
  productId,
  draft,
  orderCode,
  busy,
  fieldErrors,
  onBack,
  onCustomer,
  onSaveProof,
  onBuy,
}: {
  productId: string;
  draft: Draft;
  orderCode: string;
  busy: boolean;
  fieldErrors: Record<string, string>;
  onBack: () => void;
  onCustomer: (customer: Draft["customer"]) => void;
  onSaveProof: () => Promise<void>;
  onBuy: () => Promise<void>;
}) {
  const product = getProduct(productId)!;
  const color = getColor(draft.colorId, product.design);
  const pricing = quote(product, draft);
  const customer = draft.customer;

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
      <section className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        {(["front", "back"] as const).map((side) => (
          <figure key={side} className="stage-well p-3">
            <figcaption className="mb-2 text-center text-sm font-semibold">
              {side === "front" ? "Front" : "Back"}
              {side === "back" && !draft.slots.back.sourceUrl ? " · no print" : ""}
            </figcaption>
            <GarmentStage
              color={color.hex}
              dark={color.dark}
              fit={product.fit}
              design={product.design}
              view={side}
              slots={draft.slots}
              guides={false}
              activeZone={null}
              label={`${side} proof of ${product.name}`}
            />
          </figure>
        ))}
      </section>
      <aside className="flex flex-col gap-4 lg:col-span-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-muted"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Keep editing
          </button>
          <h1 className="mt-2 font-display text-4xl">Your proof</h1>
          <p className="mt-2 text-sm text-muted">
            {product.name} · {color.name} · size {draft.size} · order {orderCode}
          </p>
        </div>
        <ul className="divide-y divide-line border-y border-line text-sm">
          {ZONE_LIST.filter(
            (zone) => !product.design || areas(product.design, zone.view)[zone.id],
          ).map((zone) => (
            <li key={zone.id} className="flex justify-between gap-4 py-2.5">
              <span>{zone.label}</span>
              <span className="truncate text-muted">{placedFileName(draft, zone.id)}</span>
            </li>
          ))}
        </ul>
        <PriceCard pricing={pricing} qty={draft.qty} />
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void onBuy();
          }}
        >
          <Field
            label="Name"
            value={customer.name}
            error={fieldErrors.name}
            onChange={(name) => onCustomer({ ...customer, name })}
            autoComplete="name"
          />
          <Field
            label="Phone"
            value={customer.phone}
            error={fieldErrors.phone}
            onChange={(phone) => onCustomer({ ...customer, phone })}
            autoComplete="tel"
            inputMode="tel"
          />
          <Field
            label="City"
            value={customer.city}
            error={fieldErrors.city}
            onChange={(city) => onCustomer({ ...customer, city })}
            autoComplete="address-level2"
          />
          <label className="block text-sm">
            <span className="font-medium">Note</span>
            <textarea
              value={customer.note}
              onChange={(event) => onCustomer({ ...customer, note: event.target.value })}
              rows={3}
              className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2 text-ink"
              placeholder="Sleeve preference, deadline, anything we should know"
            />
          </label>
          <p className="text-sm text-muted">
            Buy opens WhatsApp with this order written out. We send the UPI request in that chat.
            Attach the proof image that downloads with the button — nothing is printed until you
            confirm.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" disabled={busy} className="flex-1">
              <WhatsAppMark />
              {busy ? "Opening…" : "Buy on WhatsApp"}
            </Button>
            <Button
              variant="line"
              disabled={busy}
              onClick={() => void onSaveProof()}
              className="flex-1"
            >
              <Download className="size-4" aria-hidden="true" />
              Save proof
            </Button>
          </div>
        </form>
      </aside>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  autoComplete,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  inputMode?: "tel" | "text";
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input
        value={value}
        autoComplete={autoComplete}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-12 w-full rounded-xl border border-line bg-card px-3 text-ink"
        aria-invalid={Boolean(error)}
      />
      {error ? <span className="mt-1 block text-stamp">{error}</span> : null}
    </label>
  );
}

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (draft.customer.name.trim().length < 2) errors.name = "Add the name for the order.";
  const digits = draft.customer.phone.replace(/\D/g, "");
  if (digits.length < 10) errors.phone = "Add a phone we can reach on WhatsApp.";
  if (draft.customer.city.trim().length < 2) errors.city = "Add a city for delivery.";
  return errors;
}

function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10.1 10.1 0 0 0 4.65 1.12h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 14.16c-.24.68-1.4 1.3-1.94 1.34-.5.04-1.12.06-1.81-.11-.41-.1-.95-.31-1.64-.6-2.88-1.24-4.76-4.14-4.9-4.33-.14-.2-1.16-1.54-1.16-2.94 0-1.4.73-2.08.99-2.37.26-.28.57-.35.76-.35h.55c.17 0 .41-.07.64.49.24.58.81 2 .88 2.14.07.15.12.32.02.51-.09.2-.14.32-.28.49-.14.17-.29.38-.42.51-.14.14-.28.29-.12.56.16.27.7 1.16 1.51 1.88 1.04.92 1.91 1.21 2.18 1.35.27.13.43.11.59-.07.16-.17.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.13.44.2.51.31.06.11.06.66-.18 1.34Z"
      />
    </svg>
  );
}
