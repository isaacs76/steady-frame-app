import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Flower2, Sparkles, Moon, Calendar, Apple, Bed, Dumbbell, Cookie } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Phase = {
  key: string;
  name: string;
  icon: typeof Heart;
  intro: string;
  nutrition: string;
  recovery: string;
  training: string;
  cravings: string;
};

const PHASES: Record<string, Phase> = {
  menstrual: {
    key: "menstrual",
    name: "Phase menstruelle",
    icon: Moon,
    intro: "Ton corps demande de la douceur. Écoute-le.",
    nutrition: "Privilégie le fer (lentilles, épinards, viande rouge) et les oméga-3. Hydrate-toi bien.",
    recovery: "Sommeil prioritaire. Étirements doux, bain chaud, respiration.",
    training: "Marche, yoga, mobilité. Pas la peine de forcer.",
    cravings: "Le chocolat noir 70%+ est ton allié. Une carré, pas la tablette.",
  },
  follicular: {
    key: "follicular",
    name: "Phase folliculaire",
    icon: Sparkles,
    intro: "Ton énergie remonte. C'est le moment de pousser.",
    nutrition: "Protéines + glucides complexes. Ton métabolisme est efficace.",
    recovery: "Sommeil normal, récupération rapide. Profite-en.",
    training: "Force, intensité, nouveaux défis. Ton corps suit.",
    cravings: "Faibles. Reste sur tes habitudes saines, c'est facile en ce moment.",
  },
  ovulation: {
    key: "ovulation",
    name: "Phase d'ovulation",
    icon: Flower2,
    intro: "Pic d'énergie et de confiance. Ton corps brille.",
    nutrition: "Légumes croquants, anti-oxydants, fibres. Mange clair et coloré.",
    recovery: "Excellente récupération. Hydratation +10%.",
    training: "Performance maximale. C'est le moment des PR.",
    cravings: "Quasi nulles. Tu es alignée, profite-en.",
  },
  luteal: {
    key: "luteal",
    name: "Phase lutéale",
    icon: Heart,
    intro: "L'énergie baisse doucement. C'est normal, pas une faiblesse.",
    nutrition: "Magnésium (amandes, cacao), glucides lents, moins de sel. Évite le sucre raffiné.",
    recovery: "Sommeil +30 min si possible. Sois patiente avec toi.",
    training: "Modéré. Cardio léger, force technique. Pas de surcharge.",
    cravings: "Fortes pour le sucré. Anticipe : fruits, yaourt grec, chocolat noir. Pas de honte.",
  },
};

function getPhase(lastPeriod: string, cycleLength: number): { phase: Phase; day: number } {
  const last = new Date(lastPeriod);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - last.getTime()) / 86400000);
  const day = ((diff % cycleLength) + cycleLength) % cycleLength + 1;

  let key: string;
  if (day <= 5) key = "menstrual";
  else if (day <= 13) key = "follicular";
  else if (day <= 16) key = "ovulation";
  else key = "luteal";

  return { phase: PHASES[key], day };
}

type CatKey = "nutrition" | "recovery" | "training" | "cravings";

const CATEGORY_META: Record<CatKey, { label: string; icon: typeof Apple; tone: "energy" | "recovery" | "safety"; tint: string; badge: string }> = {
  nutrition: { label: "Nutrition",     icon: Apple,    tone: "energy",   tint: "border-stack-energy/60",   badge: "bg-stack-energy" },
  recovery:  { label: "Récupération",  icon: Bed,      tone: "recovery", tint: "border-stack-recovery/60", badge: "bg-stack-recovery" },
  training:  { label: "Entraînement",  icon: Dumbbell, tone: "energy",   tint: "border-primary/50",        badge: "bg-primary/80" },
  cravings:  { label: "Envies",        icon: Cookie,   tone: "safety",   tint: "border-stack-safety/60",   badge: "bg-stack-safety" },
};

const CategoryCard = ({ k, text }: { k: CatKey; text: string }) => {
  const meta = CATEGORY_META[k];
  const Icon = meta.icon;
  return (
    <div className={`glass-card p-3.5 border-l-2 ${meta.tint} flex gap-3`}>
      <div className={`shrink-0 w-9 h-9 rounded-lg ${meta.badge} flex items-center justify-center`}>
        <Icon className="w-4 h-4 text-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <span className={`inline-block text-[9px] font-bold uppercase tracking-wider ${meta.badge} px-1.5 py-0.5 rounded`}>
          {meta.label}
        </span>
        <p className="text-xs leading-relaxed mt-1.5">{text}</p>
      </div>
    </div>
  );
};

const CycleModule = ({ preview = false }: { preview?: boolean } = {}) => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [editing, setEditing] = useState(false);
  const [periodDate, setPeriodDate] = useState(profile?.cycle_last_period_date ?? "");
  const [length, setLength] = useState(String(profile?.cycle_length ?? 28));
  const [previewDay, setPreviewDay] = useState(3);
  const [simOn, setSimOn] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!preview && (!profile || profile.sex !== "Femme")) return null;

  // Admin preview mode: simulate any phase day for fine-tuning
  if (preview) {
    const hasRealData = !!profile?.cycle_last_period_date;

    if (!simOn) {
      return (
        <div className="glass-card p-4 space-y-3 border-l-2 border-border">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Cycle féminin</h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {hasRealData
              ? "Données de cycle enregistrées sur ce compte. La simulation ci-dessous ne reflète pas ces données."
              : "Aucune donnée enregistrée — configure ton cycle dans Profil."}
          </p>
          <button
            onClick={() => setSimOn(true)}
            className="text-[11px] text-primary font-medium hover:underline press-tap"
          >
            Activer la simulation (aperçu design)
          </button>
        </div>
      );
    }

    const cycleLength = 28;
    const today = new Date();
    const fakeLast = new Date(today);
    fakeLast.setDate(today.getDate() - (previewDay - 1));
    const { phase, day } = getPhase(fakeLast.toISOString().split("T")[0], cycleLength);
    const Icon = phase.icon;
    const items: { k: CatKey; text: string }[] = [
      { k: "nutrition", text: phase.nutrition },
      { k: "recovery",  text: phase.recovery },
      { k: "training",  text: phase.training },
      { k: "cravings",  text: phase.cravings },
    ];
    return (
      <div className="space-y-3">
        <div className="rounded-lg px-3 py-2 border border-stack-safety bg-stack-safety/10 flex items-center justify-between gap-2">
          <p className="text-[10px] uppercase tracking-wider font-bold">
            ⚠ Données simulées — aucune donnée réelle
          </p>
          <button
            onClick={() => setSimOn(false)}
            className="text-[10px] underline shrink-0"
          >
            Quitter
          </button>
        </div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Cycle féminin · Aperçu</h2>
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-muted-foreground">Jour</label>
            <Input
              type="number"
              min={1}
              max={cycleLength}
              value={previewDay}
              onChange={(e) => setPreviewDay(Math.max(1, Math.min(cycleLength, parseInt(e.target.value) || 1)))}
              className="h-8 w-16 text-xs bg-card border-border/50"
            />
          </div>
        </div>
        <div className="glass-card p-4 border-l-2 border-primary/40 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{phase.name}</p>
              <p className="text-[10px] text-muted-foreground">Jour {day} du cycle (simulé)</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground italic leading-relaxed">{phase.intro}</p>
        </div>
        <div className="space-y-2">
          {items.map((it) => (
            <CategoryCard key={it.k} k={it.k} text={it.text} />
          ))}
        </div>
      </div>
    );
  }

  const save = async () => {
    if (!user || !periodDate) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        cycle_last_period_date: periodDate,
        cycle_length: parseInt(length) || 28,
      })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error("Erreur");
      return;
    }
    toast.success("Cycle mis à jour");
    setEditing(false);
    window.location.reload();
  };

  if (!profile.cycle_last_period_date && !editing) {
    return (
      <div className="glass-card p-4 space-y-3 border-l-2 border-border">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Cycle féminin</h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Configure ton cycle dans ton profil pour activer ce module. Aucune donnée n'est
          affichée tant que tu n'as rien renseigné.
        </p>
        <Button onClick={() => setEditing(true)} className="w-full h-10 text-sm">
          Configurer mon cycle
        </Button>
      </div>
    );
  }

  if (!profile.cycle_last_period_date || editing) {
    return (
      <div className="glass-card p-4 space-y-3 border-l-2 border-primary/40">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">Cycle féminin</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Renseigne ton cycle pour des recommandations adaptées. Tes données restent privées.
        </p>
        <div className="space-y-2">
          <div>
            <label className="text-[10px] text-muted-foreground">Premier jour des dernières règles</label>
            <Input
              type="date"
              value={periodDate}
              onChange={(e) => setPeriodDate(e.target.value)}
              className="h-10 text-sm bg-card border-border/50"
            />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground">Durée moyenne du cycle (jours)</label>
            <Input
              type="number"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="h-10 text-sm bg-card border-border/50"
              min={20}
              max={40}
            />
          </div>
          <Button onClick={save} disabled={!periodDate || saving} className="w-full h-10 text-sm">
            {saving ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>
      </div>
    );
  }

  const { phase, day } = getPhase(profile.cycle_last_period_date, profile.cycle_length ?? 28);
  const Icon = phase.icon;

  const items: { k: CatKey; text: string }[] = [
    { k: "nutrition", text: phase.nutrition },
    { k: "recovery",  text: phase.recovery },
    { k: "training",  text: phase.training },
    { k: "cravings",  text: phase.cravings },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Cycle féminin</h2>
        <button
          onClick={() => setEditing(true)}
          className="text-[10px] text-muted-foreground hover:text-primary flex items-center gap-1"
        >
          <Calendar className="w-3 h-3" /> Modifier
        </button>
      </div>

      <div className="glass-card p-4 border-l-2 border-primary/40 space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{phase.name}</p>
            <p className="text-[10px] text-muted-foreground">Jour {day} du cycle</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground italic leading-relaxed">{phase.intro}</p>
      </div>

      <div className="space-y-2">
        {items.map((it) => (
          <CategoryCard key={it.k} k={it.k} text={it.text} />
        ))}
      </div>
    </div>
  );
};

export default CycleModule;