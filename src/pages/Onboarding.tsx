import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Target, Dumbbell, Scale, Flame, ChevronRight } from "lucide-react";

const TOTAL_STEPS = 6;

const objectives = [
  { value: "Perte de poids", icon: Scale, desc: "Brûler du gras, affiner ta silhouette" },
  { value: "Prise de masse", icon: Dumbbell, desc: "Construire du muscle, gagner en force" },
  { value: "Maintien", icon: Target, desc: "Garder ton physique, optimiser ta santé" },
];

const levels = [
  { value: "Débutant", desc: "Je commence ou je reprends" },
  { value: "Intermédiaire", desc: "Je m'entraîne régulièrement" },
  { value: "Avancé", desc: "Je m'entraîne depuis des années" },
];

const transitionMessages = [
  "",
  "On personnalise ton cadre...",
  "Encore quelques infos...",
  "On affine ton profil...",
  "Dernière étape...",
  "Ton plan est prêt.",
];

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    sex: "",
    goal: "",
    age: "",
    height_cm: "",
    weight_kg: "",
    activity_level: "",
  });

  const goNext = () => {
    setTransitioning(true);
    setTimeout(() => {
      setStep((s) => s + 1);
      setTransitioning(false);
    }, 400);
  };

  const handleFinish = async () => {
    if (!user) return;
    await supabase.from("profiles").update({
      first_name: form.first_name,
      last_name: form.last_name || null,
      sex: form.sex || null,
      goal: form.goal || null,
      age: form.age ? parseInt(form.age) : null,
      height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
      weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
      activity_level: form.activity_level || null,
      onboarding_completed: true,
    }).eq("id", user.id);
    navigate("/dashboard", { replace: true });
  };

  const canContinue = () => {
    switch (step) {
      case 1: return form.first_name.trim().length > 0;
      case 2: return form.sex !== "";
      case 3: return form.goal !== "";
      case 4: return form.age !== "" && form.height_cm !== "" && form.weight_kg !== "";
      case 5: return form.activity_level !== "";
      case 6: return true;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress bar */}
      <div className="px-6 pt-6 pb-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">{step}/{TOTAL_STEPS}</span>
          {step < TOTAL_STEPS && (
            <span className="text-xs text-primary font-medium">
              {transitionMessages[step]}
            </span>
          )}
        </div>
        <Progress value={(step / TOTAL_STEPS) * 100} className="h-1.5" />
      </div>

      {/* Content */}
      <div className={`flex-1 flex flex-col justify-center px-6 py-8 transition-all duration-300 ${transitioning ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}>
        
        {/* STEP 1 — Identity */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold">Comment tu t'appelles ?</h1>
              <p className="text-muted-foreground text-sm mt-1">On commence par les bases.</p>
            </div>
            <div className="space-y-3">
              <Input
                placeholder="Prénom"
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="h-12 text-base bg-card border-border/50"
                autoFocus
              />
              <Input
                placeholder="Nom (optionnel)"
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className="h-12 text-base bg-card border-border/50"
              />
            </div>
          </div>
        )}

        {/* STEP 2 — Sex */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold">Tu es...</h1>
              <p className="text-muted-foreground text-sm mt-1">Pour adapter tes recommandations.</p>
            </div>
            <div className="space-y-3">
              {["Homme", "Femme"].map((s) => (
                <button
                  key={s}
                  onClick={() => setForm({ ...form, sex: s })}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
                    form.sex === s
                      ? "border-primary bg-primary/10"
                      : "border-border/50 bg-card hover:border-border"
                  }`}
                >
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{s}</p>
                    {s === "Femme" && (
                      <p className="text-xs text-muted-foreground">Active le suivi du cycle féminin</p>
                    )}
                  </div>
                  {form.sex === s && (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <ChevronRight className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3 — Goal */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold">Quel est ton objectif ?</h1>
              <p className="text-muted-foreground text-sm mt-1">Choisis ce qui te correspond le mieux.</p>
            </div>
            <div className="space-y-3">
              {objectives.map((obj) => (
                <button
                  key={obj.value}
                  onClick={() => setForm({ ...form, goal: obj.value })}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
                    form.goal === obj.value
                      ? "border-primary bg-primary/10"
                      : "border-border/50 bg-card hover:border-border"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    form.goal === obj.value ? "bg-primary/20" : "bg-secondary"
                  }`}>
                    <obj.icon className={`w-5 h-5 ${form.goal === obj.value ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{obj.value}</p>
                    <p className="text-xs text-muted-foreground">{obj.desc}</p>
                  </div>
                  {form.goal === obj.value && (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <ChevronRight className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4 — Physical data */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold">Tes données physiques</h1>
              <p className="text-muted-foreground text-sm mt-1">Pour personnaliser ton plan.</p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Âge</label>
                <Input
                  type="number"
                  placeholder="25"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="h-12 text-base bg-card border-border/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Taille (cm)</label>
                <Input
                  type="number"
                  placeholder="175"
                  value={form.height_cm}
                  onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                  className="h-12 text-base bg-card border-border/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Poids (kg)</label>
                <Input
                  type="number"
                  placeholder="75"
                  value={form.weight_kg}
                  onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                  className="h-12 text-base bg-card border-border/50"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5 — Level */}
        {step === 5 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold">Ton niveau</h1>
              <p className="text-muted-foreground text-sm mt-1">Pas de jugement, juste de la clarté.</p>
            </div>
            <div className="space-y-3">
              {levels.map((lvl) => (
                <button
                  key={lvl.value}
                  onClick={() => setForm({ ...form, activity_level: lvl.value })}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
                    form.activity_level === lvl.value
                      ? "border-primary bg-primary/10"
                      : "border-border/50 bg-card hover:border-border"
                  }`}
                >
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{lvl.value}</p>
                    <p className="text-xs text-muted-foreground">{lvl.desc}</p>
                  </div>
                  {form.activity_level === lvl.value && (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <ChevronRight className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 6 — Welcome */}
        {step === 6 && (
          <div className="space-y-8 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Flame className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Bienvenue dans KAIROS</h1>
              <p className="text-muted-foreground mt-2">Ton cadre commence aujourd'hui.</p>
            </div>
            <p className="text-sm text-muted-foreground italic">
              "La discipline bat le talent quand le talent ne travaille pas."
            </p>
          </div>
        )}
      </div>

      {/* Bottom button */}
      <div className="px-6 pb-8">
        {step < TOTAL_STEPS ? (
          <Button
            onClick={goNext}
            disabled={!canContinue()}
            className="w-full h-12 text-base font-semibold gap-2"
          >
            Continuer
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handleFinish}
            className="w-full h-12 text-base font-semibold gap-2"
          >
            Accéder à mon plan
            <ArrowRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
