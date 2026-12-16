import type { ShirtView } from "./types";

export const W = 900,
  H = 1060;
const stride = 9;

export async function fetchMesh(path = "/tshirt.mesh.gz") {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Model unavailable");
  const data = await response.arrayBuffer();
  const buffer =
    new Uint8Array(data)[0] === 31
      ? await new Response(
          new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer()
      : data;
  const count = new Uint32Array(buffer, 0, 1)[0];
  const vertices = new Int16Array(buffer, 4, count * stride);
  const indices = new Int32Array(buffer.slice(4 + vertices.byteLength));
  for (let i = 1; i < indices.length; i++) indices[i] += indices[i - 1];
  return { count, vertices, indices };
}

export type Pose = { yaw: number; pitch: number; roll: number; moving: boolean };

// Orient positions and normals in camera space. Keep the artwork in garment
// coordinates, with front and back in separate halves of the print atlas.
function project(
  { count, vertices, indices }: Awaited<ReturnType<typeof fetchMesh>>,
  pose: Pose,
  width: number,
  height: number,
) {
  const { yaw, pitch, roll, moving } = pose;
  const scale = moving ? 0.5 : 1;
  const w = W * scale,
    h = H * scale;
  const cyaw = Math.cos(yaw),
    syaw = Math.sin(yaw);
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const cr = Math.cos(roll),
    sr = Math.sin(roll);
  const xx = cr * cyaw + sr * sp * syaw,
    xy = -sr * cp,
    xz = cr * syaw - sr * sp * cyaw;
  const yx = sr * cyaw - cr * sp * syaw,
    yy = cr * cp,
    yz = sr * syaw + cr * sp * cyaw;
  const zx = -cp * syaw,
    zy = -sp,
    zz = cp * cyaw;
  const x = new Float32Array(count),
    y = x.slice(),
    z = x.slice(),
    u = x.slice(),
    v = x.slice(),
    light = x.slice();
  const back = new Uint8Array(count),
    panel = new Uint8Array(count);
  let extent = 1;
  for (let i = 0; i < count; i++) {
    const j = i * stride;
    const px = -vertices[j] / 64,
      py = vertices[j + 2] / 64,
      pz = vertices[j + 1] / 64 + 45;
    const dx = px * width,
      dy = py * height;
    x[i] = 1.4 * (xx * dx + xy * dy + xz * pz);
    y[i] = -1.4 * (yx * dx + yy * dy + yz * pz);
    z[i] = zx * dx + zy * dy + zz * pz;
    extent = Math.max(extent, Math.abs(x[i]) / 441, Math.abs(y[i]) / 505);
    const a = -vertices[j + 5] / 32767,
      b = vertices[j + 7] / 32767,
      c = vertices[j + 6] / 32767;
    const nx = xx * a + xy * b + xz * c,
      ny = yx * a + yy * b + yz * c,
      nz = zx * a + zy * b + zz * c;
    const ao = vertices[j + 8] / 32767;
    const key = Math.max(0, -0.52 * nx + 0.62 * ny + 0.59 * nz);
    light[i] =
      (0.55 + 0.54 * key + 0.15 * Math.max(0, nz) + 0.12 * Math.max(0, nx)) * (0.38 + 0.62 * ao);
    // Body panels have distinct UV islands. Sleeves use local projection
    // to avoid splitting small graphics across the seam.
    const s = vertices[j + 3] / 12000,
      t = vertices[j + 4] / 12000;
    const body = t > 1.25 && t < 2 && (Math.abs(s) < 0.24 || Math.abs(s - 1.02) < 0.24);
    panel[i] = Number(body);
    back[i] = Number(body ? s > 0.5 : pz < 0);
    const center = back[i] ? 1.02 : 0;
    u[i] = body ? 450 - (s - center) * 1400 : 450 + px * 1.4 + a * 2;
    v[i] = body ? 530 - (t - (back[i] ? 1.63 : 1.615)) * 1400 : 530 - py * 1.4 - b * 2;
  }
  for (let i = 0; i < count; i++) {
    x[i] = w / 2 + (x[i] * scale) / extent;
    y[i] = h / 2 + (y[i] * scale) / extent;
  }
  const depth = new Float32Array(w * h).fill(-Infinity);
  const shade = new Float32Array(w * h),
    texel = new Int32Array(w * h);
  for (let k = 0; k < indices.length; k += 3) {
    const a = indices[k],
      b = indices[k + 1],
      c = indices[k + 2];
    const bx = x[b] - x[a],
      by = y[b] - y[a],
      cx = x[c] - x[a],
      cy = y[c] - y[a];
    const det = bx * cy - by * cx;
    if (!det) continue;
    // Stitching connects separate UV islands. Never interpolate ink across
    // panels or project the sleeve artwork onto the torso underneath it.
    const continuous =
      panel[a] === panel[b] && panel[b] === panel[c] && back[a] === back[b] && back[b] === back[c];
    const offset = back[a] ? W * H : 0;
    const left = Math.max(0, Math.ceil(Math.min(x[a], x[b], x[c]))),
      right = Math.min(w - 1, Math.max(x[a], x[b], x[c]));
    const top = Math.max(0, Math.ceil(Math.min(y[a], y[b], y[c]))),
      bottom = Math.min(h - 1, Math.max(y[a], y[b], y[c]));
    for (let py = top; py <= bottom; py++)
      for (let px = left; px <= right; px++) {
        const dx = px - x[a],
          dy = py - y[a];
        const wb = (dx * cy - dy * cx) / det,
          wc = (dy * bx - dx * by) / det,
          wa = 1 - wb - wc;
        if (Math.min(wa, wb, wc) < -1e-6) continue;
        const index = py * w + px;
        const distance = wa * z[a] + wb * z[b] + wc * z[c];
        if (distance <= depth[index]) continue;
        depth[index] = distance;
        const tx = Math.round(wa * u[a] + wb * u[b] + wc * u[c]),
          ty = Math.round(wa * v[a] + wb * v[b] + wc * v[c]);
        const printable =
          continuous && (panel[a] ? Math.abs(tx - 450) < 220 : !offset && Math.abs(tx - 450) > 220);
        texel[index] =
          printable && tx >= 0 && tx < W && ty >= 0 && ty < H ? (tx + ty * W + offset) * 4 : 0;
        const hash = Math.imul(index ^ (index >>> 7), 0x45d9f3b);
        const grain = ((Math.imul(hash ^ (hash >>> 16), 0x45d9f3b) >>> 16) / 65535 - 0.5) * 0.063;
        shade[index] = (wa * light[a] + wb * light[b] + wc * light[c]) * (1 + grain);
      }
  }
  return { shade, texel, w, h };
}

let model: ReturnType<typeof fetchMesh> | undefined;
const surfaces: Partial<Record<ShirtView, ReturnType<typeof project>>> = {};

let lightweight: typeof model;
export async function surface(view: ShirtView, pose?: Pose, width = 1, height = 1) {
  const full = (model ??= fetchMesh().catch((error) => {
    model = undefined;
    throw error;
  }));
  if (pose && !lightweight) {
    lightweight = fetchMesh("/turn.mesh.gz").catch(() => {
      lightweight = undefined;
      return full;
    });
  }
  if (pose)
    return project(await (pose.moving && lightweight ? lightweight : full), pose, width, height);
  const mesh = await full;
  return (surfaces[view] ??= project(
    mesh,
    { yaw: view === "front" ? 0 : Math.PI, pitch: 0, roll: 0, moving: false },
    1,
    1,
  ));
}
