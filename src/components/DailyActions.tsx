import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, Lock, Shield, Zap, Droplet } from "lucide-react";
import confetti from "canvas-confetti";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { usePremium } from "@/hooks/usePremium";
import { useDailyState } from "@/hooks/useDailyState";
import { supabase } from "@/integrations/supabase/client";
import { getDailyActions, DailyAction } from "@/data/dailyPlanRules";
import { useNavigate } from "react-router-dom";

type CheckData = {
  energy?: number | null;
  mood?: number | null;
  sleep_hours?: number | null;
  nutrition_score?: number | null;
  training?: boolean | null;
  extra?: { pain?: number; focus?: number; hunger?: number } | null;
};

const fireConfetti = () => {
  confetti({
    particleCount: 35,
    spread: 55,
    startVelocity: 28,
    scalar: 0.7,
    ticks: 110,
    origin: { y: 0.6 },
    colors: ["#10b981", "#34d399", "#6ee7b7"],
    disableForReducedMotion: true,
  });
};

const DailyActions = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { isPremium } = usePremium();
  const { mode, cyclePhase, reasons } = useDailyState();
  const navigate = useNavigate();
  const [actions, setActions] = useState<DailyAction[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [checkId, setCheckId] = useState<string | null>(null);
  const [pop, setPop] = useState<string | null>(null);
  const [adjustment, setAdjustment] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("daily_checks")
        .select("id, energy, mood, sleep_hours, nutrition_score, training, extra, completed_actions")
        .eq("user_id", user.id)
        .order("check_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      const last = (data as any) as CheckData & { id?: string; completed_actions?: string[] } | null;
      const { actions: acts, adjustment: adj } = getDailyActions(profile, last, { cyclePhase });
      setActions(acts);
      setAdjustment(adj);

      // Only persist done state if last check is today
      const dateRow = (data as any)?.check_date;
      if (dateRow === today) {
        setCheckId((data as any).id);
        setDone(Array.isArray(last?.completed_actions) ? (last!.completed_actions as string[]) : []);
      }
    })();
  }, [user, profile, cyclePhase]);

  const toggle = async (a: DailyAction) => {
    if (a.premium && !isPremium) {
      navigate("/premium");
      return;
    }
    const next = done.includes(a.id) ? done.filter((x) => x !== a.id) : [...done, a.id];
    setDone(next);

    if (!done.includes(a.id)) {
      setPop(a.id);
      setTimeout(() => setPop(null), 700);
      if (next.length === actions.filter((x) => !x.premium || isPremium).length) {
        fireConfetti();
      }
    }

    if (!user) return;
    if (checkId) {
      await supabase.from("daily_checks").update({ completed_actions: next }).eq("id", checkId);
    } else {
      // No check today yet — create a minimal one to store the action progress
      const { data } = await supabase
        .from("daily_checks")
        .insert({ user_id: user.id, completed_actions: next })
        .select("id")
        .single();
      if (data) setCheckId(data.id);
    }
  };

  const completion = actions.length
    ? Math.round((done.length / actions.length) * 100)
    : 0;

  const stackLabel = {
    energy: "ÉNERGIE",
    recovery: "RÉCUPÉRATION",
    safety: "SÉCURITÉ",
  } as const;

  // Literal classes (preserve Tailwind/CSS purge)
  const stackBg = {
    energy: "bg-stack-energy",
    recovery: "bg-stack-recovery",
    safety: "bg-stack-safety",
  } as const;
  const stackBorder = {
    energy: "border-stack-energy",
    recovery: "border-stack-recovery",
    safety: "border-stack-safety",
  } as const;
  const stackAura = {
    energy: "aura-energy",
    recovery: "aura-recovery",
    safety: "aura-safety",
  } as const;

  const modeBanner =
    mode === "critical"
      ? {
          tone: "recovery" as const,
          icon: Droplet,
          title: "Mode RÉCUPÉRATION prioritaire",
          sub: reasons.length ? reasons.join(" · ") : "Objectifs haute intensité masqués",
        }
      : mode === "optimal"
        ? {
            tone: "energy" as const,
            icon: Zap,
            title: "Mode PERFORMANCE",
            sub: "Tu es en forme. Pousse intelligemment.",
          }
        : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Mes Actions du Jour</h2>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {done.length}/{actions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full ${
            mode === "critical"
              ? "bg-stack-recovery"
              : mode === "optimal"
                ? "bg-stack-energy"
                : "bg-gradient-to-r from-primary to-emerald-400"
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${completion}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {modeBanner && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`glass-card p-3 flex items-center gap-3 ${stackBorder[modeBanner.tone]} ${stackAura[modeBanner.tone]} overflow-hidden`}
        >
          <div className={`w-8 h-8 rounded-lg ${stackBg[modeBanner.tone]} flex items-center justify-center`}>
            <modeBanner.icon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold tracking-wide">{modeBanner.title}</p>
            <p className="text-[10px] text-muted-foreground">{modeBanner.sub}</p>
          </div>
        </motion.div>
      )}

      {adjustment && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-3.5 border-l-2 border-primary/70 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
          <div className="flex items-start gap-2 relative">
            <span className="text-[9px] tracking-wider font-semibold px-1.5 py-0.5 rounded bg-primary/15 text-primary animate-pulse-glow">
              AJUSTEMENT TERRAIN
            </span>
          </div>
          <p className="text-sm font-medium leading-relaxed mt-2 relative">{adjustment}</p>
        </motion.div>
      )}

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {actions.map((a, idx) => {
            const isDone = done.includes(a.id);
            const locked = a.premium && !isPremium;
            return (
              <motion.button
                key={a.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => toggle(a)}
                className={`w-full glass-card p-3.5 flex items-center gap-3 text-left transition-colors ${
                  isDone ? "border-primary/40 bg-primary/[0.04]" : "hover:border-primary/30"
                }`}
              >
                <div className="relative shrink-0">
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isDone ? "bg-primary border-primary" : "border-border"
                    }`}
                  >
                    <AnimatePresence>
                      {isDone && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 20 }}
                        >
                          <Check className="w-4 h-4 text-primary-foreground" strokeWidth={3} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  {pop === a.id && (
                    <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary animate-ring-pop" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium transition-opacity duration-300 ${
                      isDone ? "opacity-60" : "opacity-100"
                    }`}
                  >
                    <span className={`line-strike ${isDone ? "is-done" : ""}`}>{a.label}</span>
                  </p>
                  {a.detail && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">{a.detail}</p>
                  )}
                </div>
                <span
                  className={`text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded ${stackBg[a.stack]}`}
                >
                  {stackLabel[a.stack]}
                </span>
                {locked && <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {completion === 100 && actions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-3 flex items-center justify-center gap-2 border-primary/40"
        >
          <Sparkles className="w-4 h-4 text-primary" />
          <p className="text-sm font-semibold text-primary">Journée maîtrisée.</p>
        </motion.div>
      )}
    </div>
  );
};

export default DailyActions;