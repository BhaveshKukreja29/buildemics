// Tracks whether the backend is awake. Render's free tier sleeps after 15 minutes idle.
type Status = "checking" | "waking" | "ready";

let status: Status = "checking";
let started = false;
const listeners = new Set<(s: Status) => void>();
let resolveReady: () => void;
const ready = new Promise<void>((r) => (resolveReady = r));

function set(next: Status) {
  status = next;
  listeners.forEach((l) => l(next));
  if (next === "ready") resolveReady();
}

async function ping(timeoutMs: number) {
  try {
    const res = await fetch("/api/health", { signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export function startWakeCheck() {
  if (started) return;
  started = true;
  (async () => {
    if (await ping(2500)) return set("ready");
    set("waking");
    while (!(await ping(8000))) await new Promise((r) => setTimeout(r, 2500));
    set("ready");
  })();
}

export function subscribe(listener: (s: Status) => void) {
  listeners.add(listener);
  listener(status);
  return () => {
    listeners.delete(listener);
  };
}

export function backendReady() {
  startWakeCheck();
  return ready;
}
