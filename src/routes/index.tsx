import { savedDesigns } from "@/lib/design";
import { madeProduct, getColor, type Product } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GarmentStage } from "@/components/garment-stage";
import { SiteHeader } from "@/components/site-header";
import { COLORS, PRODUCTS } from "@/lib/catalog";
import { formatInr } from "@/lib/format";
import { makeHillsPrint, makeMarkPrint, makeSunPrint } from "@/lib/imaging";
import { emptySlots, ZONE_LIST, type Slot } from "@/lib/types";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <Hero />
        <Blanks />
        <Plates />
        <Close />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-display text-lg text-ink">
            Tee <span className="italic">Zees</span>
          </p>
          <p>Made to order. Proof first, then UPI on WhatsApp.</p>
          <a className="underline" href="/credits.txt">
            Model by Tabbuso · CC BY 4.0
          </a>
        </div>
      </footer>
    </div>
  );
}

function Hero() {
  const [orbit, setOrbit] = useState(true);
  const [view, setView] = useState<"front" | "back">("front");
  const [slots, setSlots] = useState(emptySlots);
  const heavy = PRODUCTS.find((p) => p.id === "heavy-street")!;
  const color = COLORS.find((item) => item.id === "black") ?? COLORS[0];

  useEffect(() => {
    let live = true;
    void (async () => {
      const [sun, mark, hills] = await Promise.all([
        makeSunPrint(),
        makeMarkPrint("#F3EEE6"),
        makeHillsPrint(),
      ]);
      if (!live) return;
      setSlots((current) => ({
        ...current,
        chest: filled(current.chest, sun, "Sun"),
        leftShoulder: filled(current.leftShoulder, mark, "Mark", 0.92),
        rightShoulder: filled(current.rightShoulder, mark, "Mark", 0.92),
        back: filled(current.back, hills, "Hills"),
      }));
    })();
    return () => {
      live = false;
    };
  }, []);

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <p className="text-sm font-semibold tracking-wide text-stamp">Print studio</p>
        <h1 className="mt-3 font-display text-5xl leading-none text-ink sm:text-6xl">
          See the tee before you pay for it.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          Upload your artwork and see how it follows the folds of the shirt. Adjust each print,
          review both sides, then order on WhatsApp and pay by UPI.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/studio/$productId"
            params={{ productId: heavy.id }}
            className="inline-flex h-12 items-center rounded-xl bg-stamp px-5 text-sm font-semibold text-on-stamp"
          >
            Start on Heavy Street
          </Link>
          <a
            href="#blanks"
            className="inline-flex h-12 items-center rounded-xl border border-line bg-card px-5 text-sm font-semibold"
          >
            See the blanks
          </a>
        </div>
        <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
          <div>
            <dt className="text-sm text-muted">Blanks from</dt>
            <dd className="font-display text-2xl tabular-nums">{formatInr(599)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Print plates</dt>
            <dd className="font-display text-2xl">4</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Payment</dt>
            <dd className="font-display text-2xl">UPI</dd>
          </div>
        </dl>
      </div>
      <div className="lg:col-span-6">
        <div className="stage-well px-4 pb-5 pt-4 sm:px-8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-medium">Ink black</p>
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
                  onClick={() => {
                    setOrbit(false);
                    setView(side);
                  }}
                  className={
                    !orbit && view === side
                      ? "h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-card"
                      : "h-10 rounded-lg px-4 text-sm font-semibold text-muted"
                  }
                >
                  {side === "front" ? "Front" : "Back"}
                </button>
              ))}
            </div>
          </div>
          <div className="mx-auto max-w-sm">
            <GarmentStage
              key={orbit ? "orbit" : "edit"}
              orbit={orbit}
              color={color.hex}
              dark={color.dark}
              fit={heavy.fit}
              view={view}
              slots={slots}
              guides={false}
              activeZone={null}
              label="Sample Heavy Street tee with studio prints composited on the shirt"
            />
          </div>
          <p className="mt-2 text-center text-sm text-muted">
            {orbit
              ? "Drag the shirt to see your design from every angle."
              : "Your image follows the folds of the fabric."}
          </p>
        </div>
      </div>
    </section>
  );
}

function filled(
  slot: Slot,
  sourceUrl: string,
  fileName: string,
  scale = 1,
  fit: Slot["fit"] = "contain",
): Slot {
  return { ...slot, sourceUrl, fileName, scale, fit, knockout: false };
}

function Blanks() {
  const [local, setLocal] = useState<Product[]>([]);
  useEffect(() => {
    setLocal(Object.entries(savedDesigns()).map(([id, d]) => madeProduct(id, d)));
  }, []);

  return (
    <section id="blanks" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="max-w-2xl">
        <h2 className="font-display text-4xl">The blanks</h2>
        <p className="mt-3 text-muted">
          Choose a style, upload your artwork and check the fit of each print in 3D.
        </p>
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {[...local, ...PRODUCTS].map((product) => {
          const color = getColor(product.defaultColorId, product.design);
          return (
            <Link
              key={product.id}
              to="/studio/$productId"
              params={{ productId: product.id }}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
            >
              <div className="bg-paper-deep px-8 pt-4">
                <GarmentStage
                  color={color.hex}
                  dark={color.dark}
                  fit={product.fit}
                  design={product.design}
                  view="front"
                  slots={emptySlots()}
                  guides={false}
                  activeZone={null}
                  label={`${product.name} in ${color.name}`}
                />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-2xl leading-none">{product.name}</h3>
                  <p className="font-display text-xl tabular-nums">
                    {formatInr(product.basePrice)}
                  </p>
                </div>
                <p className="text-sm text-muted">{product.summary}</p>
                <p className="text-sm">
                  {product.design ? "Atelier" : product.gsm + " GSM"} · {product.fabric}
                </p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <span className="flex gap-1.5" aria-hidden="true">
                    {COLORS.map((swatch) => (
                      <span
                        key={swatch.id}
                        className="size-3.5 rounded-full border border-line"
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </span>
                  <span className="text-sm font-semibold text-stamp">Build this</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Plates() {
  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <h2 className="font-display text-4xl">Four plates</h2>
        <p className="mt-3 text-muted">
          Left and right mean the wearer’s shoulders — the same way a printer lays the film. Empty
          plates are free. You only pay for a print you actually place.
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {ZONE_LIST.map((zone) => (
            <li key={zone.id} className="flex items-baseline justify-between gap-4 py-3">
              <span>
                <span className="font-medium">{zone.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{zone.hint}</span>
              </span>
              <span className="tabular-nums">{formatInr(zone.price)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="stage-well px-6 py-4 lg:col-span-7">
        <div className="mx-auto max-w-sm">
          <GarmentStage
            color="#F3EFE6"
            dark={false}
            fit="classic"
            view="front"
            slots={emptySlots()}
            guides
            activeZone="chest"
            label="Front of a white tee with the chest and shoulder print plates marked"
          />
        </div>
      </div>
    </section>
  );
}

function Close() {
  const steps = [
    {
      n: "01",
      title: "Build the proof",
      body: "Upload to any plate. Drag, scale, and rotate until the composite looks like the shirt you want.",
    },
    {
      n: "02",
      title: "Read the total",
      body: "Blank plus only the plates you used. Save a front-and-back proof before you leave the page.",
    },
    {
      n: "03",
      title: "Pay in the chat",
      body: "Buy opens WhatsApp with the order written out. We send a UPI request there. Nothing is printed until you say yes.",
    },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <h2 className="font-display text-4xl">How the order closes</h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.n} className="rounded-2xl border border-line bg-card p-5">
            <p className="font-display text-2xl text-stamp">{step.n}</p>
            <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
