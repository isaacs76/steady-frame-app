import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const questions = [
  { id: "energy", label: "Ton niveau d'énergie" },
  { id: "motivation", label: "Ta motivation" },
  { id: "sleep", label: "Qualité du sommeil" },
  { id: "stress", label: "Niveau de stress" },
  { id: "discipline", label: "Discipline hier" },
  { id: "nutrition", label: "Alimentation hier" },
];

const levels = [
  { value: 1, label: "Très bas", short: "1" },
  { value: 2, label: "Bas", short: "2" },
  { value: 3, label: "Moyen", short: "3" },
  { value: 4, label: "Bon", short: "4" },
  { value: 5, label: "Excellent", short: "5" },
];

const getRecommendation = (score: number) => {
  if (score >= 25) return { text: "Aujourd'hui tu peux avancer à fond. Profite de cette énergie.", color: "text-primary" };
  if (score >= 20) return { text: "Bonne journée en vue. Reste constant et tiens ton cadre.", color: "text-primary" };
  if (score >= 15) return { text: "Aujourd'hui, simplifie. Fais l'essentiel, pas plus.", color: "text-warning" };
  return { text: "Journée de récupération. Priorité : repos, hydratation, calme.", color: "text-destructive" };
};

const getLevelLabel = (value: number) => {
  return levels.find(l => l.value === value)?.label || "";
};

const DailyCheck = () => {
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);
  const totalScore = Object.values(answers).reduce((a, b) => a + b, 0);
  const recommendation = getRecommendation(totalScore);

  const handleSubmit = async () => {
    if (!allAnswered || !user) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("daily_checks").insert({
        user_id: user.id,
        energy: answers.energy,
        mood: answers.motivation,
        sleep_hours: answers.sleep,
        nutrition_score: answers.nutrition,
        training: answers.discipline >= 4,
        notes: `Score: ${totalScore}/30 | Stress: ${answers.stress}/5`,
      });
      if (error) throw error;
      toast.success("Check sauvegardé !");
      setSubmitted(true);
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center space-y-3 pt-8">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold">Check terminé</h1>
        </div>

        <div className="glass-card p-6 text-center space-y-4 premium-shadow">
          <div className="score-ring w-24 h-24 mx-auto">
            <div className="text-center">
              <span className="text-3xl font-bold gradient-text">{totalScore}</span>
              <p className="text-[10px] text-muted-foreground">/ 30</p>
            </div>
          </div>
          <p className={`text-sm font-medium ${recommendation.color}`}>
            {recommendation.text}
          </p>
        </div>

        <div className="glass-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">Détail</h2>
          {questions.map((q) => (
            <div key={q.id} className="flex items-center justify-between py-1.5">
              <span className="text-xs text-muted-foreground">{q.label}</span>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <div
                      key={v}
                      className={`w-6 h-1.5 rounded-full transition-all ${
                        v <= (answers[q.id] || 0) ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-muted-foreground w-14 text-right">
                  {getLevelLabel(answers[q.id])}
                </span>
              </div>
            </div>
          ))}
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            setSubmitted(false);
            setAnswers({});
          }}
        >
          Refaire le check
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Check quotidien</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Évalue ton état en quelques secondes
        </p>
      </div>

      <div className="space-y-3">
        {questions.map((q) => {
          const currentValue = answers[q.id] || 0;
          return (
            <div key={q.id} className="glass-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{q.label}</p>
                {currentValue > 0 && (
                  <span className="text-[10px] text-primary font-medium">
                    {getLevelLabel(currentValue)}
                  </span>
                )}
              </div>
              {/* Gauge bar */}
              <div className="flex gap-1.5">
                {levels.map((l) => (
                  <button
                    key={l.value}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: l.value }))}
                    className="flex-1 flex flex-col items-center gap-1.5 group"
                  >
                    <div
                      className={`w-full h-3 rounded-full transition-all ${
                        l.value <= currentValue
                          ? "bg-primary"
                          : "bg-secondary group-hover:bg-secondary/80"
                      }`}
                    />
                    <span className={`text-[9px] transition-colors ${
                      l.value <= currentValue
                        ? "text-primary font-medium"
                        : "text-muted-foreground"
                    }`}>
                      {l.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Button
        className="w-full"
        disabled={!allAnswered || saving}
        onClick={handleSubmit}
      >
        {saving ? "Sauvegarde..." : "Valider mon check"}
      </Button>
    </div>
  );
};

export default DailyCheck;
