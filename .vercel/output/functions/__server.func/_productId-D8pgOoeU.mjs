import { i as __toESM } from "./_runtime.mjs";
import { q as require_react, x as require_jsx_runtime, y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { a as Download, i as Minus, o as ArrowLeft, r as Plus, t as Upload } from "./_libs/lucide-react.mjs";
import { n as Route } from "./_ssr/router-CXFuU0xg.mjs";
import { _ as makeSunPrint, a as SIZES, c as bundledSample, d as emptySlots, f as formatInr, g as makeMarkPrint, h as loadDisplayImage, l as compressImage, m as getProduct, n as GarmentStage, o as SiteHeader, p as getColor, r as LAYOUT_H, s as ZONE_LIST, t as COLORS, u as emptySlot, v as paintGarment } from "./_ssr/format-5qT6UIV-.mjs";
import { t as clsx } from "./_libs/clsx.mjs";
import { t as twMerge } from "./_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_productId-D8pgOoeU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function Button({ variant = "primary", className, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn("inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-[scale,background-color,border-color] duration-150 ease-out active:not-disabled:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40", variant === "primary" && "bg-stamp text-on-stamp", variant === "ink" && "bg-ink text-card", variant === "line" && "border border-line bg-card text-ink", variant === "ghost" && "bg-transparent text-ink", className),
		...props
	});
}
var DB_NAME = "tee-zees";
var STORE = "drafts";
function openDb() {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);
		request.onupgradeneeded = () => {
			if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error ?? /* @__PURE__ */ new Error("Could not open drafts."));
	});
}
function createDraft(productId) {
	return {
		v: 1,
		productId,
		colorId: getProduct(productId)?.defaultColorId ?? "white",
		size: "M",
		qty: 1,
		slots: emptySlots(),
		customer: {
			name: "",
			phone: "",
			city: "",
			note: ""
		}
	};
}
function isSize(value) {
	return typeof value === "string" && SIZES.includes(value);
}
function normalizeDraft(value, productId) {
	const base = createDraft(productId);
	if (!value || typeof value !== "object") return base;
	const raw = value;
	if (raw.v !== 1 || raw.productId !== productId) return base;
	const slots = emptySlots();
	for (const zone of ZONE_LIST) {
		const incoming = raw.slots?.[zone.id];
		if (incoming && typeof incoming === "object") slots[zone.id] = {
			...emptySlot(),
			...incoming,
			sourceUrl: typeof incoming.sourceUrl === "string" ? incoming.sourceUrl : null,
			fileName: typeof incoming.fileName === "string" ? incoming.fileName : null,
			scale: clamp(incoming.scale, .7, 1.6, 1),
			rotate: clamp(incoming.rotate, -180, 180, 0),
			ox: clamp(incoming.ox, -1, 1, 0),
			oy: clamp(incoming.oy, -1, 1, 0),
			fit: incoming.fit === "cover" ? "cover" : "contain",
			knockout: Boolean(incoming.knockout)
		};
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
			note: raw.customer?.note ?? ""
		}
	};
}
function clamp(value, min, max, fallback) {
	const number = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(number)) return fallback;
	return Math.min(max, Math.max(min, number));
}
async function loadDraft(productId) {
	try {
		const db = await openDb();
		const raw = await new Promise((resolve, reject) => {
			const request = db.transaction(STORE, "readonly").objectStore(STORE).get(productId);
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
		db.close();
		return normalizeDraft(raw, productId);
	} catch {
		return createDraft(productId);
	}
}
async function saveDraft(draft) {
	try {
		const db = await openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE, "readwrite");
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.objectStore(STORE).put(draft, draft.productId);
		});
		db.close();
	} catch {}
}
function quote(product, draft) {
	const lines = [{
		id: "base",
		label: product.name,
		amount: product.basePrice
	}];
	let printCount = 0;
	for (const zone of ZONE_LIST) {
		const placed = Boolean(draft.slots[zone.id].sourceUrl);
		if (placed) printCount += 1;
		lines.push({
			id: zone.id,
			label: placed ? `${zone.label} print` : zone.label,
			amount: placed ? zone.price : null
		});
	}
	const unit = lines.reduce((sum, line) => sum + (line.amount ?? 0), 0);
	return {
		lines,
		unit,
		total: unit * clampQty(draft.qty),
		printCount
	};
}
function clampQty(qty) {
	if (!Number.isFinite(qty)) return 1;
	return Math.min(8, Math.max(1, Math.round(qty)));
}
var ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeOrderCode() {
	let code = "TZ-";
	for (let i = 0; i < 4; i += 1) code += ALPHA[Math.floor(Math.random() * 32)];
	return code;
}
function buildOrderMessage(product, draft, code, total) {
	const color = getColor(draft.colorId);
	const prints = ZONE_LIST.map((zone) => {
		const slot = draft.slots[zone.id];
		const name = slot.sourceUrl ? slot.fileName ?? "custom image" : "no print";
		return `• ${zone.label}: ${name}`;
	});
	const customer = draft.customer;
	const lines = [
		`Tee Zees order ${code}`,
		"",
		`Garment: ${product.name} · ${color.name}`,
		`Size: ${draft.size} · Qty: ${clampQty(draft.qty)}`,
		`Total: ${formatInr(total)}`,
		"",
		"Prints:",
		...prints,
		"",
		`Name: ${customer.name.trim()}`,
		`Phone: ${customer.phone.trim()}`,
		`City: ${customer.city.trim()}`
	];
	if (customer.note.trim()) lines.push(`Note: ${customer.note.trim()}`);
	lines.push("", `Please send a UPI request for ${formatInr(total)}. I will share the proof image in this chat. Please wait for my yes before printing.`);
	return lines.join("\n");
}
function whatsappHref(message) {
	const text = encodeURIComponent(message);
	const phone = "".replace(/\D/g, "");
	if (phone) return `https://wa.me/${phone}?text=${text}`;
	return `https://api.whatsapp.com/send?text=${text}`;
}
function placedFileName(draft, id) {
	const slot = draft.slots[id];
	if (!slot.sourceUrl) return "No print";
	return slot.fileName ?? "Custom image";
}
async function renderProofSheet(product, draft, code, total) {
	await document.fonts.load("600 28px Fraunces");
	const images = {};
	await Promise.all(ZONE_LIST.map(async (zone) => {
		const slot = draft.slots[zone.id];
		images[zone.id] = slot.sourceUrl ? await loadDisplayImage(slot.sourceUrl, slot.knockout) : null;
	}));
	const color = getColor(draft.colorId);
	const sheet = document.createElement("canvas");
	sheet.width = 1800;
	sheet.height = 1120;
	const ctx = sheet.getContext("2d");
	if (!ctx) return sheet;
	ctx.fillStyle = "#F3EEE6";
	ctx.fillRect(0, 0, sheet.width, sheet.height);
	const front = renderView(product, draft, color.hex, color.dark, "front", images);
	const back = renderView(product, draft, color.hex, color.dark, "back", images);
	const scale = 860 / LAYOUT_H;
	const dw = 900 * scale;
	const dh = LAYOUT_H * scale;
	ctx.drawImage(front, 70, 70, dw, dh);
	ctx.drawImage(back, sheet.width - dw - 70, 70, dw, dh);
	ctx.fillStyle = "#1C1915";
	ctx.font = "600 28px Fraunces, Georgia, serif";
	ctx.textAlign = "left";
	ctx.fillText("Tee Zees", 70, 1040);
	ctx.font = "500 22px Outfit, sans-serif";
	ctx.fillText(`${code}  ·  ${product.name}  ·  ${color.name}  ·  ${draft.size}  ·  ${formatInr(total)}`, 280, 1036);
	ctx.font = "600 16px Outfit, sans-serif";
	ctx.fillStyle = "#564F47";
	ctx.textAlign = "center";
	ctx.fillText("FRONT", 70 + dw / 2, 56);
	ctx.fillText("BACK", sheet.width - 70 - dw / 2, 56);
	return sheet;
}
function renderView(product, draft, color, dark, view, images) {
	const canvas = document.createElement("canvas");
	canvas.width = 900;
	canvas.height = LAYOUT_H;
	const ctx = canvas.getContext("2d");
	if (!ctx) return canvas;
	ctx.fillStyle = "#E6DED0";
	ctx.fillRect(0, 0, 900, LAYOUT_H);
	paintGarment({
		ctx,
		fit: product.fit,
		view,
		color,
		dark,
		images,
		slots: draft.slots,
		guides: false,
		activeZone: null
	});
	return canvas;
}
function downloadCanvas(canvas, filename) {
	const link = document.createElement("a");
	link.href = canvas.toDataURL("image/png");
	link.download = filename;
	link.click();
}
var SAMPLES = [
	{
		id: "sun",
		name: "Sun"
	},
	{
		id: "mark",
		name: "Mark"
	},
	{
		id: "hills",
		name: "Hills"
	}
];
function StudioPage() {
	const { productId } = Route.useParams();
	const product = getProduct(productId);
	if (!product) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-lg px-4 py-20 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl",
				children: "That blank isn’t in the rack."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-6 inline-flex h-12 items-center text-sm font-semibold text-stamp",
				children: "Back to the blanks"
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, { productId: product.id }, product.id);
}
function Studio({ productId }) {
	const product = getProduct(productId);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [step, setStep] = (0, import_react.useState)("build");
	const [view, setView] = (0, import_react.useState)("front");
	const [activeZone, setActiveZone] = (0, import_react.useState)("chest");
	const [guides, setGuides] = (0, import_react.useState)(true);
	const [orderCode, setOrderCode] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [fieldErrors, setFieldErrors] = (0, import_react.useState)({});
	const [armClear, setArmClear] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const fileRef = (0, import_react.useRef)(null);
	const uploadTarget = (0, import_react.useRef)("chest");
	(0, import_react.useEffect)(() => {
		let live = true;
		loadDraft(product.id).then((saved) => {
			if (live) setDraft(saved);
		});
		return () => {
			live = false;
		};
	}, [product.id]);
	(0, import_react.useEffect)(() => {
		if (!draft) return;
		const timer = window.setTimeout(() => {
			saveDraft(draft);
		}, 300);
		return () => window.clearTimeout(timer);
	}, [draft]);
	if (!draft) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-6xl px-4 py-8 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Opening ",
					product.name,
					"…"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "stage-well mt-4 h-96" })]
		})]
	});
	const color = getColor(draft.colorId);
	const pricing = quote(product, draft);
	const active = ZONE_LIST.find((zone) => zone.id === activeZone) ?? ZONE_LIST[0];
	function patch(next) {
		setDraft((current) => current ? {
			...current,
			...next
		} : current);
	}
	function patchSlot(id, slotPatch) {
		setDraft((current) => {
			if (!current) return current;
			return {
				...current,
				slots: {
					...current.slots,
					[id]: {
						...current.slots[id],
						...slotPatch
					}
				}
			};
		});
	}
	function selectZone(id) {
		setActiveZone(id);
		const zone = ZONE_LIST.find((item) => item.id === id);
		if (zone) setView(zone.view);
		setError("");
	}
	async function onFile(file, zoneId) {
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setError("Use a PNG, JPG, or WebP.");
			return;
		}
		if (file.size > 12582912) {
			setError("That file is over 12 MB. Export a smaller image.");
			return;
		}
		setError("");
		try {
			patchSlot(zoneId, {
				sourceUrl: await compressImage(file),
				fileName: file.name,
				knockout: false
			});
			selectZone(zoneId);
		} catch {
			setError("Couldn’t read that image. Try another file.");
		}
	}
	async function applySample(sampleId) {
		setBusy("sample");
		setError("");
		try {
			const sourceUrl = sampleId === "sun" ? await makeSunPrint() : sampleId === "mark" ? await makeMarkPrint() : await bundledSample("/samples/hills.jpg");
			const name = SAMPLES.find((sample) => sample.id === sampleId)?.name ?? "Sample";
			patchSlot(activeZone, {
				sourceUrl,
				fileName: name,
				knockout: false,
				fit: "contain",
				scale: active.view === "front" && active.id !== "chest" ? .92 : 1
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
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen pb-28 lg:pb-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "inline-flex h-11 items-center gap-1.5 text-sm font-medium text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Blanks"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-xl leading-none",
								children: product.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-muted",
								children: [
									product.gsm,
									" GSM · ",
									step === "build" ? "Building" : "Proof"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xl tabular-nums",
							children: formatInr(pricing.total)
						})
					]
				})
			}),
			step === "build" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "lg:col-span-7",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "stage-well p-3 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex rounded-xl bg-card p-1",
									children: ["front", "back"].map((side) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-pressed": view === side,
										onClick: () => setView(side),
										className: cn("h-10 rounded-lg px-4 text-sm font-semibold", view === side ? "bg-ink text-card" : "text-muted"),
										children: side === "front" ? "Front" : "Back"
									}, side))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": guides,
									onClick: () => setGuides((value) => !value),
									className: cn("h-10 rounded-lg px-3 text-sm font-semibold", guides ? "bg-stamp-soft text-stamp" : "text-muted"),
									children: guides ? "Plates on" : "Plates off"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-auto max-w-md",
								onDragOver: (event) => event.preventDefault(),
								onDrop: (event) => {
									event.preventDefault();
									const file = event.dataTransfer.files[0];
									onFile(file, activeZone);
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GarmentStage, {
									color: color.hex,
									dark: color.dark,
									fit: product.fit,
									view,
									slots: draft.slots,
									guides,
									activeZone,
									interactive: true,
									label: `${product.name} in ${color.name}, ${view} view`,
									onSelectZone: selectZone,
									onAdjust: (id, placement) => patchSlot(id, placement)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-center text-sm text-muted",
								children: [
									"Drag a print inside its plate. Drop a file to fill ",
									active.label.toLowerCase(),
									"."
								]
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "flex flex-col gap-5 lg:col-span-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-2xl border border-line bg-card p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-semibold",
									children: "Colour"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 flex flex-wrap gap-2",
									children: COLORS.map((swatch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": swatch.name,
										"aria-pressed": draft.colorId === swatch.id,
										onClick: () => patch({ colorId: swatch.id }),
										className: cn("size-11 rounded-full border", draft.colorId === swatch.id ? "border-ink ring-2 ring-ink ring-offset-2 ring-offset-card" : "border-line"),
										style: { backgroundColor: swatch.hex }
									}, swatch.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-muted",
									children: color.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-5 text-sm font-semibold",
									children: "Size"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 grid grid-cols-6 gap-1",
									children: SIZES.map((size) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-pressed": draft.size === size,
										onClick: () => patch({ size }),
										className: cn("h-11 rounded-lg text-sm font-semibold", draft.size === size ? "bg-ink text-card" : "bg-paper-deep text-ink"),
										children: size
									}, size))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: "Same price from XS to XXL."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-sm font-semibold",
										children: "Quantity"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "Fewer",
												onClick: () => patch({ qty: clampQty(draft.qty - 1) }),
												className: "grid size-11 place-items-center rounded-lg bg-paper-deep",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
													className: "size-4",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-6 text-center font-semibold tabular-nums",
												children: draft.qty
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "More",
												onClick: () => patch({ qty: clampQty(draft.qty + 1) }),
												className: "grid size-11 place-items-center rounded-lg bg-paper-deep",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
													className: "size-4",
													"aria-hidden": "true"
												})
											})
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							className: "rounded-2xl border border-line bg-card p-2",
							children: ZONE_LIST.map((zone) => {
								const slot = draft.slots[zone.id];
								const open = zone.id === activeZone;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: cn("rounded-xl", open && "bg-stamp-soft"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": open,
										onClick: () => selectZone(zone.id),
										className: "flex w-full items-center gap-3 px-3 py-3 text-left",
										children: [
											slot.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: slot.sourceUrl,
												alt: "",
												className: "media-edge size-12 rounded-lg object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "grid size-12 place-items-center rounded-lg bg-paper text-muted",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
													className: "size-4",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block font-medium",
													children: zone.label
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block truncate text-sm text-muted",
													children: slot.sourceUrl ? slot.fileName ?? "Custom image" : zone.hint
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm tabular-nums",
												children: slot.sourceUrl ? formatInr(zone.price) : "—"
											})
										]
									}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-3 pb-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													variant: "ink",
													className: "h-11",
													onClick: () => {
														uploadTarget.current = zone.id;
														fileRef.current?.click();
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
														className: "size-4",
														"aria-hidden": "true"
													}), slot.sourceUrl ? "Replace" : "Upload"]
												}), slot.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "line",
													className: "h-11",
													onClick: () => patchSlot(zone.id, emptySlot()),
													children: "Remove"
												}) : null]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-medium",
													children: "Studio samples"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-2 flex gap-2",
													children: SAMPLES.map((sample) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: busy === "sample",
														onClick: () => void applySample(sample.id),
														className: "h-11 rounded-lg border border-line bg-card px-3 text-sm font-semibold disabled:opacity-40",
														children: sample.name
													}, sample.id))
												})]
											}),
											slot.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 space-y-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex rounded-xl bg-card p-1",
														children: [["contain", "Fit"], ["cover", "Fill"]].map(([mode, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															"aria-pressed": slot.fit === mode,
															onClick: () => patchSlot(zone.id, { fit: mode }),
															className: cn("h-10 flex-1 rounded-lg text-sm font-semibold", slot.fit === mode ? "bg-ink text-card" : "text-muted"),
															children: label
														}, mode))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "block text-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "flex justify-between",
															children: ["Scale ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "tabular-nums",
																children: slot.scale.toFixed(2)
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "range",
															min: .7,
															max: 1.6,
															step: .01,
															value: slot.scale,
															onChange: (event) => patchSlot(zone.id, { scale: Number(event.target.value) })
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "block text-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "flex justify-between",
															children: ["Rotate ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "tabular-nums",
																children: [Math.round(slot.rotate), "°"]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "range",
															min: -180,
															max: 180,
															step: 1,
															value: slot.rotate,
															onChange: (event) => patchSlot(zone.id, { rotate: Number(event.target.value) })
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-3 text-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "checkbox",
															className: "size-5 accent-stamp",
															checked: slot.knockout,
															onChange: (event) => patchSlot(zone.id, { knockout: event.target.checked })
														}), "Knock out white background"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "text-sm font-semibold text-stamp",
														onClick: () => patchSlot(zone.id, {
															scale: 1,
															rotate: 0,
															ox: 0,
															oy: 0,
															fit: "contain"
														}),
														children: "Center this plate"
													})
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-3 text-sm text-muted",
												children: "PNG with transparency prints cleanest. JPEGs can knock out a white backdrop."
											})
										]
									}) : null]
								}, zone.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
							pricing,
							qty: draft.qty
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-stamp",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden items-center justify-between gap-3 lg:flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm font-semibold text-muted",
								onClick: () => {
									if (!armClear) {
										setArmClear(true);
										return;
									}
									patch({ slots: {
										chest: emptySlot(),
										leftShoulder: emptySlot(),
										rightShoulder: emptySlot(),
										back: emptySlot()
									} });
									setArmClear(false);
								},
								children: armClear ? "Confirm clear" : "Clear prints"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: finish,
								disabled: pricing.printCount === 0,
								children: "Finish building"
							})]
						})
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Proof, {
				productId: product.id,
				draft,
				orderCode,
				busy: busy === "proof" || busy === "buy",
				fieldErrors,
				onBack: () => setStep("build"),
				onCustomer: (customer) => patch({ customer }),
				onSaveProof: async () => {
					setBusy("proof");
					try {
						downloadCanvas(await renderProofSheet(product, draft, orderCode, pricing.total), `tee-zees-${orderCode}.png`);
					} finally {
						setBusy(null);
					}
				},
				onBuy: async () => {
					const nextErrors = validate(draft);
					setFieldErrors(nextErrors);
					if (Object.keys(nextErrors).length > 0) return;
					const message = buildOrderMessage(product, draft, orderCode, pricing.total);
					window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
					setBusy("buy");
					try {
						downloadCanvas(await renderProofSheet(product, draft, orderCode, pricing.total), `tee-zees-${orderCode}.png`);
					} finally {
						setBusy(null);
					}
				}
			}),
			step === "build" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card px-4 py-3 lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: ["Total · qty ", draft.qty]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xl tabular-nums",
						children: formatInr(pricing.total)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: finish,
						disabled: pricing.printCount === 0,
						children: "Finish building"
					})]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				className: "sr-only",
				onChange: (event) => {
					const file = event.target.files?.[0];
					onFile(file, uploadTarget.current);
					event.target.value = "";
				}
			})
		]
	});
}
function PriceCard({ pricing, qty }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "This build"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2 text-sm",
				children: pricing.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: line.amount == null ? "text-muted" : "",
						children: line.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums",
						children: line.amount == null ? "—" : formatInr(line.amount)
					})]
				}, line.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex justify-between border-t border-line pt-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Qty ", qty] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-2xl tabular-nums",
					children: formatInr(pricing.total)
				})]
			})
		]
	});
}
function Proof({ productId, draft, orderCode, busy, fieldErrors, onBack, onCustomer, onSaveProof, onBuy }) {
	const product = getProduct(productId);
	const color = getColor(draft.colorId);
	const pricing = quote(product, draft);
	const customer = draft.customer;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "grid gap-4 sm:grid-cols-2 lg:col-span-7",
			children: ["front", "back"].map((side) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
				className: "stage-well p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
					className: "mb-2 text-center text-sm font-semibold",
					children: [side === "front" ? "Front" : "Back", side === "back" && !draft.slots.back.sourceUrl ? " · no print" : ""]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GarmentStage, {
					color: color.hex,
					dark: color.dark,
					fit: product.fit,
					view: side,
					slots: draft.slots,
					guides: false,
					activeZone: null,
					label: `${side} proof of ${product.name}`
				})]
			}, side))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-4 lg:col-span-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onBack,
						className: "inline-flex h-11 items-center gap-1.5 text-sm font-medium text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "size-4",
							"aria-hidden": "true"
						}), "Keep editing"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl",
						children: "Your proof"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							product.name,
							" · ",
							color.name,
							" · size ",
							draft.size,
							" · order ",
							orderCode
						]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line border-y border-line text-sm",
					children: ZONE_LIST.map((zone) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-4 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: zone.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-muted",
							children: placedFileName(draft, zone.id)
						})]
					}, zone.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
					pricing,
					qty: draft.qty
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "grid gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						onBuy();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Name",
							value: customer.name,
							error: fieldErrors.name,
							onChange: (name) => onCustomer({
								...customer,
								name
							}),
							autoComplete: "name"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Phone",
							value: customer.phone,
							error: fieldErrors.phone,
							onChange: (phone) => onCustomer({
								...customer,
								phone
							}),
							autoComplete: "tel",
							inputMode: "tel"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "City",
							value: customer.city,
							error: fieldErrors.city,
							onChange: (city) => onCustomer({
								...customer,
								city
							}),
							autoComplete: "address-level2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: "Note"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: customer.note,
								onChange: (event) => onCustomer({
									...customer,
									note: event.target.value
								}),
								rows: 3,
								className: "mt-1 w-full rounded-xl border border-line bg-card px-3 py-2 text-ink",
								placeholder: "Sleeve preference, deadline, anything we should know"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Buy opens WhatsApp with this order written out. We send the UPI request in that chat. Attach the proof image that downloads with the button — nothing is printed until you confirm."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "submit",
								disabled: busy,
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsAppMark, {}), busy ? "Opening…" : "Buy on WhatsApp"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "line",
								disabled: busy,
								onClick: () => void onSaveProof(),
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "size-4",
									"aria-hidden": "true"
								}), "Save proof"]
							})]
						})
					]
				})
			]
		})]
	});
}
function Field({ label, value, onChange, error, autoComplete, inputMode }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-medium",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value,
				autoComplete,
				inputMode,
				onChange: (event) => onChange(event.target.value),
				className: "mt-1 h-12 w-full rounded-xl border border-line bg-card px-3 text-ink",
				"aria-invalid": Boolean(error)
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-stamp",
				children: error
			}) : null
		]
	});
}
function validate(draft) {
	const errors = {};
	if (draft.customer.name.trim().length < 2) errors.name = "Add the name for the order.";
	if (draft.customer.phone.replace(/\D/g, "").length < 10) errors.phone = "Add a phone we can reach on WhatsApp.";
	if (draft.customer.city.trim().length < 2) errors.city = "Add a city for delivery.";
	return errors;
}
function WhatsAppMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		className: "size-4",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "currentColor",
			d: "M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10.1 10.1 0 0 0 4.65 1.12h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 14.16c-.24.68-1.4 1.3-1.94 1.34-.5.04-1.12.06-1.81-.11-.41-.1-.95-.31-1.64-.6-2.88-1.24-4.76-4.14-4.9-4.33-.14-.2-1.16-1.54-1.16-2.94 0-1.4.73-2.08.99-2.37.26-.28.57-.35.76-.35h.55c.17 0 .41-.07.64.49.24.58.81 2 .88 2.14.07.15.12.32.02.51-.09.2-.14.32-.28.49-.14.17-.29.38-.42.51-.14.14-.28.29-.12.56.16.27.7 1.16 1.51 1.88 1.04.92 1.91 1.21 2.18 1.35.27.13.43.11.59-.07.16-.17.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.13.44.2.51.31.06.11.06.66-.18 1.34Z"
		})
	});
}
//#endregion
export { StudioPage as component };
