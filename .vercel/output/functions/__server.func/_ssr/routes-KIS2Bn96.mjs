import { i as __toESM } from "../_runtime.mjs";
import { q as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as makeSunPrint, c as bundledSample, d as emptySlots, f as formatInr, g as makeMarkPrint, i as PRODUCTS, n as GarmentStage, o as SiteHeader, s as ZONE_LIST, t as COLORS } from "./format-5qT6UIV-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-KIS2Bn96.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Blanks, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plates, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Close, {})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-lg text-ink",
						children: ["Tee ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "italic",
							children: "Zees"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Made to order. Proof first, then UPI on WhatsApp." })]
				})
			})
		]
	});
}
function Hero() {
	const [view, setView] = (0, import_react.useState)("front");
	const [slots, setSlots] = (0, import_react.useState)(emptySlots);
	const heavy = PRODUCTS[1];
	const color = COLORS.find((item) => item.id === "black") ?? COLORS[0];
	(0, import_react.useEffect)(() => {
		let live = true;
		(async () => {
			const [sun, mark, hills] = await Promise.all([
				makeSunPrint(),
				makeMarkPrint(),
				bundledSample("/samples/hills.jpg")
			]);
			if (!live) return;
			setSlots((current) => ({
				...current,
				chest: filled(current.chest, sun, "Sun"),
				leftShoulder: filled(current.leftShoulder, mark, "Mark", .92),
				rightShoulder: filled(current.rightShoulder, mark, "Mark", .92),
				back: filled(current.back, hills, "Hills")
			}));
		})();
		return () => {
			live = false;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold tracking-wide text-stamp",
					children: "Print studio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-display text-5xl leading-none text-ink sm:text-6xl",
					children: "See the tee before you pay for it."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 max-w-xl text-lg text-muted",
					children: "Pick a blank. Drop images on the chest, both shoulders, and the back. Tee Zees overlaps your file on that shirt — a proof, not a mockup guess — then you finish the order on WhatsApp with UPI."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/studio/$productId",
						params: { productId: heavy.id },
						className: "inline-flex h-12 items-center rounded-xl bg-stamp px-5 text-sm font-semibold text-on-stamp",
						children: "Start on Heavy Street"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "#blanks",
						className: "inline-flex h-12 items-center rounded-xl border border-line bg-card px-5 text-sm font-semibold",
						children: "See the blanks"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm text-muted",
							children: "Blanks from"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-display text-2xl tabular-nums",
							children: formatInr(599)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm text-muted",
							children: "Print plates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-display text-2xl",
							children: "4"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm text-muted",
							children: "Payment"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-display text-2xl",
							children: "UPI"
						})] })
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lg:col-span-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "stage-well px-4 pb-5 pt-4 sm:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "Live composite · Ink black"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex rounded-xl bg-card p-1",
							children: ["front", "back"].map((side) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": view === side,
								onClick: () => setView(side),
								className: view === side ? "h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-card" : "h-10 rounded-lg px-4 text-sm font-semibold text-muted",
								children: side === "front" ? "Front" : "Back"
							}, side))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GarmentStage, {
							color: color.hex,
							dark: color.dark,
							fit: heavy.fit,
							view,
							slots,
							guides: false,
							activeZone: null,
							label: "Sample Heavy Street tee with studio prints composited on the shirt"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-center text-sm text-muted",
						children: "Your image sits in the plate. The shirt’s shading stays on top of the ink."
					})
				]
			})
		})]
	});
}
function filled(slot, sourceUrl, fileName, scale = 1, fit = "contain") {
	return {
		...slot,
		sourceUrl,
		fileName,
		scale,
		fit,
		knockout: false
	};
}
function Blanks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "blanks",
		className: "mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-4xl",
				children: "The blanks"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted",
				children: "Three cuts, five colours, one price from XS to XXL. The builder uses the same shirt you just picked — colour and all — when it makes the proof."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-8 grid gap-4 lg:grid-cols-3",
			children: PRODUCTS.map((product) => {
				const color = COLORS.find((item) => item.id === product.defaultColorId) ?? COLORS[0];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/studio/$productId",
					params: { productId: product.id },
					className: "flex flex-col overflow-hidden rounded-2xl border border-line bg-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-paper-deep px-8 pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GarmentStage, {
							color: color.hex,
							dark: color.dark,
							fit: product.fit,
							view: "front",
							slots: emptySlots(),
							guides: false,
							activeZone: null,
							label: `${product.name} in ${color.name}`
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col gap-3 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-2xl leading-none",
									children: product.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-xl tabular-nums",
									children: formatInr(product.basePrice)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: product.summary
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									product.gsm,
									" GSM · ",
									product.fabric
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-auto flex items-center justify-between pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex gap-1.5",
									"aria-hidden": "true",
									children: COLORS.map((swatch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "size-3.5 rounded-full border border-line",
										style: { backgroundColor: swatch.hex }
									}, swatch.id))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold text-stamp",
									children: "Build this"
								})]
							})
						]
					})]
				}, product.id);
			})
		})]
	});
}
function Plates() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-4xl",
					children: "Four plates"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-muted",
					children: "Left and right mean the wearer’s shoulders — the same way a printer lays the film. Empty plates are free. You only pay for a print you actually place."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 divide-y divide-line border-y border-line",
					children: ZONE_LIST.map((zone) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-baseline justify-between gap-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: zone.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block text-sm text-muted",
							children: zone.hint
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: formatInr(zone.price)
						})]
					}, zone.id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "stage-well px-6 py-4 lg:col-span-7",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto max-w-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GarmentStage, {
					color: "#F3EFE6",
					dark: false,
					fit: "classic",
					view: "front",
					slots: emptySlots(),
					guides: true,
					activeZone: "chest",
					label: "Front of a white tee with the chest and shoulder print plates marked"
				})
			})
		})]
	});
}
function Close() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-4xl",
			children: "How the order closes"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "mt-8 grid gap-4 md:grid-cols-3",
			children: [
				{
					n: "01",
					title: "Build the proof",
					body: "Upload to any plate. Drag, scale, and rotate until the composite looks like the shirt you want."
				},
				{
					n: "02",
					title: "Read the total",
					body: "Blank plus only the plates you used. Save a front-and-back proof before you leave the page."
				},
				{
					n: "03",
					title: "Pay in the chat",
					body: "Buy opens WhatsApp with the order written out. We send a UPI request there. Nothing is printed until you say yes."
				}
			].map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-2xl border border-line bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl text-stamp",
						children: step.n
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-3 text-lg font-semibold",
						children: step.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: step.body
					})
				]
			}, step.n))
		})]
	});
}
//#endregion
export { Home as component };
