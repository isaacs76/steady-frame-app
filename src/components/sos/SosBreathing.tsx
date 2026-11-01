import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BREATHING_SECONDS, breathingPhase } from "@/lib/sos";

export default function SosBreathing({ onDone }: { onDone: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setElapsed(value => Math.min(BREATHING_SECONDS, value + 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => { if (elapsed === BREATHING_SECONDS) onDone(); }, [elapsed, onDone]);
  const inhale = breathingPhase(elapsed) === "inhale";
  return <section className="text-center">
    <p className="mb-3 text-sm text-primary">Un instant pour toi</p>
    <h1 className="text-3xl font-semibold">On respire. Ensemble.</h1>
    <p className="mt-4 text-muted-foreground">Rien à réussir. Juste une minute pour souffler.</p>
    <div className="flex h-80 items-center justify-center">
      <motion.div className="flex h-52 w-52 items-center justify-center rounded-full border-2 border-primary/50 bg-primary/10" animate={{ scale: reduced || !running ? 1 : inhale ? 1.12 : .85 }} transition={{ duration: reduced ? 0 : 4, ease: "easeInOut" }}>
        <p className="text-xl font-medium">{running ? inhale ? "Inspire…" : "Expire…" : "À ton rythme"}</p>
      </motion.div>
    </div>
    <p role="timer" className="text-3xl font-medium tabular-nums">{BREATHING_SECONDS - elapsed}<span className="ml-2 text-base text-muted-foreground">s</span></p>
    <Button className="mt-6" size="icon" variant="secondary" aria-label={running ? "Mettre en pause" : "Reprendre"} title={running ? "Mettre en pause" : "Reprendre"} onClick={() => setRunning(value => !value)}>{running ? <Pause /> : <Play />}</Button>
  </section>;
}