import { surface } from "./mesh";

self.onmessage = async ({
  data: { id, args },
}: MessageEvent<{ id: number; args: Parameters<typeof surface> }>) => {
  try {
    const result = await surface(...args);
    self.postMessage({ id, result }, { transfer: [result.shade.buffer, result.texel.buffer] });
  } catch {
    self.postMessage({ id });
  }
};
