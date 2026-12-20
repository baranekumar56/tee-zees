import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useEffect, type PointerEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Box,
  Brush,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  PenTool,
  Redo2,
  Rotate3D,
  Pencil,
  Scissors,
  SquareDashed,
  Trash2,
  Undo2,
  Waypoints,
  Flower2,
  Layers,
  Plus,
  RotateCcw,
  Check,
} from "lucide-react";
import {
  areas,
  brushes,
  isTop,
  patterns,
  preset,
  savedDesigns,
  styles,
  tools,
  type Design,
  type Point,
  type Tool,
  type Layer,
} from "@/lib/design";
import { ZONE_LIST, type ShirtView, type ZoneId } from "@/lib/types";
import { type Pose } from "@/lib/mesh";
import { renderDesign, exportModel } from "@/lib/tailor";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/atelier")({ component: Atelier });
const icons = [Rotate3D, Pencil, PenTool, Scissors, Waypoints, Flower2, Brush, SquareDashed];
const help: Record<Tool, string> = {
  Rotate: "Drag to turn and tilt the garment.",
  Pen: "Tap to place vertices. Close the shape to make a panel or cut.",
  Panel: "Draw a closed fabric patch. Release to fill.",
  Cut: "Outline the fabric to remove on this side.",
  Stitch: "Draw a seam directly across the fabric.",
  Border: "Draw a decorative floral border.",
  Brush: "Drag on the fabric to sculpt. Release to apply.",
  "Print area": "Drag a rectangle to set the customer’s print area.",
};
const zero: Pose = { yaw: 0, pitch: 0, roll: 0, moving: false };
const panels = ["Shape", "Fabric", "Details", "Layers"] as const;
function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label className="at-field">
      <span>
        {label}
        <b>{value}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}
function Colour({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
}) {
  return (
    <label className="at-color">
      <input type="color" value={value} onChange={(e) => change(e.target.value)} />
      {label}
      <span>{value.toUpperCase()}</span>
    </label>
  );
}
function Atelier() {
  const [d, setDesign] = useState<Design>(preset("Striped polo")),
    [past, setPast] = useState<Design[]>([]),
    [future, setFuture] = useState<Design[]>([]);
  const [tool, setTool] = useState<Tool>("Rotate"),
    [tab, setTab] = useState<(typeof panels)[number]>("Shape");
  const [pose, setPose] = useState(zero),
    [side, setSide] = useState<ShirtView>("front"),
    [wire, setWire] = useState(false);
  const [ink, setInk] = useState("#b12e26"),
    [size, setSize] = useState(18),
    [radius, setRadius] = useState(95),
    [power, setPower] = useState(75),
    [mirror, setMirror] = useState(false),
    [brush, setBrush] = useState<Layer["brush"]>("Grab");
  const [zone, setZone] = useState<ZoneId>("chest"),
    [points, setPoints] = useState<Point[]>([]),
    [selected, setSelected] = useState(-1);
  const [note, setNote] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [id, setId] = useState(""),
    [library, setLibrary] = useState<Record<string, Design>>({});
  const [node, setNode] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef<{ id: number; pose: Pose; points: Point[] } | null>(null);
  const rotationBuffer = useRef<HTMLCanvasElement | null>(null);
  const last = useRef({ key: "", time: 0 });
  useEffect(() => {
    setLibrary(savedDesigns());
    try {
      const draft = JSON.parse(localStorage.getItem("tz.atelier") || "null");
      if (draft) {
        setId(draft.id);
        setDesign(draft.design);
      }
    } catch {
      setNote("Could not restore draft.");
    }
  }, []);
  useEffect(() => {
    let live = true;
    const timer = requestAnimationFrame(() => {
      const buffer = pose.moving
        ? (rotationBuffer.current ??= document.createElement("canvas"))
        : document.createElement("canvas");
      if (buffer.width !== 900) {
        buffer.width = 900;
        buffer.height = 1060;
      }
      buffer.getContext("2d")!.clearRect(0, 0, 900, 1060);
      void renderDesign(buffer.getContext("2d")!, d, pose, d.base, undefined, wire)
        .then(() => {
          if (!live || !canvas.current) return;
          const ctx = canvas.current.getContext("2d")!;
          ctx.clearRect(0, 0, 900, 1060);
          ctx.drawImage(buffer, 0, 0);
          setLoading(false);
          setError("");
        })
        .catch((e) => {
          if (live) {
            setLoading(false);
            setError(e.message || "WebGL 2 is required.");
          }
        });
    });
    return () => {
      live = false;
      cancelAnimationFrame(timer);
    };
  }, [d, pose, wire]);
  function change(patch: Partial<Design>, key = "") {
    const time = Date.now();
    if (!key || last.current.key !== key || time - last.current.time > 700)
      setPast((list) => [...list.slice(-39), d]);
    last.current = { time, key };
    setFuture([]);
    setDesign({ ...d, ...patch });
    setNote("");
  }
  function history(undo: boolean) {
    const from = undo ? past : future;
    if (!from.length) return;
    (undo ? setFuture : setPast)((list) => [...list, d]);
    setDesign(from[from.length - 1]);
    (undo ? setPast : setFuture)(from.slice(0, -1));
    last.current.key = "";
    setNote("");
    setSelected(-1);
  }
  function face(s: ShirtView) {
    setPoints([]);
    setSide(s);
    setPose({ ...zero, yaw: s === "front" ? 0 : Math.PI });
  }
  function choose(t: Tool) {
    setTool(t);
    setPoints([]);
    setSelected(-1);
    if (t !== "Rotate") {
      face(
        t === "Print area"
          ? zone === "back"
            ? "back"
            : "front"
          : Math.cos(pose.yaw) < 0
            ? "back"
            : "front",
      );
      setTab("Layers");
    }
  }
  function load(design: Design, key = "") {
    setId(key);
    setDesign(design);
    setPast([]);
    setFuture([]);
    setNote("");
    choose("Rotate");
    face("front");
    setTab("Shape");
    setZone("chest");
  }
  function save(publish: boolean) {
    try {
      const key = publish
        ? id || "made-" + Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-")
        : id;
      const design = { ...d, name: d.name.trim() || d.style };
      if (publish) {
        const list = { ...savedDesigns(), [key]: design };
        localStorage.setItem("tz.catalog", JSON.stringify(list));
        setLibrary(list);
        setId(key);
      }
      localStorage.setItem("tz.atelier", JSON.stringify({ design, id: key }));
      setNote(publish ? "Published in this browser." : "Draft saved in this browser.");
    } catch {
      setNote("Could not save to browser storage. Export a catalog design to keep your changes.");
    }
  }
  function add(layer: Layer) {
    change({ layers: [...d.layers, layer] });
    setSelected(d.layers.length);
    setNode(0);
    setTab("Layers");
  }
  function patchLayer(i: number, patch: Partial<Layer>, key = "") {
    change({ layers: d.layers.map((l, n) => (n === i ? { ...l, ...patch } : l)) }, key);
  }
  function reorder(i: number, j: number) {
    const list = d.layers.slice();
    [list[i], list[j]] = [list[j], list[i]];
    change({ layers: list });
    setSelected(j);
  }
  function point(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.round(900 * Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))),
      Math.round(1060 * Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))),
    ];
  }
  function closePath(kind: "Panel" | "Cut") {
    if (points.length < 3) return;
    add({
      kind,
      side,
      points,
      color: ink,
      size,
      mirror,
      brush,
      strength: power,
      lift: 3,
      name: kind + " · " + side,
    });
    setPoints([]);
    setTool("Rotate");
  }
  function release(e: PointerEvent<HTMLCanvasElement>) {
    const handle = drag.current;
    if (!handle || handle.id !== e.pointerId) return;
    drag.current = null;
    setPoints([]);
    if (tool === "Rotate") {
      setPose((p) => ({ ...p, moving: false }));
      return;
    }
    const p = handle.points;
    if (tool === "Brush" || tool === "Print area") p.splice(1, p.length, point(e));
    if (
      tool === "Print area" &&
      (Math.abs(p[1][0] - p[0][0]) < 24 || Math.abs(p[1][1] - p[0][1]) < 24)
    ) {
      setNote("Draw a larger rectangle.");
      return;
    }
    if (p.length < (tool === "Panel" || tool === "Cut" ? 3 : 2)) return;
    add({
      kind: tool,
      lift: 3,
      side,
      points: p,
      color: ink,
      size: tool === "Brush" ? radius : size,
      mirror,
      brush,
      strength: power,
      zone,
      name: (tool === "Brush" ? brush : tool === "Print area" ? zone : tool) + " · " + side,
    });
  }
  async function upload(file: File | undefined, tile: boolean) {
    if (!file) return;
    try {
      const img = await createImageBitmap(file),
        scale = Math.min(1, 512 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, img.width * scale);
      c.height = Math.max(1, img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      img.close();
      const image = c.toDataURL();
      if (tile) change({ tile: image, pattern: "Custom" });
      else {
        face(side);
        add({
          name: file.name,
          kind: "Logo",
          side,
          points: [
            [486, 285],
            [586, 285 + (100 * c.height) / c.width],
          ],
          image,
          color: ink,
          size,
          mirror: false,
          brush,
          strength: power,
        });
      }
    } catch {
      setNote("Choose a valid PNG or JPG image.");
    }
  }
  const range = (key: keyof Design, label: string, min: number, max: number, step = 1) => (
    <Slider
      label={label}
      value={Number(d[key])}
      min={min}
      max={max}
      step={step}
      onChange={(v) => change({ [key]: v }, key)}
    />
  );
  const active = d.layers[selected];
  const rect = points.length > 1 ? [points[0], points[points.length - 1]] : null;
  const editNodes =
    active &&
    !active.locked &&
    !active.hidden &&
    ["Panel", "Stitch", "Border", "Cut"].includes(active.kind) &&
    tool === "Rotate" &&
    pose.pitch === 0 &&
    pose.yaw === (active.side === "front" ? 0 : Math.PI) &&
    tab === "Layers";
  const vertexIndex = active ? Math.min(node, active.points.length - 1) : 0;
  function updateVertex(point: Point) {
    const list = active.points.slice();
    list[vertexIndex] = point;
    patchLayer(selected, { points: list }, "vertex");
  }
  const section = (title: string) => <h3 className="at-title">{title}</h3>;
  return (
    <main className="atelier">
      <header className="at-head">
        <h1 className="font-medium">Admin Atelier</h1>
        <div className="ml-auto flex items-center gap-1">
          <button
            title="Undo"
            aria-label="Undo"
            disabled={!past.length}
            onClick={() => history(true)}
          >
            <Undo2 />
          </button>
          <button
            title="Redo"
            aria-label="Redo"
            disabled={!future.length}
            onClick={() => history(false)}
          >
            <Redo2 />
          </button>
          <button className="at-outline" onClick={() => save(false)}>
            Save draft
          </button>
          <button className="at-primary" onClick={() => save(true)}>
            Publish locally
          </button>
        </div>
      </header>
      <div className="at-grid">
        <aside className="at-tools">
          {tools.map((t, i) => {
            const Icon = icons[i];
            return (
              <button key={t} aria-pressed={tool === t} onClick={() => choose(t)}>
                <Icon />
                {t}
              </button>
            );
          })}
        </aside>
        <section className="at-stage">
          <div className="at-bar">
            <div className="at-switch">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  aria-pressed={pose.yaw === (s === "front" ? 0 : Math.PI) && pose.pitch === 0}
                  onClick={() => {
                    face(s);
                    if (tool === "Print area") setZone(s === "back" ? "back" : "chest");
                  }}
                >
                  {s === "front" ? "Front" : "Back"}
                </button>
              ))}
              <button
                onClick={() => {
                  choose("Rotate");
                  setPose({ ...zero, yaw: -0.65, pitch: -0.16 });
                }}
              >
                3D
              </button>
            </div>
            <div className="flex gap-2">
              <button
                aria-label="Wireframe"
                title="Wireframe"
                aria-pressed={wire}
                onClick={() => setWire(!wire)}
              >
                <Box />
              </button>
              <button aria-label="Reset view" title="Reset view" onClick={() => face(side)}>
                <RotateCcw />
              </button>
            </div>
          </div>
          <div className="at-model">
            <canvas
              ref={canvas}
              aria-label="Garment design"
              width={900}
              height={1060}
              style={{ cursor: tool === "Rotate" ? "grab" : "crosshair" }}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return;
                if (tool === "Pen") {
                  const vertex = point(e);
                  setPoints((list) => [...list, vertex]);
                  return;
                }
                e.currentTarget.setPointerCapture(e.pointerId);
                const p = point(e);
                drag.current = { id: e.pointerId, pose, points: [p] };
                if (tool !== "Rotate") setPoints([p]);
              }}
              onPointerMove={(e) => {
                const h = drag.current;
                if (!h || h.id !== e.pointerId) return;
                const p = point(e),
                  [x, y] = h.points[0];
                if (tool === "Rotate") {
                  setPose({
                    ...h.pose,
                    yaw: h.pose.yaw + (p[0] - x) * 0.005,
                    pitch: h.pose.pitch - (p[1] - y) * 0.005,
                    moving: true,
                  });
                  return;
                }
                if (tool === "Brush" || tool === "Print area") h.points[1] = p;
                else {
                  const prev = h.points[h.points.length - 1];
                  if (Math.hypot(prev[0] - p[0], prev[1] - p[1]) < 4) return;
                  h.points.push(p);
                }
                setPoints([...h.points]);
              }}
              onPointerUp={release}
              onLostPointerCapture={() => {
                if (drag.current) {
                  drag.current = null;
                  setPose((p) => ({ ...p, moving: false }));
                  setPoints([]);
                }
              }}
            />
            <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 900 1060">
              {tool === "Print area" &&
                Object.entries(areas(d, side)).map(([key, r]) => (
                  <g key={key}>
                    <rect
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      stroke={key === zone ? "#b12e26" : "#444"}
                      strokeWidth={3}
                      fill="#fffa"
                      fillOpacity={0.4}
                      strokeDasharray="9 5"
                    />
                    <text x={r.x + 3} y={r.y - 5} fontSize={19}>
                      {key}
                    </text>
                  </g>
                ))}
              {editNodes &&
                active.points.map(([x, y], i) => (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={i === vertexIndex ? 8 : 5}
                    fill={i === vertexIndex ? "#b12e26" : "white"}
                    stroke="#222"
                    strokeWidth="2"
                    style={{ pointerEvents: "auto", cursor: "move", touchAction: "none" }}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setNode(i);
                    }}
                    onPointerMove={(e) => {
                      if (!e.currentTarget.hasPointerCapture(e.pointerId) || !canvas.current)
                        return;
                      const r = canvas.current.getBoundingClientRect();
                      updateVertex([
                        Math.round(
                          Math.max(0, Math.min(900, (900 * (e.clientX - r.left)) / r.width)),
                        ),
                        Math.round(
                          Math.max(0, Math.min(1060, (1060 * (e.clientY - r.top)) / r.height)),
                        ),
                      ]);
                    }}
                  />
                ))}
              {tool === "Pen" &&
                points.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r={8} fill="#fff" stroke={ink} strokeWidth={4} />
                ))}
              {tool === "Brush" && points[0] && (
                <circle
                  cx={points[0][0]}
                  cy={points[0][1]}
                  r={radius}
                  stroke={ink}
                  strokeWidth="3"
                  fill="#ffffff55"
                />
              )}
              {tool === "Print area" && rect ? (
                <rect
                  x={Math.min(rect[0][0], rect[1][0])}
                  y={Math.min(rect[0][1], rect[1][1])}
                  width={Math.abs(rect[0][0] - rect[1][0])}
                  height={Math.abs(rect[0][1] - rect[1][1])}
                  fill="#b12e2633"
                  stroke="#b12e26"
                  strokeWidth={3}
                />
              ) : (
                <polyline
                  points={points.join(" ")}
                  fill="none"
                  stroke={ink}
                  strokeWidth={tool === "Stitch" || tool === "Border" ? size : 4}
                />
              )}
            </svg>
            {(loading || error) && (
              <span className="absolute inset-0 grid place-items-center">
                {error || "Preparing fabric…"}
              </span>
            )}
          </div>
          <p className="at-tip">{help[tool]}</p>
        </section>
        <aside className="at-settings">
          <input
            className="at-name"
            aria-label="Design name"
            value={d.name}
            maxLength={55}
            onChange={(e) => change({ name: e.target.value }, "name")}
          />
          <label className="at-row">
            Foundation
            <select
              value={d.style}
              onChange={(e) => {
                const next = preset(e.target.value as Design["style"]);
                change(next);
                setId("");
                setZone("chest");
                choose("Rotate");
                face("front");
                setTab("Shape");
              }}
            >
              {styles.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="at-tabs">
            {panels.map((t) => (
              <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
                {t}
                {t === "Layers" ? " " + d.layers.length : ""}
              </button>
            ))}
          </div>
          {tab === "Shape" && (
            <>
              {section("Proportions")}
              {range("width", "Width", 0.72, 1.44, 0.01)}
              {d.style !== "Lehenga set" && range("length", "Length", 0.56, 1.95, 0.01)}
              {isTop(d) && (
                <>
                  {range("sleeve", "Sleeve length", 0.55, 2.9, 0.05)}
                  {range("drop", "Shoulder drop", 0, 86)}
                  {d.style !== "Lehenga set" && range("flare", "Hem flare", 0, 1.5, 0.05)}
                </>
              )}
              {["Lehenga", "Saree", "Lehenga set"].includes(d.style) &&
                range("flare", "Skirt flare", 0, 1.5, 0.05)}
              {section("Drape")}
              {range("drape", "Fold depth", 0, 60)}
              {(!isTop(d) || d.style.endsWith("set") || d.scarf) &&
                range("pleats", "Pleats", 4, 36)}
              {(d.scarf || d.style === "Dupatta" || d.style === "Saree") &&
                range("gravity", "Gravity", 0, 3, 0.1)}
              {range("slit", "Side slit", 0, 300)}
            </>
          )}
          {tab === "Fabric" && (
            <>
              {section("Material")}
              <label className="at-row">
                Finish
                <select value={d.fabric} onChange={(e) => change({ fabric: e.target.value })}>
                  {["Cotton", "Silk", "Denim"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <Colour label="Base" value={d.base} change={(v) => change({ base: v }, "base")} />
              <Colour
                label="Contrast"
                value={d.accent}
                change={(v) => change({ accent: v }, "accent")}
              />
              <Colour label="Trim" value={d.trim} change={(v) => change({ trim: v }, "trim")} />
              {section("Pattern")}
              <div className="grid grid-cols-2 gap-1">
                {patterns.map((p) => (
                  <button
                    key={p}
                    aria-pressed={p === d.pattern}
                    onClick={() => change({ pattern: p })}
                  >
                    {p}
                  </button>
                ))}
              </div>
              {d.pattern === "Custom" && (
                <label className="at-row">
                  Motif
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void upload(e.target.files?.[0], true)}
                  />
                </label>
              )}
              {d.pattern !== "Solid" && (
                <>
                  {range("period", "Repeat", 24, 340)}
                  {range("ratio", "Coverage", 10, 90)}
                  {range("offset", "Offset", -200, 200)}
                  {range("angle", "Angle", -180, 180)}
                </>
              )}
            </>
          )}
          {tab === "Details" && (
            <>
              {section("Construction")}
              {isTop(d) && (
                <>
                  <label className="at-row">
                    Neckline
                    <select value={d.collar} onChange={(e) => change({ collar: e.target.value })}>
                      {["Crew", "V neck", "Polo", "Mandarin"].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  {["Polo", "Mandarin"].includes(d.collar) &&
                    range("collarSize", "Collar height", 0.55, 1.5, 0.05)}
                  {range("buttons", "Placket buttons", 0, 6)}
                  <label className="at-row">
                    Chest pocket
                    <input
                      type="checkbox"
                      checked={d.pocket}
                      onChange={() => change({ pocket: !d.pocket })}
                    />
                  </label>
                  <label className="at-row">
                    Dupatta
                    <input
                      type="checkbox"
                      checked={d.scarf}
                      onChange={() => change({ scarf: !d.scarf })}
                    />
                  </label>
                </>
              )}
              {range("hem", "Hem trim", 0, 110)}
              <Colour label="Trim" value={d.trim} change={(v) => change({ trim: v }, "trim")} />
              {section("Artwork")}
              <label className="at-row">
                Add logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void upload(e.target.files?.[0], false)}
                />
              </label>
              <button className="at-outline w-full" onClick={() => choose("Print area")}>
                <SquareDashed />
                Set print areas
              </button>
            </>
          )}
          {tab === "Layers" && (
            <>
              {tool !== "Rotate" && section(tool)}
              {tool === "Pen" && (
                <>
                  <p>{points.length} vertices</p>
                  <div className="flex flex-wrap">
                    <button
                      disabled={!points.length}
                      onClick={() => setPoints(points.slice(0, -1))}
                    >
                      Remove last
                    </button>
                    <button
                      disabled={points.length < 3}
                      className="at-primary"
                      onClick={() => closePath("Panel")}
                    >
                      Fill
                    </button>
                    <button disabled={points.length < 3} onClick={() => closePath("Cut")}>
                      Cut out
                    </button>
                  </div>
                </>
              )}
              {tool === "Brush" && (
                <>
                  <select
                    aria-label="Sculpt brush"
                    value={brush}
                    onChange={(e) => setBrush(e.target.value as Layer["brush"])}
                  >
                    {brushes.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                  <Slider label="Radius" min={25} max={280} value={radius} onChange={setRadius} />
                  <Slider label="Strength" min={5} max={100} value={power} onChange={setPower} />
                  <label className="at-row">
                    Mirror edits
                    <input type="checkbox" checked={mirror} onChange={() => setMirror(!mirror)} />
                  </label>
                </>
              )}
              {tool === "Print area" && (
                <select
                  aria-label="Print zone"
                  value={zone}
                  onChange={(e) => {
                    setZone(e.target.value as ZoneId);
                    face(e.target.value === "back" ? "back" : "front");
                  }}
                >
                  {ZONE_LIST.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.label}
                    </option>
                  ))}
                </select>
              )}
              {["Panel", "Pen", "Stitch", "Border"].includes(tool) && (
                <Colour label="Ink" value={ink} change={setInk} />
              )}
              {["Stitch", "Border"].includes(tool) && (
                <Slider label="Line width" min={2} max={80} value={size} onChange={setSize} />
              )}
              {section("Layer stack")}
              {[...d.layers].reverse().map((l, n) => {
                const i = d.layers.length - n - 1;
                return (
                  <div key={i} className={cn("at-layer", i === selected && "active")}>
                    <button
                      aria-label={l.hidden ? "Show" : "Hide"}
                      onClick={() => patchLayer(i, { hidden: !l.hidden })}
                    >
                      {l.hidden ? <EyeOff /> : <Eye />}
                    </button>
                    <button
                      className="min-w-0 flex-1"
                      onClick={() => {
                        setSelected(i);
                        setNode(0);
                        setTool("Rotate");
                        face(l.side);
                      }}
                    >
                      <span className="truncate">{l.name}</span>
                    </button>
                    <button
                      aria-label={l.locked ? "Unlock" : "Lock"}
                      onClick={() => patchLayer(i, { locked: !l.locked })}
                    >
                      {l.locked ? <Lock /> : <Unlock />}
                    </button>
                  </div>
                );
              })}
              <div className="at-layer text-muted">
                <Layers size={16} />
                {d.style} · {d.pattern}
                <Lock size={14} className="ml-auto" />
              </div>
              {active && !active.locked && (
                <>
                  {section("Selected layer")}
                  {editNodes && (
                    <>
                      <p className="text-xs text-muted">Drag a point to reshape this path.</p>
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            const list = active.points.slice(),
                              a = list[vertexIndex],
                              b = list[(vertexIndex + 1) % list.length];
                            list.splice(vertexIndex + 1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
                            patchLayer(selected, { points: list });
                            setNode(vertexIndex + 1);
                          }}
                        >
                          + Vertex
                        </button>
                        <button
                          disabled={active.points.length <= 3}
                          onClick={() =>
                            patchLayer(selected, {
                              points: active.points.filter((_, i) => i !== vertexIndex),
                            })
                          }
                        >
                          − Vertex
                        </button>
                      </div>
                    </>
                  )}

                  <input
                    aria-label="Layer name"
                    value={active.name}
                    onChange={(e) => patchLayer(selected, { name: e.target.value }, "layerName")}
                  />
                  {["Stitch", "Border", "Panel"].includes(active.kind) && (
                    <Colour
                      label="Colour"
                      value={active.color}
                      change={(v) => patchLayer(selected, { color: v }, "layerColor")}
                    />
                  )}
                  {active.kind === "Panel" && (
                    <Slider
                      label="Relief"
                      min={0}
                      max={18}
                      value={active.lift || 0}
                      onChange={(v) => patchLayer(selected, { lift: v }, "lift")}
                    />
                  )}
                  {active.kind === "Logo" &&
                    (["Left", "Top", "Width"] as const).map((label, i) => {
                      const [[x, y], [a, b]] = active.points;
                      return (
                        <Slider
                          key={i}
                          label={label}
                          min={i === 2 ? 10 : 0}
                          max={i === 2 ? 500 : 900}
                          value={Math.round([x, y, a - x][i])}
                          onChange={(v) =>
                            patchLayer(
                              selected,
                              {
                                points:
                                  i === 0
                                    ? [
                                        [v, y],
                                        [v + a - x, b],
                                      ]
                                    : i === 1
                                      ? [
                                          [x, v],
                                          [a, v + b - y],
                                        ]
                                      : [
                                          [x, y],
                                          [x + v, y + (v * (b - y)) / (a - x)],
                                        ],
                              },
                              label,
                            )
                          }
                        />
                      );
                    })}
                  <div className="flex gap-1">
                    <button
                      title="Raise"
                      disabled={selected === d.layers.length - 1}
                      onClick={() => reorder(selected, selected + 1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      title="Lower"
                      disabled={!selected}
                      onClick={() => reorder(selected, selected - 1)}
                    >
                      <ArrowDown />
                    </button>
                    <button
                      title="Duplicate"
                      onClick={() => add({ ...active, name: active.name + " copy" })}
                    >
                      <Copy />
                    </button>
                    <button
                      title="Delete layer"
                      onClick={() => {
                        change({ layers: d.layers.filter((_, i) => i !== selected) });
                        setSelected(-1);
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </>
              )}
            </>
          )}
          {section("Catalog")}
          <label className="at-row">
            Base price · ₹
            <input
              type="number"
              min={1}
              max={999999}
              value={d.price}
              onChange={(e) =>
                change(
                  { price: Math.max(1, Math.min(999999, Math.round(+e.target.value))) },
                  "price",
                )
              }
            />
          </label>
          <div className="flex gap-1">
            <button
              className="at-outline"
              onClick={() => {
                setNote("Preparing model…");
                void exportModel(d)
                  .then((data) => {
                    download(new Blob([data], { type: "model/gltf-binary" }), d.name + ".glb");
                    setNote("GLB exported.");
                  })
                  .catch(() => setNote("Export failed."));
              }}
            >
              <Download />
              GLB
            </button>
            <button
              className="at-outline"
              onClick={() => {
                setId("");
                setNote("Publish to create a separate style.");
              }}
            >
              <Plus />
              New copy
            </button>
          </div>
          {Object.keys(library).length > 0 && (
            <select
              aria-label="Open local design"
              className="mt-3 w-full"
              value=""
              onChange={(e) => load(library[e.target.value], e.target.value)}
            >
              <option value="" disabled>
                Open a local design
              </option>
              {Object.entries(library).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
          <button
            className="mt-2 at-outline w-full"
            onClick={() => {
              download(
                new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
                (d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "design") + ".json",
              );
              setNote("Add this JSON to src/catalog and rebuild to ship it to all shoppers.");
            }}
          >
            Export catalog design
          </button>
          {id && (
            <button
              className="mt-2 w-full text-stamp"
              onClick={() => {
                if (
                  !window.confirm(
                    "Remove this style from this browser’s storefront? The current design stays open.",
                  )
                )
                  return;
                const list = savedDesigns();
                delete list[id];
                localStorage.setItem("tz.catalog", JSON.stringify(list));
                localStorage.setItem("tz.atelier", JSON.stringify({ design: d, id: "" }));
                setId("");
                setLibrary(list);
                setNote("Removed from this browser’s catalog.");
              }}
            >
              Unpublish locally
            </button>
          )}
          <p className="mt-3 text-xs text-muted">
            Drafts and catalog changes stay in this browser. Switching foundations resets edits.
          </p>
          <a href="/credits.txt" className="text-xs text-muted underline">
            Base mesh by Tabbuso · CC BY 4.0
          </a>
        </aside>
      </div>
      {(note || id) && (
        <footer className="at-note">
          <span role="status">{note}</span>
          {id && (
            <Link to="/studio/$productId" params={{ productId: id }}>
              <Check size={16} />
              Customize published style →
            </Link>
          )}
        </footer>
      )}
    </main>
  );
}
