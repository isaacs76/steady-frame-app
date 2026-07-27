import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowRight, Flame, Shield, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import SwipeCheckCards, { CheckStep } from "@/components/check/SwipeCheckCards";
import AnimatedScoreRing from "@/components/AnimatedScoreRing";
import { useDietContract } from "@/hooks/useDietContract";
import { getSupportMessage } from "@/data/supportMessages";
import type { DietStatus, ContractState } from "@/lib/dietContract";

// 3 étapes condensées : Énergie+Sommeil, Corps, Mental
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
    id: "body",
    title: "Ton corps ?",
    subtitle: "Tensions ou douleurs",
    field: "pain",
    options: [
      { value: 1, emoji: "🟢", label: "Aucune" },
      { value: 2, emoji: "🟡", label: "Légères" },
      { value: 3, emoji: "🟠", label: "Présentes" },
      { value: 4, emoji: "🔴", label: "Fortes" },
      { value: 5, emoji: "🚨", label: "Bloquantes" },
    ],
  },
  {
    id: "focus",
    title: "Ton focus ?",
    subtitle: "Clarté mentale",
    field: "focus",
    options: [
      { value: 1, emoji: "🌫️", label: "Brouillard" },
      { value: 2, emoji: "💭", label: "Flou" },
      { value: 3, emoji: "🧠", label: "Ok" },
      { value: 4, emoji: "🎯", label: "Net" },
      { value: 5, emoji: "⚡", label: "Laser" },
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

const DailyCheck = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [finalAnswers, setFinalAnswers] = useState<Record<string, number>>({});

  const handleComplete = async (answers: Record<string, number>) => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("daily_checks").insert({
        user_id: user.id,
        energy: answers.energy,
        sleep_hours: answers.sleep,
        mood: answers.mood,
        nutrition_score: answers.energy, // proxy
        extra: { pain: answers.pain, focus: answers.focus },
      });
      if (error) throw error;
      setFinalAnswers(answers);
      toast.success("Check enregistré");
      setSubmitted(true);
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    const total = Object.values(finalAnswers).reduce((a, b) => a + b, 0);
    const max = Object.keys(finalAnswers).length * 5;
    const pct = Math.round((total / max) * 100);
    const adaptive =
      (finalAnswers.energy ?? 5) <= 2 || (finalAnswers.sleep ?? 5) <= 2;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center space-y-3 pt-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </motion.div>
          <h1 className="text-xl font-bold">Check terminé</h1>
        </div>

        <div className="glass-card p-6 flex flex-col items-center gap-4 premium-shadow">
          <AnimatedScoreRing score={pct} size={120} />
          {adaptive && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-1"
            >
              <p className="text-[10px] uppercase tracking-wider text-primary font-semibold">
                Ton plan a été ajusté
              </p>
              <p className="text-xs text-muted-foreground">
                Glucides complexes + magnésium injectés sur ton Dashboard.
              </p>
            </motion.div>
          )}
        </div>

        <Button className="w-full" onClick={() => navigate("/dashboard")}>
          Voir mon Dashboard <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Check quotidien</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          3 secondes par carte. Fais simple.
        </p>
      </div>
      <SwipeCheckCards steps={steps} onComplete={handleComplete} saving={saving} />
    </div>
  );
};

export default DailyCheck;
