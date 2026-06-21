import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Check, UtensilsCrossed, Sunrise, Sun, Moon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { usePremium } from "@/hooks/usePremium";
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
};

const slotMeta = {
  matin: { label: "Matin", icon: Sunrise },
  midi: { label: "Midi", icon: Sun },
  soir: { label: "Soir", icon: Moon },
} as const;

const SmartPlates = () => {
  const { user } = useAuth();
  const { isPremium } = usePremium();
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
        <span className="text-[10px] text-muted-foreground ml-auto">Fais simple, fais durable.</span>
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
            return (
              <div
                key={tpl.id}
                className={`glass-card p-4 relative overflow-hidden ${locked ? "opacity-90" : ""}`}
              >
                {locked && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 text-[9px] uppercase tracking-wider text-primary bg-primary/15 px-1.5 py-0.5 rounded">
                    <Lock className="w-2.5 h-2.5" /> Premium
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{tpl.name}</p>
                  <p className="text-xs text-primary font-bold tabular-nums">{tpl.kcal} kcal</p>
                </div>
                {tpl.description && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">{tpl.description}</p>
                )}
                <div className="flex gap-3 mt-2">
                  <span className="text-[10px] text-muted-foreground"><b className="text-foreground">{tpl.protein}g</b> P</span>
                  <span className="text-[10px] text-muted-foreground"><b className="text-foreground">{tpl.carbs}g</b> G</span>
                  <span className="text-[10px] text-muted-foreground"><b className="text-foreground">{tpl.fat}g</b> L</span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => validate(tpl)}
                  disabled={validating === tpl.id}
                  className={`mt-3 w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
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
                        <Check className="w-4 h-4" />
                      </motion.span>
                      Validé
                    </>
                  ) : locked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Débloquer Premium
                    </>
                  ) : (
                    "Je valide cette assiette"
                  )}
                </motion.button>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default SmartPlates;