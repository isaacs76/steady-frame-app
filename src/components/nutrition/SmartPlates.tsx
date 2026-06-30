import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Check, UtensilsCrossed, Sunrise, Sun, Moon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { usePremium } from "@/hooks/usePremium";
import { useProfile } from "@/hooks/useProfile";
import { useDailyState } from "@/hooks/useDailyState";
import { computeDailyKcal, scaleTemplate } from "@/lib/nutritionTargets";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type Template = {
  id: string;
  name: string;
  slot: "matin" | "midi" | "soir";
  items: { food: string; qty: number }[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  is_premium: boolean;
  description: string | null;
  image_url: string | null;
};

const slotMeta = {
  matin: { label: "Matin", icon: Sunrise },
  midi: { label: "Midi", icon: Sun },
  soir: { label: "Soir", icon: Moon },
} as const;

const SmartPlates = () => {
  const { user } = useAuth();
  const { isPremium } = usePremium();
  const { profile } = useProfile();
  const { nutritionBoost } = useDailyState();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [activeSlot, setActiveSlot] = useState<"matin" | "midi" | "soir">("matin");
  const [validating, setValidating] = useState<string | null>(null);
  const [justDone, setJustDone] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("meal_templates").select("*").order("kcal");
      setTemplates(((data as unknown) as Template[]) || []);
    })();
  }, []);

  const dailyKcal = computeDailyKcal(profile);
  const filtered = templates.filter((t) => t.slot === activeSlot);

  const validate = async (tpl: Template) => {
    if (!user) return;
    if (tpl.is_premium && !isPremium) {
      navigate("/premium");
      return;
    }
    setValidating(tpl.id);
    try {
      const { error } = await supabase.from("meals").insert({
        user_id: user.id,
        name: tpl.name,
        meal_date: new Date().toISOString().split("T")[0],
      });
      if (error) throw error;
      setJustDone(tpl.id);
      toast.success(`${tpl.name} validé`);
      setTimeout(() => setJustDone(null), 1500);
    } catch {
      toast.error("Erreur");
    } finally {
      setValidating(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <UtensilsCrossed className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold">Assiette virtuelle</h2>
        <span className="text-[10px] text-muted-foreground ml-auto tabular-nums">
          Cible : {dailyKcal} kcal/j
        </span>
      </div>

      {/* Slot picker */}
      <div className="grid grid-cols-3 gap-2">
        {(["matin", "midi", "soir"] as const).map((s) => {
          const Icon = slotMeta[s].icon;
          const active = activeSlot === s;
          return (
            <motion.button
              key={s}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveSlot(s)}
              className={`glass-card p-3 flex flex-col items-center gap-1 transition-all ${
                active ? "border-primary/50 bg-primary/5" : ""
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
              <span className="text-xs font-medium">{slotMeta[s].label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Plates */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlot}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="space-y-2.5"
        >
          {filtered.map((tpl) => {
            const locked = tpl.is_premium && !isPremium;
            const done = justDone === tpl.id;
            const base = scaleTemplate(tpl, dailyKcal);
            const boosted = nutritionBoost && nutritionBoost.slot === tpl.slot;
            const m = boosted
              ? {
                  kcal: base.kcal + nutritionBoost!.extraKcal,
                  protein: base.protein,
                  carbs: base.carbs + nutritionBoost!.extraCarbs,
                  fat: base.fat,
                }
              : base;
            return (
              <div
                key={tpl.id}
                className={`glass-card p-3 relative overflow-hidden flex gap-3 ${locked ? "opacity-95" : ""} ${boosted ? "border-stack-recovery aura-recovery" : ""}`}
              >
                {boosted && (
                  <span className="absolute top-1.5 right-1.5 z-10 text-[9px] font-bold uppercase tracking-wider bg-stack-recovery text-foreground px-1.5 py-0.5 rounded shadow">
                    {nutritionBoost!.label}
                  </span>
                )}
                {/* Photo culinaire */}
                <div className="shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-secondary/40 relative">
                  {tpl.image_url ? (
                    <img
                      src={tpl.image_url}
                      alt={tpl.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-secondary to-secondary/40" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                </div>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-tight truncate">{tpl.name}</p>
                      {tpl.description && (
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                          {tpl.description}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-primary font-bold tabular-nums shrink-0">
                      {m.kcal} kcal
                    </p>
                  </div>

                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[10px] text-muted-foreground"><b className="text-foreground tabular-nums">{m.protein}g</b> P</span>
                    <span className="text-[10px] text-muted-foreground"><b className="text-foreground tabular-nums">{m.carbs}g</b> G</span>
                    <span className="text-[10px] text-muted-foreground"><b className="text-foreground tabular-nums">{m.fat}g</b> L</span>
                    {locked && (
                      <span className="ml-auto flex items-center gap-1 text-[9px] uppercase tracking-wider text-primary bg-primary/15 px-1.5 py-0.5 rounded">
                        <Lock className="w-2.5 h-2.5" /> Premium
                      </span>
                    )}
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => validate(tpl)}
                    disabled={validating === tpl.id}
                    className={`mt-2 w-full py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                      done
                        ? "bg-primary text-primary-foreground"
                        : locked
                          ? "bg-secondary/60 text-muted-foreground"
                          : "bg-primary/15 text-primary hover:bg-primary/25"
                    }`}
                  >
                    {done ? (
                      <>
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500 }}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </motion.span>
                        Validé
                      </>
                    ) : locked ? (
                      <>
                        <Lock className="w-3 h-3" />
                        Débloquer Premium
                      </>
                    ) : (
                      "Je valide cette assiette"
                    )}
                  </motion.button>
                </div>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default SmartPlates;