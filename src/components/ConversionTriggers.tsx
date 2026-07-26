import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, TrendingDown, LifeBuoy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { craquageCountLast30Days } from "@/lib/craquageLog";

type Trigger = {
  id: "craquage" | "lowScore";
  icon: typeof TrendingDown;
  text: string;
};

const ConversionTriggers = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trigger, setTrigger] = useState<Trigger | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Priorité 1 : coups durs répétés
      if (craquageCountLast30Days() >= 3) {
        if (!cancelled)
          setTrigger({
            id: "craquage",
            icon: LifeBuoy,
            text: "Tu as eu plusieurs coups durs ce mois-ci. Un accompagnement personnalisé peut vraiment t'aider.",
          });
        return;
      }

      if (!user) return;
      const { data } = await supabase
        .from("daily_checks")
        .select("energy, mood, nutrition_score")
        .eq("user_id", user.id)
        .order("check_date", { ascending: false })
        .limit(3);

      if (!data || data.length < 3) return;
      const lowStreak = data.every((c) => {
        const score = Math.min(
          Math.round((((c.energy || 0) + (c.mood || 0) + (c.nutrition_score || 0)) / 3) * 20),
          100
        );
        return score < 50;
      });
      if (lowStreak && !cancelled) {
        setTrigger({
          id: "lowScore",
          icon: TrendingDown,
          text: "Ton score reste faible depuis 3 jours. Un coach Prime Lab peut identifier pourquoi.",
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!trigger) return null;
  const Icon = trigger.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-3.5 flex items-start gap-3"
      style={{ borderColor: "hsl(43 74% 55% / 0.35)" }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: "hsl(43 74% 55% / 0.14)" }}
      >
        <Icon className="w-4 h-4" style={{ color: "hsl(43 74% 60%)" }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs leading-relaxed">{trigger.text}</p>
        <button
          onClick={() => navigate("/coaching")}
          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
          style={{ color: "hsl(43 74% 62%)" }}
        >
          Découvrir le coaching <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
};

export default ConversionTriggers;
