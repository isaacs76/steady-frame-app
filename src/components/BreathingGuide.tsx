import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, RotateCcw, X } from "lucide-react";

// Cohérence cardiaque 3 min : inspire 4s / expire 4s = rythme apaisant.
const INHALE = 4;
const EXHALE = 4;
const CYCLE = INHALE + EXHALE;
const TOTAL = 180; // secondes

const BreathingGuide = ({ onClose }: { onClose?: () => void }) => {
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsed((e) => (e >= TOTAL ? TOTAL : e + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const done = elapsed >= TOTAL;
  const inhaling = elapsed % CYCLE < INHALE;
  const remaining = TOTAL - elapsed;
  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, "0");

  const reset = () => {
    setElapsed(0);
    setRunning(true);
  };

  const cyclesDone = useMemo(() => Math.floor(elapsed / CYCLE), [elapsed]);

  return (
    <div className="rounded-xl bg-stack-recovery/15 border border-stack-recovery/40 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Cohérence cardiaque · {mm}:{ss}
          </p>
          <p className="text-xs font-semibold mt-0.5">
            {done ? "Cycle terminé. Bien joué." : inhaling ? "Inspire…" : "Expire…"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setRunning((r) => !r)}
            className="w-8 h-8 rounded-lg bg-card/60 flex items-center justify-center hover:bg-card transition"
            aria-label={running ? "Pause" : "Reprendre"}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={reset}
            className="w-8 h-8 rounded-lg bg-card/60 flex items-center justify-center hover:bg-card transition"
            aria-label="Recommencer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-card/60 flex items-center justify-center hover:bg-card transition"
              aria-label="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="relative h-44 flex items-center justify-center overflow-hidden">
        <motion.div
          className="absolute rounded-full bg-stack-recovery/40"
          animate={{
            scale: running && !done ? (inhaling ? 1 : 0.55) : 0.75,
            opacity: running && !done ? (inhaling ? 0.9 : 0.5) : 0.6,
          }}
          transition={{ duration: inhaling ? INHALE : EXHALE, ease: "linear" }}
          style={{ width: 150, height: 150 }}
        />
        <motion.div
          className="absolute rounded-full border-2 border-stack-recovery/80"
          animate={{
            scale: running && !done ? (inhaling ? 1.15 : 0.45) : 0.8,
          }}
          transition={{ duration: inhaling ? INHALE : EXHALE, ease: "linear" }}
          style={{ width: 150, height: 150 }}
        />
        <p className="relative text-xs font-semibold tabular-nums">
          {done ? "✓" : inhaling ? `${INHALE - (elapsed % CYCLE)}s` : `${CYCLE - (elapsed % CYCLE)}s`}
        </p>
      </div>

      <div className="h-1 w-full rounded-full bg-card/60 overflow-hidden">
        <div
          className="h-full bg-stack-recovery transition-[width] duration-1000"
          style={{ width: `${(elapsed / TOTAL) * 100}%` }}
        />
      </div>
      <p className="text-[10px] text-muted-foreground text-center">
        {cyclesDone} cycle{cyclesDone > 1 ? "s" : ""} · {Math.round(TOTAL / CYCLE)} au total
      </p>
    </div>
  );
};

export default BreathingGuide;