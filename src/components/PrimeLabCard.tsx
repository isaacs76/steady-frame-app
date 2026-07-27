import { motion } from "framer-motion";
import { Crown, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDietContract } from "@/hooks/useDietContract";
import { weekdayLabel } from "@/data/supportMessages";

const PrimeLabCard = () => {
  const navigate = useNavigate();
  const { pattern } = useDietContract();
  const message = pattern
    ? `Tes ${weekdayLabel(pattern.weekday)}s sont ton point faible. Un coach Prime Lab peut construire une stratégie pour ce jour précis.`
    : "Tu veux aller plus loin ? Un coach Prime Lab peut personnaliser ton plan nutrition et entraînement.";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 relative overflow-hidden premium-shadow"
      style={{ borderColor: "hsl(43 74% 55% / 0.45)" }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(120deg, hsl(43 74% 55% / 0.10), transparent 55%)",
        }}
      />
      <div className="relative space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "hsl(43 74% 55% / 0.16)" }}
          >
            <Crown className="w-4 h-4" style={{ color: "hsl(43 74% 60%)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">Coaching Prime Lab</p>
            <p
              className="text-[9px] uppercase tracking-wider font-bold"
              style={{ color: "hsl(43 74% 60%)" }}
            >
              Accompagnement premium
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Tu veux aller plus loin ? Un coach Prime Lab peut personnaliser ton plan
          nutrition et entraînement.
        </p>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/coaching")}
          className="w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 press-tap"
          style={{
            background: "hsl(43 74% 55% / 0.15)",
            border: "1px solid hsl(43 74% 55% / 0.45)",
            color: "hsl(43 74% 65%)",
          }}
        >
          Découvrir le coaching
          <ArrowRight className="w-3.5 h-3.5" />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default PrimeLabCard;
