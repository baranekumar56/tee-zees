import { savedDesigns } from "@/lib/design";
import { madeProduct, getColor, type Product, PRODUCTS, teeReady } from "@/lib/catalog";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GarmentStage } from "@/components/garment-stage";
import { formatInr } from "@/lib/format";
import { emptySlots, ZONE_LIST } from "@/lib/types";
import { ArrowUpRight, Search, X } from "lucide-react";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { mode?: "studio" } =>
    s.mode === "studio" ? { mode: "studio" } : {},
  component: Home,
});

function Preview({ product, back = false }: { product: Product; back?: boolean }) {
  const color = getColor(product.defaultColorId, product.design);
  const [slots] = useState(emptySlots);
  const frame = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  if (
    [
      "uv-hoodie",
      "binarycloth-tee",
      "striped-polo",
      "heavy-street",
      "everyday-crew",
      "drop-studio",
    ].includes(product.id)
  )
    return (
      <img
        className="garment-frame"
        width="900"
        height="1060"
        src={`/previews/${product.id}-${back ? "back" : "front"}.webp`}
        alt={product.name + " in " + color.name}
      />
    );
  if (!ready) return <div ref={frame} className="garment-frame" />;
  return (
    <GarmentStage
      color={color.hex}
      dark={color.dark}
      fit={product.fit}
      design={product.design}
      view={back ? "back" : "front"}
      slots={slots}
      guides={false}
      activeZone={null}
      label={product.name + " in " + color.name}
    />
  );
}

function Details({ product, close }: { product: Product; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [back, setBack] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      onClose={close}
      aria-labelledby="detail"
      className="m-auto w-[92vw] max-w-2xl rounded-3xl bg-card text-ink backdrop:bg-black/50"
    >
      <button
        aria-label="Close"
        className="absolute top-4 right-4 z-10 rounded-full bg-card p-2"
        onClick={close}
      >
        <X />
      </button>
      <div className="grid items-center sm:grid-cols-2">
        <div className="bg-paper-deep p-5 text-center">
          <div className="mx-auto max-w-56">
            <Preview product={product} back={back} />
          </div>
          <button className="rounded-full bg-card px-4 py-2 text-sm" onClick={() => setBack(!back)}>
            Show {back ? "front" : "back"}
          </button>
        </div>
        <div className="p-7">
          <h2 id="detail" className="font-display text-3xl">
            {product.name}
          </h2>
          <p className="my-3 text-muted">{product.summary}</p>
          <p>
            {product.fabric} · From {formatInr(product.basePrice)}
          </p>
          <Link
            className="mt-6 flex items-center justify-between rounded-xl bg-stamp px-5 py-3 text-on-stamp"
            to="/studio/$productId"
            params={{ productId: product.id }}
          >
            Customize <ArrowUpRight />
          </Link>
        </div>
      </div>
    </dialog>
  );
}

function SportPreview() {
  const [open, setOpen] = useState(false);
  return (
    <section className="mt-8 rounded-2xl bg-paper-deep p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">Preview only</p>
          <h3 className="text-xl font-semibold">Sporty Tee</h3>
          <a
            className="text-sm underline"
            href="https://sketchfab.com/3d-models/men-regular-apparel-fit-sporty-t-shirt-4d055bb8c1e04549a4b2dac7b27ebb2c"
          >
            BINARYCLOTH on Sketchfab
          </a>
        </div>
        <button
          className="rounded-full bg-ink px-5 py-3 text-sm text-card"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close preview" : "View in 3D"}
        </button>
      </div>
      {open && (
        <iframe
          className="mt-4 h-96 w-full rounded-xl"
          title="BINARYCLOTH Sporty Tee"
          allowFullScreen
          src="https://sketchfab.com/models/4d055bb8c1e04549a4b2dac7b27ebb2c/embed?autostart=1"
        />
      )}
    </section>
  );
}
function Home() {
  const studio = Route.useSearch().mode === "studio";
  const [local, setLocal] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All styles");
  const [selected, select] = useState<Product>();
  useEffect(() => {
    setLocal(Object.entries(savedDesigns()).map(([id, d]) => madeProduct(id, d)));
  }, []);
  const preview =
    !studio &&
    !teeReady &&
    ["All styles", "Tees"].includes(category) &&
    "sporty tee binarycloth".includes(query.trim().toLowerCase());
  const products = [...local, ...PRODUCTS].filter(
    (p) =>
      (category === "All styles" ||
        category === (p.design ? "Atelier" : p.fit === "uv-hoodie" ? "Hoodies" : "Tees")) &&
      (p.name + " " + p.fabric + " " + p.summary)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <main className="collection">
      <section className="mx-auto max-w-[1550px] px-4 py-6 sm:px-9">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {studio ? "Print studio" : "Catalog"}
          </h1>
          <label className="flex w-44 items-center gap-2 rounded-full border border-line bg-card px-4 py-3 sm:w-64">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search"
              className="min-w-0 flex-1"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        {!studio && (
          <div className="campaign">
            <div className="relative z-10">
              <p className="text-xs font-semibold tracking-[.2em] uppercase">Custom print studio</p>
              <h2>
                Make it <i>yours.</i>
              </h2>
              <Link
                to="/"
                search={{ mode: "studio" }}
                className="inline-flex items-center gap-4 rounded-full bg-[#deff65] px-5 py-3 text-sm font-semibold text-ink"
              >
                Start designing <ArrowUpRight size={18} />
              </Link>
            </div>
            <img
              src="/previews/feature.webp"
              alt="Heavy Street with a lime sunburst print"
              fetchPriority="high"
            />
          </div>
        )}
        <div className="mt-8 mb-5 flex flex-wrap items-center gap-2 text-sm">
          <h2 className="mr-auto w-full text-2xl font-semibold tracking-tight sm:w-auto">
            {studio ? "Choose your garment" : "The collection"}
          </h2>
          {["All styles", "Tees", "Hoodies", "Atelier"].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className="rounded-full border border-line px-4 py-2 aria-pressed:bg-ink aria-pressed:text-card"
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => {
            const content = (
              <>
                <div className="product-shot relative overflow-hidden rounded-2xl">
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    <Preview product={p} />
                  </div>
                  <span className="absolute top-3 left-3 rounded-full bg-card/90 px-2 py-1 text-[10px] font-semibold tracking-wide">
                    {p.design ? "Atelier" : p.gsm + " GSM"}
                  </span>
                </div>
                <div className="pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold tracking-tight sm:text-lg">
                      {p.name}
                    </span>
                    <ArrowUpRight className="shrink-0 text-stamp" />
                  </div>
                  <div className="mt-1 flex flex-col justify-between gap-1 text-sm sm:flex-row sm:flex-wrap">
                    <span className="text-muted">{p.fabric}</span>
                    <span className="shrink-0 font-medium">From {formatInr(p.basePrice)}</span>
                  </div>
                </div>
              </>
            );
            const style = "group block self-start text-left";
            return studio ? (
              <Link
                key={p.id}
                className={style}
                to="/studio/$productId"
                params={{ productId: p.id }}
              >
                {content}
              </Link>
            ) : (
              <button key={p.id} className={style} onClick={() => select(p)}>
                {content}
              </button>
            );
          })}
        </div>
        {preview && <SportPreview />}
        {!products.length && !preview && (
          <p className="py-16 text-center">
            No matching products.{" "}
            <button
              className="text-stamp underline"
              onClick={() => {
                setQuery("");
                setCategory("All styles");
              }}
            >
              Clear filters
            </button>
          </p>
        )}
        {selected && <Details product={selected} close={() => select(undefined)} />}
      </section>
      <div id="guide" className="scroll-mt-16 border-t border-line">
        <Plates />
        <Close />
      </div>
      <footer className="p-6 text-center text-sm">
        <a className="underline" href="/credits.txt">
          3D models and credits · CC BY 4.0
        </a>
      </footer>
    </main>
  );
}
function Plates() {
  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <h2 className="font-display text-4xl">Print placement</h2>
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
          <img
            loading="lazy"
            width="900"
            height="1060"
            src="/previews/guide.webp"
            alt="Chest and shoulder print areas"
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
      <h2 className="font-display text-4xl">How to order</h2>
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
