"""Pack Tabbuso's Tshirt GLB. Run python scripts/pack.py path/to/tshirt.glb with numpy and embreex installed."""

import numpy as np, json, struct, sys, gzip

b = open(sys.argv[1], "rb").read()
end = 20 + struct.unpack_from("<I", b, 12)[0]
d = json.loads(b[20:end])


def read(i):
    a = d["accessors"][i]
    v = d["bufferViews"][a["bufferView"]]
    n = {"SCALAR": 1, "VEC3": 3, "VEC2": 2}[a["type"]]
    return np.frombuffer(
        b,
        "f" if n > 1 else "I",
        a["count"] * n,
        end + 8 + v.get("byteOffset", 0) + a.get("byteOffset", 0),
    ).reshape(-1, n)


p, n, uv, f = [], [], [], []
for i in range(0, 16, 4):
    f.extend(read(i + 3).reshape(-1, 3) + len(p))
    p.extend(read(i))
    n.extend(read(i + 1))
    uv.extend(read(i + 2))
p, n, uv, f = map(np.array, (p, n, uv, f))
p[:, 2] *= -1
n[:, 2] *= -1
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

scene = EmbreeScene()
mesh = TriangleMesh(scene, p, f.astype("i"))
ao = np.zeros(len(p))
rng = np.random.default_rng(23)
for _ in range(96):
    r = rng.standard_normal(p.shape, dtype="f")
    r /= np.linalg.norm(r, axis=1)[:, None]
    ao += scene.run(p + n * 0.45, r + n) == -1
# Interleaved int16 xyz, uv, normal, visibility. Delta-coded triangle indices.
vertices = (
    np.column_stack(
        (p[:, :2] * 64, (p[:, 2] - 1360) * 64, uv * 12000, n * 32767, ao * 32767)
    )
    .round()
    .astype("<i2")
)
indices = np.diff(f.astype("i").ravel(), prepend=0).astype("<i4")
with open("public/tshirt.mesh.gz", "wb") as out:
    out.write(
        gzip.compress(
            struct.pack("<I", len(p)) + vertices.tobytes() + indices.tobytes(),
            compresslevel=6,
            mtime=0,
        )
    )
