import { surface } from "./mesh";
type Result = Awaited<ReturnType<typeof surface>>;
type Args = Parameters<typeof surface>;
let worker: Worker | undefined;
let unavailable = false;
let sequence = 0;
const pending = new Map<number, (result?: Result) => void>();
const fixed = new Map<string, Promise<Result>>();

function project(args: Args): Promise<Result> {
  if (unavailable || typeof Worker === "undefined") return surface(...args);
  try {
    if (!worker) {
      worker = new Worker(new URL("./projection.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = ({ data: { id, result } }) => {
        pending.get(id)?.(result);
        pending.delete(id);
      };
      worker.onerror = () => {
        unavailable = true;
        worker?.terminate();
        for (const finish of pending.values()) finish();
        pending.clear();
      };
    }
    const id = ++sequence;
    const request = new Promise<Result>((resolve, reject) => {
      pending.set(id, (result) =>
        result ? resolve(result) : surface(...args).then(resolve, reject),
      );
    });
    worker.postMessage({ id, args });
    return request;
  } catch {
    pending.delete(sequence);
    return surface(...args);
  }
}

// Fixed front/back projections are shared by color changes, print edits and proofs.
export function projectedSurface(...args: Args) {
  const [view, pose] = args;
  if (pose) return project(args);
  let result = fixed.get(view);
  if (!result) {
    result = project(args).catch((error) => {
      fixed.delete(view);
      throw error;
    });
    fixed.set(view, result);
  }
  return result;
}
