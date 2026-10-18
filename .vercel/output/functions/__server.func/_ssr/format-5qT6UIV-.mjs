import { i as __toESM } from "../_runtime.mjs";
import { q as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/format-5qT6UIV-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LAYOUT_H = 1060;
var STAMP = "#B12E26";
function paintGarment(input) {
	const { ctx, fit, view, color, dark } = input;
	const geom = geomFor(fit, view);
	const plates = platesFor(geom, view);
	ctx.clearRect(0, 0, 900, LAYOUT_H);
	drawShadow(ctx, geom);
	const shirt = shirtPath(geom);
	ctx.save();
	ctx.clip(shirt);
	ctx.fillStyle = bodyGradient(ctx, geom, color);
	ctx.fillRect(0, 0, 900, LAYOUT_H);
	drawForm(ctx, geom, color, dark);
	drawNoise(ctx);
	ctx.restore();
	drawSeams(ctx, geom, color);
	drawPrints(ctx, shirt, plates, input);
	ctx.save();
	ctx.clip(shirt);
	drawSheen(ctx, geom);
	ctx.restore();
	drawCollar(ctx, geom, color, view);
	drawCuffs(ctx, geom, color);
	if (view === "back") drawNeckLabel(ctx, geom, color, dark);
	if (input.guides) drawGuides(ctx, plates, input.activeZone);
	return plates;
}
function geomFor(fit, view) {
	const front = view === "front";
	if (fit === "heavy") return {
		neckL: 368,
		neckR: 532,
		neckY: front ? 158 : 146,
		neckDip: front ? 74 : 32,
		shL: 248,
		shR: 652,
		shY: 198,
		slOutL: 108,
		slOutR: 792,
		slOutY: 330,
		slBotL: 178,
		slBotR: 722,
		slBotY: 456,
		armL: 268,
		armR: 632,
		armY: 414,
		hemL: 252,
		hemR: 648,
		hemY: 948,
		hemDrop: 20
	};
	if (fit === "drop") return {
		neckL: 384,
		neckR: 516,
		neckY: front ? 172 : 156,
		neckDip: front ? 64 : 28,
		shL: 214,
		shR: 686,
		shY: 236,
		slOutL: 78,
		slOutR: 822,
		slOutY: 372,
		slBotL: 150,
		slBotR: 750,
		slBotY: 528,
		armL: 232,
		armR: 668,
		armY: 478,
		hemL: 206,
		hemR: 694,
		hemY: 996,
		hemDrop: 16
	};
	return {
		neckL: 378,
		neckR: 522,
		neckY: front ? 148 : 136,
		neckDip: front ? 86 : 34,
		shL: 270,
		shR: 630,
		shY: 176,
		slOutL: 136,
		slOutR: 764,
		slOutY: 292,
		slBotL: 198,
		slBotR: 702,
		slBotY: 408,
		armL: 292,
		armR: 608,
		armY: 376,
		hemL: 280,
		hemR: 620,
		hemY: 908,
		hemDrop: 26
	};
}
function platesFor(geom, view) {
	const torso = geom.armR - geom.armL;
	const top = geom.neckY + geom.neckDip + 16;
	const avail = geom.hemY - top - 70;
	if (view === "back") {
		const w = torso * .84;
		const h = Math.min(avail * .82, w * 1.05);
		return { back: {
			x: (geom.armL + geom.armR) / 2 - w / 2,
			y: top + 28,
			w,
			h
		} };
	}
	const chestW = torso * .68;
	const chestH = Math.min(avail * .52, chestW * .92);
	const sw = Math.min(112, (geom.armL - geom.slOutL) * .62);
	const sh = sw * .8;
	return {
		chest: {
			x: (geom.armL + geom.armR) / 2 - chestW / 2,
			y: top + 8,
			w: chestW,
			h: chestH
		},
		rightShoulder: {
			x: geom.slOutL + (geom.armL - geom.slOutL) * .28,
			y: geom.shY + 36,
			w: sw,
			h: sh
		},
		leftShoulder: {
			x: geom.slOutR - (geom.slOutR - geom.armR) * .28 - sw,
			y: geom.shY + 36,
			w: sw,
			h: sh
		}
	};
}
function shirtPath(geom) {
	const p = new Path2D();
	const cx = (geom.neckL + geom.neckR) / 2;
	p.moveTo(geom.neckL, geom.neckY);
	p.quadraticCurveTo((geom.neckL + geom.shL) / 2, geom.shY - 10, geom.shL, geom.shY);
	p.quadraticCurveTo(geom.slOutL + 40, geom.shY + 20, geom.slOutL, geom.slOutY);
	p.quadraticCurveTo(geom.slOutL - 8, (geom.slOutY + geom.slBotY) / 2 + 8, geom.slBotL, geom.slBotY);
	p.quadraticCurveTo((geom.slBotL + geom.armL) / 2, geom.slBotY - 16, geom.armL, geom.armY);
	p.lineTo(geom.hemL, geom.hemY);
	p.quadraticCurveTo(cx, geom.hemY + geom.hemDrop, geom.hemR, geom.hemY);
	p.lineTo(geom.armR, geom.armY);
	p.quadraticCurveTo((geom.slBotR + geom.armR) / 2, geom.slBotY - 16, geom.slBotR, geom.slBotY);
	p.quadraticCurveTo(geom.slOutR + 8, (geom.slOutY + geom.slBotY) / 2 + 8, geom.slOutR, geom.slOutY);
	p.quadraticCurveTo(geom.slOutR - 40, geom.shY + 20, geom.shR, geom.shY);
	p.quadraticCurveTo((geom.neckR + geom.shR) / 2, geom.shY - 10, geom.neckR, geom.neckY);
	p.quadraticCurveTo(cx, geom.neckY + geom.neckDip, geom.neckL, geom.neckY);
	p.closePath();
	return p;
}
function drawShadow(ctx, geom) {
	ctx.save();
	ctx.filter = "blur(18px)";
	ctx.fillStyle = "rgba(28, 25, 21, 0.16)";
	ctx.beginPath();
	ctx.ellipse((geom.hemL + geom.hemR) / 2, geom.hemY + 34, (geom.hemR - geom.hemL) * .42, 16, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function bodyGradient(ctx, geom, color) {
	const gradient = ctx.createLinearGradient(geom.hemL - 20, 0, geom.hemR + 20, 0);
	gradient.addColorStop(0, shade(color, -.18));
	gradient.addColorStop(.18, shade(color, -.05));
	gradient.addColorStop(.48, shade(color, .07));
	gradient.addColorStop(.8, shade(color, -.04));
	gradient.addColorStop(1, shade(color, -.2));
	return gradient;
}
function drawForm(ctx, geom, color, dark) {
	const cx = (geom.armL + geom.armR) / 2;
	const chestY = geom.neckY + geom.neckDip + 120;
	const glow = ctx.createRadialGradient(cx - 30, chestY, 20, cx, chestY + 40, 280);
	glow.addColorStop(0, dark ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.38)");
	glow.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = glow;
	ctx.fillRect(0, 0, 900, LAYOUT_H);
	ctx.save();
	ctx.globalCompositeOperation = "multiply";
	const lower = ctx.createLinearGradient(0, geom.armY, 0, geom.hemY + 40);
	lower.addColorStop(0, "rgba(255,255,255,1)");
	lower.addColorStop(1, shade(color, -.22));
	ctx.globalAlpha = .35;
	ctx.fillStyle = lower;
	ctx.fillRect(0, 0, 900, LAYOUT_H);
	ctx.restore();
	const armShade = (x) => {
		const radial = ctx.createRadialGradient(x, geom.armY - 10, 8, x, geom.armY, 90);
		radial.addColorStop(0, "rgba(0,0,0,0.22)");
		radial.addColorStop(1, "rgba(0,0,0,0)");
		ctx.fillStyle = radial;
		ctx.fillRect(x - 100, geom.armY - 80, 200, 180);
	};
	ctx.save();
	ctx.globalCompositeOperation = "multiply";
	armShade(geom.armL);
	armShade(geom.armR);
	ctx.restore();
}
var noiseCanvas = null;
function drawNoise(ctx) {
	if (!noiseCanvas) {
		noiseCanvas = document.createElement("canvas");
		noiseCanvas.width = 160;
		noiseCanvas.height = 160;
		const nctx = noiseCanvas.getContext("2d");
		if (!nctx) return;
		const pixels = nctx.createImageData(160, 160);
		for (let i = 0; i < pixels.data.length; i += 4) {
			const value = 90 + Math.random() * 110;
			pixels.data[i] = value;
			pixels.data[i + 1] = value;
			pixels.data[i + 2] = value;
			pixels.data[i + 3] = 55;
		}
		nctx.putImageData(pixels, 0, 0);
	}
	ctx.save();
	ctx.globalCompositeOperation = "overlay";
	ctx.globalAlpha = .22;
	const pattern = ctx.createPattern(noiseCanvas, "repeat");
	if (pattern) {
		ctx.fillStyle = pattern;
		ctx.fillRect(0, 0, 900, LAYOUT_H);
	}
	ctx.restore();
}
function drawSeams(ctx, geom, color) {
	ctx.save();
	ctx.strokeStyle = shade(color, -.28);
	ctx.globalAlpha = .35;
	ctx.lineWidth = 1;
	ctx.setLineDash([2, 4]);
	ctx.beginPath();
	ctx.moveTo(geom.neckL + 8, geom.neckY + 6);
	ctx.lineTo(geom.shL + 8, geom.shY + 4);
	ctx.moveTo(geom.neckR - 8, geom.neckY + 6);
	ctx.lineTo(geom.shR - 8, geom.shY + 4);
	ctx.moveTo(geom.armL, geom.armY + 8);
	ctx.lineTo(geom.hemL + 6, geom.hemY - 8);
	ctx.moveTo(geom.armR, geom.armY + 8);
	ctx.lineTo(geom.hemR - 6, geom.hemY - 8);
	ctx.stroke();
	ctx.restore();
}
function drawPrints(ctx, shirt, plates, input) {
	const order = input.view === "front" ? [
		"rightShoulder",
		"leftShoulder",
		"chest"
	] : ["back"];
	for (const id of order) {
		const plate = plates[id];
		const image = input.images[id];
		if (!plate || !image) continue;
		drawPlateImage(ctx, shirt, plate, image, input.slots[id], input.dark);
	}
}
function drawPlateImage(ctx, shirt, plate, image, slot, dark) {
	const iw = imageWidth(image);
	const ih = imageHeight(image);
	if (!iw || !ih) return;
	const base = slot.fit === "cover" ? Math.max(plate.w / iw, plate.h / ih) : Math.min(plate.w / iw, plate.h / ih);
	const dw = iw * base * slot.scale;
	const dh = ih * base * slot.scale;
	const cx = plate.x + plate.w / 2 + slot.ox * plate.w * .35;
	const cy = plate.y + plate.h / 2 + slot.oy * plate.h * .35;
	ctx.save();
	ctx.clip(shirt);
	clipRound(ctx, plate);
	ctx.translate(cx, cy);
	ctx.rotate(slot.rotate * Math.PI / 180);
	ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
	ctx.restore();
	ctx.save();
	ctx.clip(shirt);
	clipRound(ctx, plate);
	ctx.globalCompositeOperation = dark ? "soft-light" : "multiply";
	ctx.globalAlpha = dark ? .38 : .22;
	const bed = ctx.createLinearGradient(plate.x, plate.y, plate.x, plate.y + plate.h);
	bed.addColorStop(0, dark ? "rgba(255,255,255,0.65)" : "rgba(90,70,60,0.45)");
	bed.addColorStop(.5, "rgba(255,255,255,0.15)");
	bed.addColorStop(1, "rgba(40,30,24,0.55)");
	ctx.fillStyle = bed;
	ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
	ctx.restore();
}
function drawSheen(ctx, geom) {
	const cx = (geom.armL + geom.armR) / 2;
	const gradient = ctx.createRadialGradient(cx - 40, geom.neckY + 80, 10, cx, geom.neckY + 160, 340);
	gradient.addColorStop(0, "rgba(255,255,255,0.28)");
	gradient.addColorStop(1, "rgba(255,255,255,0)");
	ctx.globalCompositeOperation = "soft-light";
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 900, LAYOUT_H);
}
function drawCollar(ctx, geom, color, view) {
	const cx = (geom.neckL + geom.neckR) / 2;
	ctx.save();
	ctx.beginPath();
	ctx.moveTo(geom.neckL, geom.neckY);
	ctx.quadraticCurveTo(cx, geom.neckY + geom.neckDip, geom.neckR, geom.neckY);
	ctx.strokeStyle = shade(color, -.16);
	ctx.lineWidth = view === "front" ? 20 : 16;
	ctx.lineCap = "round";
	ctx.stroke();
	ctx.strokeStyle = shade(color, .16);
	ctx.lineWidth = 1.5;
	ctx.globalAlpha = .7;
	ctx.stroke();
	ctx.restore();
}
function drawCuffs(ctx, geom, color) {
	ctx.save();
	ctx.strokeStyle = shade(color, -.2);
	ctx.lineWidth = 8;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(geom.slOutL, geom.slOutY);
	ctx.quadraticCurveTo(geom.slOutL - 4, (geom.slOutY + geom.slBotY) / 2, geom.slBotL, geom.slBotY);
	ctx.moveTo(geom.slOutR, geom.slOutY);
	ctx.quadraticCurveTo(geom.slOutR + 4, (geom.slOutY + geom.slBotY) / 2, geom.slBotR, geom.slBotY);
	const cx = (geom.hemL + geom.hemR) / 2;
	ctx.moveTo(geom.hemL, geom.hemY);
	ctx.quadraticCurveTo(cx, geom.hemY + geom.hemDrop, geom.hemR, geom.hemY);
	ctx.stroke();
	ctx.restore();
}
function drawNeckLabel(ctx, geom, color, dark) {
	const w = 30;
	const h = 18;
	const x = (geom.neckL + geom.neckR) / 2 - w / 2;
	const y = geom.neckY + geom.neckDip + 10;
	ctx.save();
	ctx.fillStyle = dark ? shade(color, .22) : shade(color, -.08);
	ctx.fillRect(x, y, w, h);
	ctx.strokeStyle = shade(color, dark ? .4 : -.25);
	ctx.lineWidth = 1;
	ctx.strokeRect(x, y, w, h);
	ctx.restore();
}
var GUIDE_LABEL = {
	chest: "Chest",
	leftShoulder: "Left shoulder",
	rightShoulder: "Right shoulder",
	back: "Back"
};
function drawGuides(ctx, plates, active) {
	for (const [id, plate] of Object.entries(plates)) {
		const on = id === active;
		ctx.save();
		ctx.beginPath();
		ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 12);
		ctx.strokeStyle = "rgba(255,252,248,0.92)";
		ctx.lineWidth = on ? 4 : 3;
		ctx.setLineDash(on ? [] : [5, 5]);
		ctx.stroke();
		ctx.strokeStyle = STAMP;
		ctx.globalAlpha = on ? 1 : .75;
		ctx.lineWidth = on ? 1.75 : 1.25;
		ctx.stroke();
		ctx.setLineDash([]);
		ctx.globalAlpha = 1;
		ctx.font = "600 13px Outfit, sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "bottom";
		const label = GUIDE_LABEL[id];
		const tx = plate.x + plate.w / 2;
		const ty = plate.y - 6;
		ctx.lineWidth = 4;
		ctx.strokeStyle = "rgba(243,238,230,0.92)";
		ctx.strokeText(label, tx, ty);
		ctx.fillStyle = STAMP;
		ctx.fillText(label, tx, ty);
		ctx.restore();
	}
}
function clipRound(ctx, plate) {
	ctx.beginPath();
	ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 12);
	ctx.clip();
}
function imageWidth(source) {
	if (source instanceof HTMLImageElement) return source.naturalWidth || source.width;
	if (source instanceof HTMLVideoElement) return source.videoWidth;
	if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.width;
	if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.width;
	return 0;
}
function imageHeight(source) {
	if (source instanceof HTMLImageElement) return source.naturalHeight || source.height;
	if (source instanceof HTMLVideoElement) return source.videoHeight;
	if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.height;
	if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.height;
	return 0;
}
function shade(hex, amount) {
	const [r, g, b] = hexToRgb(hex);
	const target = amount < 0 ? 0 : 255;
	const t = Math.min(1, Math.abs(amount));
	const mix = (channel) => Math.round(channel + (target - channel) * t);
	return rgbToHex(mix(r), mix(g), mix(b));
}
function hexToRgb(hex) {
	const clean = hex.replace("#", "");
	return [
		Number.parseInt(clean.slice(0, 2), 16),
		Number.parseInt(clean.slice(2, 4), 16),
		Number.parseInt(clean.slice(4, 6), 16)
	];
}
function rgbToHex(r, g, b) {
	const channel = (value) => Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0");
	return `#${channel(r)}${channel(g)}${channel(b)}`;
}
var cache = /* @__PURE__ */ new Map();
async function compressImage(file) {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Could not read that image.");
	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	if (await canvasHasTransparency(canvas)) return canvas.toDataURL("image/png");
	return canvas.toDataURL("image/jpeg", .88);
}
async function canvasHasTransparency(canvas) {
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return false;
	const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
	for (let i = 3; i < data.length; i += 64) if (data[i] < 250) return true;
	return false;
}
function loadDisplayImage(sourceUrl, knockout) {
	const key = `${knockout ? "k" : "r"}:${sourceUrl.length}:${sourceUrl.slice(0, 48)}:${sourceUrl.slice(-24)}`;
	const existing = cache.get(key);
	if (existing) return existing;
	const pending = decodeImage(sourceUrl).then((image) => knockout ? whiteKnockout(image) : image).catch((error) => {
		cache.delete(key);
		throw error;
	});
	cache.set(key, pending);
	return pending;
}
function decodeImage(src) {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(/* @__PURE__ */ new Error("Could not read that image."));
		image.src = src;
	});
}
async function bundledSample(url) {
	const response = await fetch(url);
	if (!response.ok) throw new Error("Sample failed to load.");
	const blob = await response.blob();
	const bitmap = await createImageBitmap(blob);
	const canvas = document.createElement("canvas");
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("Sample failed to load.");
	ctx.drawImage(bitmap, 0, 0);
	bitmap.close();
	cornerKnockout(ctx, canvas.width, canvas.height);
	return canvas.toDataURL("image/png");
}
function cornerKnockout(ctx, width, height) {
	const image = ctx.getImageData(0, 0, width, height);
	const { data } = image;
	const points = [
		[2, 2],
		[width - 3, 2],
		[2, height - 3],
		[width - 3, height - 3]
	];
	let r = 0;
	let g = 0;
	let b = 0;
	for (const [x, y] of points) {
		const index = (y * width + x) * 4;
		r += data[index];
		g += data[index + 1];
		b += data[index + 2];
	}
	r /= points.length;
	g /= points.length;
	b /= points.length;
	for (let i = 0; i < data.length; i += 4) {
		const dist = Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b);
		if (dist < 34) data[i + 3] = 0;
		else if (dist < 68) data[i + 3] = Math.min(data[i + 3], Math.round((dist - 34) / 34 * 255));
	}
	ctx.putImageData(image, 0, 0);
}
function whiteKnockout(image) {
	const width = sourceWidth(image);
	const height = sourceHeight(image);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return canvas;
	ctx.drawImage(image, 0, 0, width, height);
	const pixels = ctx.getImageData(0, 0, width, height);
	const { data } = pixels;
	for (let i = 0; i < data.length; i += 4) {
		const sat = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
		const lum = data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722;
		if (lum > 244 && sat < 14) data[i + 3] = 0;
		else if (lum > 226 && sat < 26) {
			const fade = (244 - lum) / 18;
			data[i + 3] = Math.min(data[i + 3], Math.round(Math.max(0, fade) * 255));
		}
	}
	ctx.putImageData(pixels, 0, 0);
	return canvas;
}
function sourceWidth(source) {
	if (source instanceof HTMLImageElement) return source.naturalWidth || source.width;
	if (source instanceof HTMLVideoElement) return source.videoWidth;
	if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.width;
	if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.width;
	return 0;
}
function sourceHeight(source) {
	if (source instanceof HTMLImageElement) return source.naturalHeight || source.height;
	if (source instanceof HTMLVideoElement) return source.videoHeight;
	if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source.height;
	if (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas) return source.height;
	return 0;
}
async function makeSunPrint() {
	const canvas = document.createElement("canvas");
	canvas.width = 800;
	canvas.height = 800;
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	ctx.fillStyle = "#B12E26";
	for (let i = 0; i < 20; i += 1) {
		ctx.save();
		ctx.translate(400, 400);
		ctx.rotate(i * Math.PI / 10);
		ctx.beginPath();
		ctx.moveTo(-20, -128);
		ctx.lineTo(0, -348);
		ctx.lineTo(20, -128);
		ctx.closePath();
		ctx.fill();
		ctx.restore();
	}
	ctx.beginPath();
	ctx.arc(400, 400, 112, 0, Math.PI * 2);
	ctx.fill();
	ctx.globalCompositeOperation = "destination-out";
	ctx.beginPath();
	ctx.arc(400, 400, 46, 0, Math.PI * 2);
	ctx.fill();
	return canvas.toDataURL("image/png");
}
async function makeMarkPrint() {
	await document.fonts.load("600 280px Fraunces");
	const canvas = document.createElement("canvas");
	canvas.width = 640;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	ctx.strokeStyle = "#1C1915";
	ctx.lineWidth = 26;
	ctx.beginPath();
	ctx.arc(320, 320, 268, 0, Math.PI * 2);
	ctx.stroke();
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(320, 320, 228, 0, Math.PI * 2);
	ctx.stroke();
	ctx.fillStyle = "#1C1915";
	ctx.font = "600 300px Fraunces, Georgia, serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("Z", 320, 338);
	return canvas.toDataURL("image/png");
}
var ZONE_LIST = [
	{
		id: "chest",
		label: "Chest",
		hint: "Center chest plate",
		price: 249,
		view: "front"
	},
	{
		id: "leftShoulder",
		label: "Left shoulder",
		hint: "Wearer's left",
		price: 149,
		view: "front"
	},
	{
		id: "rightShoulder",
		label: "Right shoulder",
		hint: "Wearer's right",
		price: 149,
		view: "front"
	},
	{
		id: "back",
		label: "Back",
		hint: "Full back plate",
		price: 299,
		view: "back"
	}
];
var SIZES = [
	"XS",
	"S",
	"M",
	"L",
	"XL",
	"XXL"
];
function emptySlot() {
	return {
		sourceUrl: null,
		fileName: null,
		knockout: false,
		fit: "contain",
		scale: 1,
		rotate: 0,
		ox: 0,
		oy: 0
	};
}
function emptySlots() {
	return {
		chest: emptySlot(),
		leftShoulder: emptySlot(),
		rightShoulder: emptySlot(),
		back: emptySlot()
	};
}
var HIT_ORDER = {
	front: [
		"chest",
		"leftShoulder",
		"rightShoulder"
	],
	back: ["back"]
};
function GarmentStage({ color, dark, fit, view, slots, guides, activeZone, interactive = false, label, onSelectZone, onAdjust }) {
	const canvasRef = (0, import_react.useRef)(null);
	const platesRef = (0, import_react.useRef)({});
	const imagesRef = (0, import_react.useRef)({});
	const dragRef = (0, import_react.useRef)(null);
	const [tick, setTick] = (0, import_react.useState)(0);
	const sourceKey = ZONE_LIST.map((zone) => {
		const slot = slots[zone.id];
		return `${zone.id}:${slot.knockout ? 1 : 0}:${slot.sourceUrl ?? ""}`;
	}).join("|");
	(0, import_react.useEffect)(() => {
		let cancel = false;
		Promise.all(ZONE_LIST.map(async (zone) => {
			const slot = slots[zone.id];
			if (!slot.sourceUrl) return [zone.id, null];
			try {
				const image = await loadDisplayImage(slot.sourceUrl, slot.knockout);
				return [zone.id, image];
			} catch {
				return [zone.id, null];
			}
		})).then((pairs) => {
			if (cancel) return;
			const next = {};
			for (const [id, image] of pairs) next[id] = image;
			imagesRef.current = next;
			setTick((value) => value + 1);
		});
		return () => {
			cancel = true;
		};
	}, [sourceKey]);
	(0, import_react.useLayoutEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = Math.round(900 * dpr);
		const height = Math.round(LAYOUT_H * dpr);
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
		}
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
			slots,
			guides,
			activeZone
		});
	}, [
		activeZone,
		color,
		dark,
		fit,
		guides,
		slots,
		tick,
		view
	]);
	function toPoint(event) {
		const rect = event.currentTarget.getBoundingClientRect();
		return {
			x: (event.clientX - rect.left) / rect.width * 900,
			y: (event.clientY - rect.top) / rect.height * LAYOUT_H
		};
	}
	function hitPlate(x, y) {
		for (const id of HIT_ORDER[view]) {
			const plate = platesRef.current[id];
			if (!plate) continue;
			if (x >= plate.x && x <= plate.x + plate.w && y >= plate.y && y <= plate.y + plate.h) return id;
		}
		return null;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: canvasRef,
		width: 900,
		height: LAYOUT_H,
		role: "img",
		"aria-label": label,
		className: interactive ? "garment-frame touch-none cursor-grab active:cursor-grabbing" : "garment-frame",
		onPointerDown: (event) => {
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
				plate
			};
		},
		onPointerMove: (event) => {
			const drag = dragRef.current;
			if (!drag) return;
			const point = toPoint(event);
			const ox = clamp(drag.ox + (point.x - drag.x) / (drag.plate.w * .35), -1, 1);
			const oy = clamp(drag.oy + (point.y - drag.y) / (drag.plate.h * .35), -1, 1);
			onAdjust?.(drag.id, {
				ox,
				oy
			});
		},
		onPointerUp: () => {
			dragRef.current = null;
		},
		onPointerCancel: () => {
			dragRef.current = null;
		}
	});
}
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
function SiteHeader() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "flex items-center gap-2.5 text-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-8 place-items-center rounded-md bg-stamp text-xs font-semibold tracking-wide text-on-stamp",
					"aria-hidden": "true",
					children: "TZ"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-display text-xl leading-none",
					children: ["Tee ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "italic",
						children: "Zees"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex items-center gap-2 text-sm font-medium",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/#blanks",
					className: "hidden h-11 items-center px-3 text-muted sm:flex",
					children: "Blanks"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/studio/$productId",
					params: { productId: "heavy-street" },
					className: "inline-flex h-11 items-center rounded-xl bg-ink px-4 text-card",
					children: "Start a tee"
				})]
			})]
		})
	});
}
var COLORS = [
	{
		id: "white",
		name: "Optical white",
		hex: "#F3EFE6",
		dark: false
	},
	{
		id: "black",
		name: "Ink black",
		hex: "#1A1B1E",
		dark: true
	},
	{
		id: "navy",
		name: "Washed navy",
		hex: "#2A3548",
		dark: true
	},
	{
		id: "clay",
		name: "Kiln clay",
		hex: "#C45B45",
		dark: false
	},
	{
		id: "sage",
		name: "Studio sage",
		hex: "#6E8B74",
		dark: false
	}
];
var PRODUCTS = [
	{
		id: "everyday-crew",
		name: "Everyday Crew",
		fit: "classic",
		gsm: 180,
		fabric: "Combed cotton",
		basePrice: 599,
		defaultColorId: "white",
		summary: "Regular body, set-in sleeve. The blank you actually wear every week."
	},
	{
		id: "heavy-street",
		name: "Heavy Street",
		fit: "heavy",
		gsm: 240,
		fabric: "Heavy cotton",
		basePrice: 849,
		defaultColorId: "black",
		summary: "Boxy and dense. A chest print sits on it without the shirt going limp."
	},
	{
		id: "drop-studio",
		name: "Drop Studio",
		fit: "drop",
		gsm: 220,
		fabric: "Cotton jersey",
		basePrice: 799,
		defaultColorId: "navy",
		summary: "Oversized, shoulder dropped. The blank for a full back poster."
	}
];
function getProduct(id) {
	return PRODUCTS.find((product) => product.id === id);
}
function getColor(id) {
	return COLORS.find((color) => color.id === id) ?? COLORS[0];
}
var inr = new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	maximumFractionDigits: 0
});
function formatInr(value) {
	return inr.format(value);
}
//#endregion
export { makeSunPrint as _, SIZES as a, bundledSample as c, emptySlots as d, formatInr as f, makeMarkPrint as g, loadDisplayImage as h, PRODUCTS as i, compressImage as l, getProduct as m, GarmentStage as n, SiteHeader as o, getColor as p, LAYOUT_H as r, ZONE_LIST as s, COLORS as t, emptySlot as u, paintGarment as v };
