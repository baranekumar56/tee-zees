import type { BufferGeometry } from "three";

// Settle a rectangular scarf under gravity with a pinned top edge.
// Distance constraints maintain the width and length of the cloth.
export function settle(g: BufferGeometry, cols: number, rows: number, weight: number) {
  const pos = g.getAttribute("position"),
    stride = cols + 1;
  const previous = new Float32Array(pos.array),
    start = previous.slice(),
    points = pos.array;
  const links: number[] = [];
  function connect(i: number, j: number) {
    const a = i * 3,
      b = j * 3;
    links.push(
      a,
      b,
      Math.hypot(
        points[b] - points[a],
        points[b + 1] - points[a + 1],
        points[b + 2] - points[a + 2],
      ),
    );
  }
  for (let i = 0; i < pos.count; i++) {
    if (i >= stride) connect(i, i - stride);
    if (i % stride) {
      connect(i, i - 1);
      if (i >= stride) connect(i, i - stride - 1);
    }
  }
  const first = stride * 3;
  for (let frame = 0; frame < 18; frame++) {
    for (let i = first; i < points.length; i++) {
      const x = points[i];
      points[i] +=
        (x - previous[i]) * 0.77 + (start[i] - x) * 0.025 - (i % 3 === 1 ? weight * 0.24 : 0);
      previous[i] = x;
    }
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < links.length; i += 3) {
        const a = links[i],
          b = links[i + 1];
        const x = points[b] - points[a],
          y = points[b + 1] - points[a + 1],
          z = points[b + 2] - points[a + 2];
        const distance = Math.sqrt(x * x + y * y + z * z) || 1;
        const f = (1 - links[i + 2] / distance) * (b < first ? 1 : 0.5);
        if (a >= first) {
          points[a] += x * f;
          points[a + 1] += y * f;
          points[a + 2] += z * f;
        }
        if (b >= first) {
          points[b] -= x * f;
          points[b + 1] -= y * f;
          points[b + 2] -= z * f;
        }
      }
  }
}
