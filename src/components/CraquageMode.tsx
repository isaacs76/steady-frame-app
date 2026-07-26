import { useState } from "react";
import { AlertTriangle, Droplets, Zap, Target, X, Heart, Mic, Wind } from "lucide-react";
import { getCraquageResponse } from "@/data/craquageMessages";
import { useDailyState } from "@/hooks/useDailyState";
import BreathingGuide from "./BreathingGuide";
import { logCraquage } from "@/lib/craquageLog";
import { AnimatePresence, motion } from "framer-motion";

type Step = { icon: typeof Zap; label: string; text: string; breathing?: boolean };

const CraquageMode = () => {
  const [open, setOpen] = useState(false);
  const [response, setResponse] = useState(getCraquageResponse());
  const [breathingOn, setBreathingOn] = useState(false);
  const { cyclePhase, lastCheck } = useDailyState();

  const handleOpen = () => {
    setResponse(getCraquageResponse());
    logCraquage();
    setOpen(true);
  };

  // === Contenu adaptatif selon état ===
  let title = "Mode anti-craquage";
  let intro: string;
  let steps: Step[];

  const fatigued =
    (lastCheck?.energy ?? 5) <= 2 || (lastCheck?.sleep_hours ?? 8) <= 5;

  if (cyclePhase === "menstrual") {
    title = "Besoin de réconfort";
    intro = "Phase menstruelle : ton corps demande de la douceur, pas du contrôle.";
    steps = [
      { icon: Wind,  label: "1. Respiration Focus", text: "1 minute, inspire 4s / expire 6s.", breathing: true },
      { icon: Heart, label: "2. Plaisir cadré",     text: "Prends 1 carré de chocolat noir 70%+. Un seul." },
      { icon: Mic,   label: "3. SOS Vocal Coach",   text: "Envoie un message à ton coach si tu en as besoin." },
    ];
  } else if (fatigued) {
    title = "Système nerveux à recharger";
    intro = "Tu n'as pas une envie. Tu as une fatigue à compenser.";
    steps = [
      { icon: Droplets, label: "1. Hydrate-toi",      text: "500ml d'eau d'un coup, ajoute une pincée de sel." },
      { icon: Wind,     label: "2. Respire",          text: "Cohérence cardiaque 3 minutes.", breathing: true },
      { icon: Zap,      label: "3. Magnésium + dodo", text: "300mg bisglycinate, écrans coupés." },
    ];
  } else {
    intro = response.message;
    steps = [
      { icon: Droplets, label: "Action immédiate", text: response.action },
      { icon: Target,   label: "Refocus",          text: response.refocus },
    ];
  }

  if (!open) {
    return (
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleOpen}
        className="w-full glass-card p-4 text-left hover:border-stack-safety transition-all border-stack-safety aura-safety press-tap"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-stack-safety flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Je vais craquer</p>
            <p className="text-[10px] text-muted-foreground">
              {cyclePhase === "menstrual"
                ? "Réconfort cadré pour cette phase"
                : fatigued
                  ? "Recharge ton système nerveux"
                  : "Besoin d'aide pour résister ?"}
            </p>
          </div>
          <span className="text-[9px] uppercase tracking-wider font-bold bg-stack-safety px-1.5 py-0.5 rounded">
            SÉCURITÉ
          </span>
        </div>
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-3 overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold flex items-center gap-2 stack-safety">
          <AlertTriangle className="w-4 h-4" />
          {title}
        </h2>
        <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-secondary">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="glass-card p-4 border-stack-safety aura-safety">
        <p className="text-sm font-medium">{intro}</p>
      </div>

      {steps.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 * i, duration: 0.35 }}
          className="glass-card p-4 border-l-2 border-stack-safety space-y-1"
        >
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <s.icon className="w-3 h-3" /> {s.label}
          </p>
          <p className="text-sm font-medium">{s.text}</p>
          {s.breathing && (
            <div className="pt-2">
              <AnimatePresence mode="wait" initial={false}>
                {!breathingOn ? (
                  <motion.button
                    key="cta"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setBreathingOn(true)}
                    className="w-full py-2 rounded-lg bg-stack-recovery/20 text-foreground border border-stack-recovery/40 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-stack-recovery/30 transition press-tap"
                  >
                    <Wind className="w-3.5 h-3.5" />
                    Lancer la respiration (3 min)
                  </motion.button>
                ) : (
                  <motion.div
                    key="guide"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <BreathingGuide onClose={() => setBreathingOn(false)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      ))}

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen(false)}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground text-sm font-medium press-tap"
      >
        Je tiens bon
      </motion.button>
    </motion.div>
  );
};

export default CraquageMode;
