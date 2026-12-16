import { MeshoptSimplifier as opt } from "meshoptimizer";
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
await opt.ready;
const data = gunzipSync(readFileSync("public/tshirt.mesh.gz"));
const count = data.readUInt32LE();
const v = new Int16Array(data.buffer, data.byteOffset + 4, count * 9);
const f = new Uint32Array(Uint8Array.from(data.subarray(4 + v.byteLength)).buffer);
for (let i = 1; i < f.length; i++) f[i] += f[i - 1];
const [indices, err] = opt.simplify(f, new Float32Array(v), 9, 90000, 0.004);
const [remap, n] = opt.compactMesh(indices);
const vertices = new Int16Array(n * 9);
for (let i = 0; i < count; i++)
  if (remap[i] < n) vertices.set(v.subarray(i * 9, i * 9 + 9), remap[i] * 9);
for (let i = indices.length - 1; i > 0; i--) indices[i] -= indices[i - 1];
console.log(n, indices.length, err);
writeFileSync(
  "public/turn.mesh.gz",
  gzipSync(
    Buffer.concat([
      Buffer.from(new Uint32Array([n]).buffer),
      Buffer.from(vertices.buffer),
      Buffer.from(indices.buffer),
    ]),
  ),
);
