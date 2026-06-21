import { motion } from "framer-motion";
import { Check, Sparkles, ArrowLeft, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { usePremium } from "@/hooks/usePremium";

const benefits = [
  { label: "Algorithme d'ajustement automatique", detail: "Plan adapté à ton énergie chaque matin" },
  { label: "120 recettes exclusives", detail: "Toute la bibliothèque coach débloquée" },
  { label: "Sync Espace Coach", detail: "Notes vocales + suivi direct" },
  { label: "Assiettes virtuelles illimitées", detail: "Repas validés en 1 clic" },
  { label: "Anti-craquage avancé", detail: "Stratégies + journal des déclencheurs" },
];

const Premium = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPremium } = usePremium();

  const subscribe = async () => {
    // TODO: brancher Lovable Payments (Stripe/Paddle). Pour la démo on toggle is_premium.
    if (!user) {
      navigate("/auth");
      return;
    }
    toast.message("Paiements en cours d'intégration", {
      description: "On débloque ton accès en mode démo pour l'instant.",
    });
    await supabase.from("profiles").update({ is_premium: true }).eq("id", user.id);
    setTimeout(() => navigate("/dashboard"), 800);
  };

  return (
    <div className="min-h-screen premium-gradient relative overflow-hidden">
      <div className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 0%, hsl(160 84% 39% / 0.4), transparent 60%)",
        }}
      />
      <div className="relative max-w-md mx-auto px-5 py-6 space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="text-muted-foreground flex items-center gap-1 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-3 text-center pt-4"
        >
          <motion.div
            animate={{ rotate: [0, -6, 6, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="w-16 h-16 mx-auto rounded-2xl bg-primary/20 flex items-center justify-center flame-glow"
          >
            <Crown className="w-8 h-8 text-primary" />
          </motion.div>
          <h1 className="text-3xl font-bold leading-tight">
            Passe à <span className="gradient-text">l'Optimisation Supérieure</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Fais simple. Fais durable. Va plus loin.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-6 space-y-5 premium-shadow"
        >
          <div className="text-center">
            <div className="flex items-end justify-center gap-1">
              <span className="text-5xl font-bold tabular-nums">14,99</span>
              <span className="text-xl font-semibold mb-1">€</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">par mois · sans engagement</p>
          </div>

          <div className="space-y-3">
            {benefits.map((b, i) => (
              <motion.div
                key={b.label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.06 }}
                className="flex items-start gap-3"
              >
                <div className="w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-primary" strokeWidth={3} />
                </div>
                <div>
                  <p className="text-sm font-medium">{b.label}</p>
                  <p className="text-[11px] text-muted-foreground">{b.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            onClick={subscribe}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{ boxShadow: ["0 0 0 0 hsl(160 84% 39% / 0)", "0 0 0 8px hsl(160 84% 39% / 0)"] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {isPremium ? "Déjà premium — Continuer" : "Devenir Premium"}
          </motion.button>

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full text-xs text-muted-foreground hover:text-foreground transition"
          >
            Plus tard
          </button>
        </motion.div>

        <p className="text-[10px] text-muted-foreground text-center px-4 leading-relaxed">
          Annulable à tout moment. Tu gardes l'accès jusqu'à la fin du mois en cours.
        </p>
      </div>
    </div>
  );
};

export default Premium;