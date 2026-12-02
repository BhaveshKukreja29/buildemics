"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { startWakeCheck, subscribe } from "@/lib/wake";

export default function WakeBanner() {
  const [status, setStatus] = useState("checking");
  const [justWoke, setJustWoke] = useState(false);

  useEffect(() => {
    startWakeCheck();
    let wasWaking = false;
    return subscribe((s) => {
      setStatus(s);
      if (s === "waking") wasWaking = true;
      if (s === "ready" && wasWaking) {
        setJustWoke(true);
        setTimeout(() => setJustWoke(false), 1800);
      }
    });
  }, []);

  const show = status === "waking" || justWoke;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-2xl border border-lilac/40 bg-white p-4 shadow-lg shadow-deep/10"
        >
          <div className="flex items-center gap-4">
            <SleepyServer awake={status === "ready"} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {status === "ready" ? "All set, the backend is awake!" : "We're on Render's free tier, give backend a few seconds :)"}
              </p>
              {status !== "ready" && <p className="mt-0.5 text-xs text-ink/60">Usually takes about 30 seconds.</p>}
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-lavender">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-lilac to-spark"
                  initial={{ width: "4%" }}
                  animate={{ width: status === "ready" ? "100%" : "90%" }}
                  transition={status === "ready" ? { duration: 0.4 } : { duration: 30, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SleepyServer({ awake }: { awake: boolean }) {
  return (
    <div className="relative grid size-12 shrink-0 place-items-center rounded-xl bg-lavender">
      <div className="flex w-6 flex-col gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex h-1.5 items-center justify-end rounded-sm bg-spark/80 pr-0.5">
            <span
              className={`size-1 rounded-full ${awake ? "bg-green-300" : "animate-pulse bg-lilac"}`}
              style={{ animationDelay: `${i * 250}ms` }}
            />
          </div>
        ))}
      </div>
      {!awake && (
        <span className="absolute -top-1 -right-1 flex flex-col text-[10px] font-bold text-spark">
          <motion.span
            animate={{ opacity: [0, 1, 0], y: [4, -6] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          >
            z
          </motion.span>
        </span>
      )}
    </div>
  );
}
