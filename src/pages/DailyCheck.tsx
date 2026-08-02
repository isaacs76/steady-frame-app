import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowRight, Flame, Shield, HeartHandshake, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import SwipeCheckCards, { CheckStep } from "@/components/check/SwipeCheckCards";
import AnimatedScoreRing from "@/components/AnimatedScoreRing";
import { useDietContract } from "@/hooks/useDietContract";
import { getSupportMessage } from "@/data/supportMessages";
import type { ContractState, DietStatus } from "@/lib/dietContract";

// Check optionnel d'affinage (alimente le score et les ajustements terrain)
const steps: CheckStep[] = [
  {
    id: "energy",
    title: "Comment tu te sens ?",
    subtitle: "Ton niveau d'énergie ce matin",
    field: "energy",
    options: [
      { value: 1, emoji: "😵", label: "À plat" },
      { value: 2, emoji: "😪", label: "Faible" },
      { value: 3, emoji: "😐", label: "Moyen" },
      { value: 4, emoji: "💪", label: "Bon" },
      { value: 5, emoji: "🔥", label: "Au top" },
    ],
  },
  {
    id: "sleep",
    title: "Ton sommeil ?",
    subtitle: "Qualité de la nuit",
    field: "sleep",
    options: [
      { value: 1, emoji: "🌑", label: "Très mauvaise" },
      { value: 2, emoji: "🌒", label: "Mauvaise" },
      { value: 3, emoji: "🌓", label: "Correcte" },
      { value: 4, emoji: "🌔", label: "Bonne" },
      { value: 5, emoji: "🌕", label: "Parfaite" },
    ],
  },
  {
    id: "mood",
    title: "Ta motivation ?",
    subtitle: "Envie d'avancer aujourd'hui",
    field: "mood",
    options: [
      { value: 1, emoji: "🫥", label: "Aucune" },
      { value: 2, emoji: "🙁", label: "Faible" },
      { value: 3, emoji: "😌", label: "Stable" },
      { value: 4, emoji: "😊", label: "Forte" },
      { value: 5, emoji: "🚀", label: "Inébranlable" },
    ],
  },
];

type Choice = {
  status: DietStatus;
  label: string;
  hint: string;
  tone: string;
  border: string;
};

const DailyCheck = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const contract = useDietContract();
  const [result, setResult] = useState<{ message: string; state: ContractState; status: DietStatus } | null>(null);
  const [saving, setSaving] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [detailDone, setDetailDone] = useState(false);
  const [detailSaving, setDetailSaving] = useState(false);
  const [detailScore, setDetailScore] = useState<number | null>(null);

  const noJoker = contract.jokersRemaining <= 0;

  const choices: Choice[] = [
    {
      status: "held",
      label: "Oui",
      hint: "Ta série continue",
      tone: "text-primary",
      border: "border-primary/60 hover:border-primary",
    },
    {
      status: "broken",
      label: "Non, j'ai craqué",
      hint: noJoker ? "La série repart, sans jugement" : "Tu peux aussi poser un joker",
      tone: "stack-safety",
      border: "border-stack-safety/50 hover:border-stack-safety",
    },
    {
      status: "joker",
      label: "Joker utilisé",
      hint: noJoker
        ? "Plus de joker ce mois-ci"
        : `${contract.jokersRemaining} restant${contract.jokersRemaining > 1 ? "s" : ""} · série préservée`,
      tone: "text-foreground",
      border: "border-border hover:border-primary/40",
    },
  ];

  const answer = async (status: DietStatus) => {
    if (status === "joker" && noJoker) {
      toast.info("Aucun joker disponible ce mois-ci.");
      return;
    }
    setSaving(true);
    try {
      const state = await contract.submit(status);
      if (!state) return;
      const message = getSupportMessage({
        status,
        streak: state.streak,
        jokersRemaining: state.jokersRemaining,
        weekday: new Date().getDay(),
        repeatedWeekday: !!state.pattern && state.pattern.weekday === new Date().getDay(),
        cycleSensitive: status === "broken" && contract.cycleSensitive,
      });
      setResult({ message, state, status });
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  const saveDetail = async (answers: Record<string, number>) => {
    if (!user) return;
    setDetailSaving(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const { error } = await supabase.from("daily_checks").insert({
        user_id: user.id,
        check_date: today,
        energy: answers.energy,
        sleep_hours: answers.sleep,
        mood: answers.mood,
        nutrition_score: result?.status === "held" ? 5 : result?.status === "joker" ? 3 : 2,
      });
      if (error) throw error;
      const total = Object.values(answers).reduce((a, b) => a + b, 0);
      setDetailScore(Math.round((total / (Object.keys(answers).length * 5)) * 100));
      setDetailDone(true);
      toast.success("État du jour enregistré");
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setDetailSaving(false);
    }
  };

  if (result) {
    const supportive = result.status !== "held";
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="text-center space-y-3 pt-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
              supportive ? "bg-stack-recovery/20" : "bg-primary/10"
            }`}
          >
            {supportive ? (
              <HeartHandshake className="w-8 h-8" />
            ) : (
              <CheckCircle2 className="w-8 h-8 text-primary" />
            )}
          </motion.div>
          <h1 className="text-xl font-bold">
            {result.status === "held"
              ? "Journée tenue"
              : result.status === "joker"
                ? "Joker posé"
                : "C'est noté"}
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 space-y-4 premium-shadow"
        >
          <p className="text-sm leading-relaxed">{result.message}</p>
          <div className="flex items-center gap-5 border-t border-border/50">
            <div className="flex items-center gap-2 pt-3">
              <Flame
                className={`w-5 h-5 ${result.state.streak > 0 ? "text-primary" : "text-muted-foreground"}`}
              />
              <div>
                <p className="text-lg font-bold leading-none">{result.state.streak}</p>
                <p className="text-[10px] text-muted-foreground">jours de série</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-3 ml-auto">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-lg font-bold leading-none">
                  {result.state.jokersRemaining}/{result.state.jokersTotal}
                </p>
                <p className="text-[10px] text-muted-foreground">jokers restants</p>
              </div>
            </div>
          </div>
        </motion.div>

        {!showDetail && !detailDone && (
          <button
            onClick={() => setShowDetail(true)}
            className="w-full glass-card p-3.5 flex items-center justify-between press-tap"
          >
            <span className="text-left">
              <span className="block text-sm font-medium">Affiner mon état (optionnel)</span>
              <span className="block text-[11px] text-muted-foreground mt-0.5">
                Énergie, sommeil, motivation — pour ajuster ton plan
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </button>
        )}

        <AnimatePresence initial={false}>
          {showDetail && !detailDone && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <SwipeCheckCards steps={steps} onComplete={saveDetail} saving={detailSaving} />
            </motion.div>
          )}
        </AnimatePresence>

        {detailDone && detailScore !== null && (
          <div className="glass-card p-5 flex items-center justify-center">
            <AnimatedScoreRing score={detailScore} size={110} />
          </div>
        )}

        <Button className="w-full press-tap" onClick={() => navigate("/dashboard")}>
          Voir mon Dashboard <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Check du jour</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Une seule question. Trois secondes.
        </p>
      </div>

      {contract.todayStatus && (
        <div className="glass-card p-3.5 border-l-2 border-primary/50">
          <p className="text-xs text-muted-foreground">
            Déjà répondu aujourd'hui. Tu peux corriger ta réponse si besoin.
          </p>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 space-y-5 premium-shadow"
      >
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-widest text-primary font-semibold">
            Contrat de discipline
          </p>
          <h2 className="text-2xl font-bold leading-tight">
            As-tu tenu ta diet aujourd'hui ?
          </h2>
        </div>

        <div className="space-y-2.5">
          {choices.map((c) => (
            <motion.button
              key={c.status}
              whileTap={{ scale: 0.97 }}
              animate={contract.todayStatus === c.status ? { scale: [1, 1.02, 1] } : { scale: 1 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              disabled={saving}
              onClick={() => answer(c.status)}
              className={`w-full rounded-xl border-2 p-4 text-left transition-colors disabled:opacity-50 ${c.border} ${
                contract.todayStatus === c.status ? "bg-primary/5" : ""
              }`}
            >
              <p className={`text-base font-semibold ${c.tone}`}>{c.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{c.hint}</p>
            </motion.button>
          ))}
        </div>

        <p className="text-[11px] text-muted-foreground text-center">
          Aucune justification à écrire. On avance, c'est tout.
        </p>
      </motion.div>
    </div>
  );
};

export default DailyCheck;