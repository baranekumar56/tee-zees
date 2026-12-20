// Usage: node scripts/pack-model.mjs binarycloth-tee path/to/source.glb
// Uses the native gltfpack 1.3 release, with Basis Universal support.
// Restart Vite after adding a model, then run node scripts/previews.mjs <id>.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const [, , id, source] = process.argv;
if (!["binarycloth-tee", "uv-hoodie"].includes(id) || !source)
  throw Error("Provide a product ID and a GLB file");
const data = readFileSync(source);
if (data.toString("ascii", 0, 4) !== "glTF" || data.readUInt32LE(4) !== 2)
  throw Error("Expected GLB 2.0");
const json = JSON.parse(data.toString("utf8", 20, 20 + data.readUInt32LE(12)));
if ([...json.buffers, ...(json.images ?? [])].some((resource) => resource.uri))
  throw Error("Expected self-contained GLB");
mkdirSync("public/models", { recursive: true });
for (const low of [false, true]) {
  const path = "public/models/" + id + (low ? "-low" : "") + ".glb";
  execFileSync(
    process.env.GLTFPACK || "gltfpack",
    [
      "-i",
      source,
      "-o",
      path,
      "-cc",
      "-tc",
      "-tl",
      low ? "512" : "1024",
      "-km",
      ...(low ? ["-si", "0.32", "-se", "0.01"] : []),
    ],
    { stdio: "inherit" },
  );
}

if (id === "binarycloth-tee") {
  mkdirSync("src/models", { recursive: true });
  writeFileSync("src/models/binarycloth-tee.json", JSON.stringify({ id }));
}
