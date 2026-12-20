import { settle } from "./drape";
import * as T from "three";
import { fetchMesh, type Pose } from "./mesh";
import { fabric, path } from "./fabric";
import { isTop, type Design, type Layer } from "./design";

type XYZ = [number, number, number];
let source: ReturnType<typeof fetchMesh> | undefined;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const tau = Math.PI * 2;
function grid(cols: number, rows: number, fn: (u: number, v: number) => XYZ) {
  const points = [],
    faces = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      points.push(...fn(j / cols, i / rows));
      const k = i * (cols + 1) + j;
      if (i && j) faces.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setIndex(faces);
  geo.userData.stride = cols + 1;
  return geo;
}
async function shirt(d: Design) {
  const { vertices, indices, count } = await (source ??= fetchMesh().catch((e) => {
    source = undefined;
    throw e;
  }));
  const xyz = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const j = i * 9,
      x = -vertices[j] / 64,
      y = vertices[j + 2] / 64,
      z = vertices[j + 1] / 64 + 45;
    const sleeve = clamp((Math.abs(x) - 176) / 46) * clamp((285 - y) / 120) * clamp((y + 20) / 60);
    const hem = clamp((95 - y) / 400);
    const neck = clamp((92 - Math.abs(x)) / 85) * clamp((y - 170) / 70) * clamp(z / 33);
    const drop = d.collar === "V neck" ? 100 : d.collar === "Polo" ? 47 : 0;
    xyz[i * 3] = x * (d.width + d.flare * hem * hem) + Math.sign(x) * sleeve * 30 * (d.sleeve - 1);
    xyz[i * 3 + 1] =
      y -
      hem * 610 * (d.length - 1) -
      sleeve * (d.sleeve - 1) * 150 -
      clamp((Math.abs(x) - 98) / 110) * clamp((y + 40) / 100) * d.drop -
      neck * drop;
    xyz[i * 3 + 2] =
      z * (1 + d.flare * hem * hem * 0.65) + Math.sin(x * 0.085) * hem * d.drape * 0.14;
    const ao = 0.28 + (0.72 * vertices[j + 8]) / 32767;
    rgb.fill(ao, i * 3, i * 3 + 3);
  }
  const reverse = new Uint32Array(indices);
  for (let i = 0; i < reverse.length; i += 3) {
    reverse[i] = indices[i + 2];
    reverse[i + 2] = indices[i];
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(xyz, 3));
  g.setAttribute("color", new T.BufferAttribute(rgb, 3));
  g.setIndex(new T.BufferAttribute(reverse, 1));
  return g;
}
function construct(d: Design, group: T.Group) {
  function piece(g: T.BufferGeometry, x = 0, y = 0, z = 0, color = d.trim) {
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ side: T.DoubleSide, color, roughness: 0.8 }),
    );
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  const cloth = (g: T.BufferGeometry, x = 0, y = 0, z = 0) => {
    const mesh = piece(g, x, y, z);
    mesh.name = "fabric";
    return mesh;
  };
  const set = d.style.endsWith("set") || d.style === "Saree";
  const waist = set ? (d.style === "Kurta set" ? -340 : -30) : 300;
  if (["Lehenga", "Lehenga set", "Saree"].includes(d.style)) {
    cloth(
      grid(160, 90, (u, v) => {
        const a = u * tau,
          r =
            (145 +
              v * (80 + 130 * d.flare) +
              Math.sin(a * d.pleats + v * 0.4) * d.drape * 0.6 * (0.15 + v)) *
            d.width;
        return [
          Math.sin(a) * r,
          waist - 615 * v * d.length ** (set ? 0 : 1) + 6 * v * Math.sin(a * 5),
          Math.cos(a) * r * 0.64,
        ];
      }),
    );
  }
  if (["Patiala", "Churidar", "Palazzo", "Kurta set"].includes(d.style)) {
    for (const side of [-1, 1])
      cloth(
        grid(100, 100, (u, v) => {
          const a = u * tau,
            patiala = d.style === "Patiala",
            palazzo = d.style === "Palazzo";
          const pleat =
            Math.sin(a * Math.round(d.pleats * 0.5) + v * 4) *
            d.drape *
            0.32 *
            clamp(v * 12) *
            clamp((1 - v) * 12);
          const cuff = clamp((v - 0.75) * 5);
          const r =
            (palazzo
              ? 92 + v * 40
              : patiala
                ? 94 + 63 * Math.sin(v * 3.4) - 45 * cuff
                : 105 - 65 * clamp(v * 1.5) + cuff * 5 * Math.sin(125 * v)) +
            pleat * (1 - cuff * 0.8);
          return [
            (side * (76 + v * 30) + Math.sin(a) * r) * d.width,
            waist - v * (set ? 535 : 660 * d.length) + Math.sin(a * 4) * pleat * 0.35,
            Math.cos(a) * r,
          ];
        }),
      );
  }
  if (d.scarf || d.style === "Dupatta" || d.style === "Saree") {
    const flat = d.style === "Dupatta",
      sari = d.style === "Saree";
    const scarf = grid(52, 80, (u, v) => {
      const x = (u - 0.5) * (flat ? 390 * d.width : sari ? 238 : 152);
      return [
        x +
          (flat ? 0 : sari ? 128 - 208 * Math.min(v * 1.65, 1) + 40 * v : 163) +
          d.drape * 0.7 * Math.sin(6 * v + u),
        (flat ? 345 : sari ? 302 : 307) -
          v * (flat ? 690 * d.length : sari ? 840 : 890) +
          16 * Math.cos(3 * u),
        (flat ? 0 : sari ? 80 + Math.min(v * 310, 105) : 90 + Math.min(v * 240, 70)) +
          Math.cos(u * d.pleats + v * 2) * d.drape * 0.47 +
          v * 25,
      ];
    });
    settle(scarf, 52, 80, d.gravity);
    cloth(scarf).userData.scarf = true;
  }
  if (!isTop(d)) return;
  const w = d.width;
  if (["Polo", "Mandarin"].includes(d.collar)) {
    const polo = d.collar === "Polo",
      h = 46 * d.collarSize;
    piece(
      grid(90, 10, (u, v) => {
        const a = 0.23 + u * (tau - 0.46),
          s = Math.sin(a),
          c = Math.cos(a);
        return [s * (87 + v * 6) * w, 300 - c * 33 + v * h - 12, c * (78 + v * 6) - 14];
      }),
    );
    if (polo)
      for (const side of [-1, 1]) {
        piece(
          grid(40, 18, (u, v) => {
            const a = 0.21 + u * (Math.PI - 0.21),
              s = Math.sin(a),
              c = Math.cos(a);
            const tip = Math.max(0, 1 - u * 3);
            return [
              side * (s * (92 + v * 17) + v * tip * 48) * w,
              287 - c * 33 + h - v * (h + 18 + tip * 46) + Math.sin(v * Math.PI) * 6,
              c * (87 + v * 20) - 12 + v * tip * 11,
            ];
          }),
        );
      }
  }
  if (d.buttons) {
    const end = 228 - d.buttons * 36;
    piece(
      grid(6, 32, (u, v) => {
        const y = 258 - (258 - end) * v;
        return [(u - 0.5) * 40, y, Math.min(126, 60 + (260 - y) * 0.41)];
      }),
      0,
      0,
      0,
      d.accent,
    );
    for (let i = 0; i < d.buttons; i++) {
      const y = 220 - 36 * i;
      piece(
        new T.SphereGeometry(6, 16, 10),
        0,
        y,
        Math.min(126, 60 + (260 - y) * 0.41) + 3,
      ).scale.z = 0.45;
    }
  }
  if (d.pocket) {
    piece(
      grid(18, 18, (u, v) => [
        w * (44 + u * 92),
        136 - v * 108 + v * Math.abs(u - 0.5) * 25,
        118 + v * 15 + Math.sin(u * Math.PI) * 6,
      ]),
      0,
      0,
      0,
      d.accent,
    );
  }
}
function brush(
  pos: T.BufferAttribute | T.InterleavedBufferAttribute,
  l: Layer,
  original: Float32Array,
) {
  const sign = l.side === "front" ? 1 : -1;
  const [[x, y], [ex, ey]] = l.points;
  const radius = l.size,
    power = l.strength / 100;
  for (const mirror of l.mirror ? [1, -1] : [1]) {
    const sx = sign * mirror;
    const cx = (x - 450) * sx,
      cy = 530 - y;
    let avg = 0,
      n = 0;
    for (let i = 0; i < pos.count; i++) {
      if (
        pos.getZ(i) * sign > 0 &&
        (pos.getX(i) - cx) ** 2 + (pos.getY(i) - cy) ** 2 < radius ** 2
      ) {
        avg += pos.getZ(i);
        n++;
      }
    }
    if (!n) continue;
    avg /= n;
    for (let i = 0; i < pos.count; i++) {
      let a = pos.getX(i),
        b = pos.getY(i),
        c = pos.getZ(i);
      if (c * sign < 0 && l.brush !== "Extend") continue;
      const dist = ((a - cx) ** 2 + (b - cy) ** 2) / (radius * radius);
      if (dist >= 1) continue;
      const t = (1 - dist) ** 2 * power;
      switch (l.brush) {
        case "Grab":
        case "Extend":
          a += (ex - x) * t * sx;
          b -= (ey - y) * t;
          break;
        case "Inflate":
        case "Deflate":
          c += (l.brush === "Inflate" ? 1 : -1) * sign * t * radius * 0.5;
          break;
        case "Smooth":
        case "Flatten":
          c += (avg - c) * t * (l.brush === "Smooth" ? 0.4 : 1);
          break;
        case "Pinch":
          a += (cx - a) * t * 0.8;
          b += (cy - b) * t * 0.8;
          break;
        case "Restore":
          a += (original[i * 3] - a) * t;
          b += (original[i * 3 + 1] - b) * t;
          c += (original[i * 3 + 2] - c) * t;
          break;
      }
      pos.setXYZ(i, a, b, c);
    }
  }
}
function cutMask(d: Design, side: string, raised = false) {
  const cuts = d.layers.filter(
    (l) =>
      l.side === side && (raised ? l.kind === "Panel" && l.lift : l.kind === "Cut") && !l.hidden,
  );
  if (!cuts.length) return;
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 1060;
  const ctx = c.getContext("2d")!;
  for (const l of cuts) {
    path(ctx, l.points);
    ctx.fillStyle = raised ? "rgb(" + l.lift + ",0,0)" : "black";
    ctx.fill();
  }
  return ctx.getImageData(0, 0, 900, 1060).data;
}
async function build(d: Design, base: string, art?: Uint8ClampedArray) {
  const group = new T.Group();
  if (isTop(d)) {
    const g = await shirt(d);
    if (d.style === "Lehenga set" || d.style === "Saree") {
      const pos = g.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y < 100) pos.setY(i, 100 + (y - 100) * 0.36);
      }
    }
    const m = new T.Mesh(g);
    m.name = "fabric";
    group.add(m);
  }
  construct(d, group);
  const bounds = new T.Box3().setFromObject(group),
    center = bounds.getCenter(new T.Vector3()),
    size = bounds.getSize(new T.Vector3());
  const scale = Math.min(814 / size.x, 905 / size.y);
  const masks = [cutMask(d, "front"), cutMask(d, "back")];
  const lifts = [cutMask(d, "front", true), cutMask(d, "back", true)];
  const textures = await Promise.all(
    (["front", "back"] as const).map(async (side) => {
      const t = new T.CanvasTexture(await fabric(d, side, base, art));
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }),
  );
  for (const obj of group.children) {
    const mesh = obj as T.Mesh<T.BufferGeometry, T.Material | T.Material[]>;
    const g = mesh.geometry;
    mesh.updateMatrix();
    g.applyMatrix4(mesh.matrix);
    mesh.position.set(0, 0, 0);
    mesh.scale.setScalar(1);
    g.translate(-center.x, -center.y, -center.z);
    g.scale(scale, scale, scale);
    if (mesh.name !== "fabric") {
      g.computeVertexNormals();
      continue;
    }
    g.computeBoundingBox();
    const bottom = g.boundingBox!.min.y;
    const pos = g.getAttribute("position"),
      original = new Float32Array(pos.array);
    const idx = g.index!.array;
    const uv = new Float32Array(pos.count * 2);
    const front: number[] = [],
      back: number[] = [],
      trim: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = 0.5 + pos.getX(i) / 900;
      uv[i * 2 + 1] = 0.5 + pos.getY(i) / 1060;
      const side = pos.getZ(i) < 0 ? -1 : 1;
      const lift =
        lifts[Number(side < 0)]?.[
          (Math.round(450 + side * pos.getX(i)) + 900 * Math.round(530 - pos.getY(i))) * 4
        ];
      if (lift) pos.setZ(i, pos.getZ(i) + side * lift);
    }
    for (const l of d.layers) if (!l.hidden && l.kind === "Brush") brush(pos, l, original);
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i],
        b = idx[i + 1],
        c = idx[i + 2];
      const y = (original[a * 3 + 1] + original[b * 3 + 1] + original[c * 3 + 1]) / 3,
        z = (original[a * 3 + 2] + original[b * 3 + 2] + original[c * 3 + 2]) / 3;
      const rear = !mesh.userData.scarf && z < 0,
        mask = masks[Number(rear)];
      if (
        mask &&
        [a, b, c].every(
          (i) =>
            mask[
              (Math.round(450 + (rear ? -1 : 1) * original[i * 3]) +
                900 * Math.round(530 - original[i * 3 + 1])) *
                4 +
                3
            ] === 255,
        )
      )
        continue;
      if (d.slit && y < bottom + d.slit && Math.abs(z) < 12) continue;
      const edge = mesh.userData.scarf && Math.min(a % 53, 52 - (a % 53)) < 2;
      const hemY = g.userData.stride
        ? g.boundingBox!.max.y -
          ((g.boundingBox!.max.y - bottom) * Math.floor(a / g.userData.stride)) /
            (pos.count / g.userData.stride - 1)
        : y;
      const list = d.hem && (hemY < bottom + d.hem || edge) ? trim : rear ? back : front;
      if (d.style === "Dupatta" && list !== trim) {
        front.push(c, b, a);
        back.push(a, b, c);
      } else list.push(a, b, c);
    }
    g.setIndex(front.concat(back, trim));
    g.clearGroups();
    g.addGroup(0, front.length, 0);
    g.addGroup(front.length, back.length, 1);
    g.addGroup(front.length + back.length, trim.length, 2);
    g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    if (d.style === "Dupatta") {
      const normal = g.getAttribute("normal");
      for (let i = 0; i < pos.count; i++) normal.setXYZ(i, 0, 0, 1);
    }
    const mats = textures.map((map, i) => {
      if (i === 1) {
        map.wrapS = T.RepeatWrapping;
        map.repeat.x = -1;
        map.offset.x = 1;
      }
      return new T.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        side: d.style === "Dupatta" ? T.FrontSide : T.DoubleSide,
        roughness: d.fabric === "Silk" ? 0.42 : d.fabric === "Denim" ? 0.94 : 0.81,
        vertexColors: !!g.getAttribute("color"),
      });
    });
    mats.push(
      new T.MeshStandardMaterial({
        color: d.trim,
        side: T.DoubleSide,
        metalness: 0.25,
        roughness: 0.6,
      }),
    );
    mesh.material = mats;
  }
  group.userData = {
    credit:
      "Tshirt by Tabbuso, CC BY 4.0, https://sketchfab.com/3d-models/tshirt-5a21282b2e454d1696547148f617d3d0. Adapted for Tee Zees.",
  };
  return group;
}
let gpu: T.WebGLRenderer | undefined;
let cached: { design: Design; base: string; art?: Uint8ClampedArray; group: T.Group } | undefined;
function free(group: T.Group) {
  group.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.geometry.dispose();
      for (const mat of [obj.material].flat()) {
        mat.map?.dispose();
        mat.dispose();
      }
    }
  });
}
export async function renderDesign(
  ctx: CanvasRenderingContext2D,
  d: Design,
  pose: Pose,
  base = d.base,
  art?: Uint8ClampedArray,
  wire = false,
) {
  if (!cached || cached.design !== d || cached.base !== base || cached.art !== art) {
    const group = await build(d, base, art);
    if (cached) free(cached.group);
    cached = { design: d, base, art, group };
  }
  const group = cached.group;
  gpu ??= new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  const w = pose.moving ? 450 : 900;
  if (gpu.domElement.width !== w) gpu.setSize(w, (w * 1060) / 900, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-450, 450, 530, -530, 1, 3500);
  camera.position.z = 1800;
  group.rotation.set(-pose.pitch, pose.yaw, pose.roll, "ZXY");
  group.scale.setScalar(1);
  const box = new T.Box3().setFromObject(group, true);
  group.scale.setScalar(
    Math.min(1, 440 / Math.max(box.max.x, -box.min.x), 515 / Math.max(box.max.y, -box.min.y)),
  );
  group.traverse((obj) => {
    if (obj instanceof T.Mesh) for (const m of [obj.material].flat()) m.wireframe = wire;
  });
  const key = new T.DirectionalLight(0xfff9ee, 2.12);
  key.position.set(-4, 6, 6);
  const rim = new T.DirectionalLight(0xe6eeff, 1.4);
  rim.position.set(4, 4, -3);
  scene.add(group, key, rim, new T.HemisphereLight(0xfffbf6, 0xe2dfdc, 1.63));
  gpu.render(scene, camera);
  ctx.save();
  ctx.shadowColor = "#351d102c";
  ctx.shadowOffsetY = pose.moving ? 0 : 15;
  ctx.shadowBlur = pose.moving ? 0 : 22;
  ctx.drawImage(gpu.domElement, 0, 0, 900, 1060);
  ctx.restore();
}
export async function exportModel(d: Design) {
  const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");
  const group = await build(d, d.base);
  group.scale.setScalar(0.0008);
  try {
    return (await new GLTFExporter().parseAsync(group, { binary: true })) as ArrayBuffer;
  } finally {
    free(group);
  }
}
