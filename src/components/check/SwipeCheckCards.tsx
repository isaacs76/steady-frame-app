import { useState } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

export type CheckStep = {
  id: string;
  title: string;
  subtitle: string;
  options: { value: number; emoji: string; label: string }[];
  field: string;
};

type Props = {
  steps: CheckStep[];
  onComplete: (answers: Record<string, number>) => void;
  saving?: boolean;
};

const SwipeCheckCards = ({ steps, onComplete, saving }: Props) => {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState<1 | -1>(1);

  const step = steps[index];

  const pick = (value: number) => {
    const next = { ...answers, [step.field]: value };
    setAnswers(next);
    if (index < steps.length - 1) {
      setDirection(1);
      setTimeout(() => setIndex((i) => i + 1), 150);
    } else {
      onComplete(next);
    }
  };

  const back = () => {
    if (index === 0) return;
    setDirection(-1);
    setIndex((i) => i - 1);
  };

  const onDragEnd = (_e: unknown, info: PanInfo) => {
    if (info.offset.x < -80 && answers[step.field]) {
      setDirection(1);
      setIndex((i) => Math.min(i + 1, steps.length - 1));
    } else if (info.offset.x > 80 && index > 0) {
      back();
    }
  };

  const progress = ((index + 1) / steps.length) * 100;

  return (
    <div className="space-y-5">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <button
          onClick={back}
          disabled={index === 0}
          className="text-muted-foreground disabled:opacity-30"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-emerald-400"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {index + 1}/{steps.length}
        </span>
      </div>

      {/* Card stack */}
      <div className="relative h-[420px]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -direction * 60, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            className="absolute inset-0 glass-card p-6 premium-shadow flex flex-col"
          >
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-primary font-semibold">
                Étape {index + 1}
              </p>
              <h2 className="text-2xl font-bold leading-tight">{step.title}</h2>
              <p className="text-sm text-muted-foreground">{step.subtitle}</p>
            </div>

            <div className="flex-1 grid grid-cols-5 gap-2 mt-6">
              {step.options.map((opt) => {
                const active = answers[step.field] === opt.value;
                return (
                  <motion.button
                    key={opt.value}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => pick(opt.value)}
                    className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-2 transition-all ${
                      active
                        ? "border-primary bg-primary/10 ring-glow-strong"
                        : "border-border/50 hover:border-primary/40"
                    }`}
                  >
                    <span className="text-3xl">{opt.emoji}</span>
                    <span className="text-[9px] text-muted-foreground text-center leading-tight">
                      {opt.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <p className="text-[10px] text-muted-foreground text-center mt-4">
              Glisse pour revenir en arrière
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {index === steps.length - 1 && answers[step.field] && (
        <Button
          className="w-full"
          disabled={saving}
          onClick={() => onComplete(answers)}
        >
          {saving ? "Sauvegarde..." : "Valider mon check"}
        </Button>
      )}
    </div>
  );
};

export default SwipeCheckCards;