import { motion } from "framer-motion";
import { Flame, Shield, ArrowRight, CalendarClock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDietContract } from "@/hooks/useDietContract";
import { weekdayLabel } from "@/data/supportMessages";

/**
 * Bloc n°1 du Dashboard : la promesse de l'app.
 * Série, jokers restants et question du jour si elle n'est pas répondue.
 */
const DisciplineContract = () => {
  const navigate = useNavigate();
  const { streak, jokersRemaining, jokersTotal, todayStatus, heldThisWeek, pattern, loading } =
    useDietContract();

  const answered = todayStatus !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5 space-y-4 premium-shadow"
    >
      <div className="flex items-start gap-4">
        <motion.div
          animate={streak > 0 ? { scale: [1, 1.08, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2.4 }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            streak > 0 ? "bg-primary/15" : "bg-muted"
          }`}
        >
          <Flame className={`w-6 h-6 ${streak > 0 ? "text-primary" : "text-muted-foreground"}`} />
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-primary font-semibold">
            Contrat de discipline
          </p>
          <p className="text-2xl font-bold leading-tight mt-0.5">
            {loading ? "–" : streak}
            <span className="text-sm text-muted-foreground font-medium ml-1">
              jour{streak > 1 ? "s" : ""} tenus
            </span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {heldThisWeek}/7 jours tenus cette semaine
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="flex items-center gap-1 justify-end">
            <Shield className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-sm font-semibold">
              {jokersRemaining}/{jokersTotal}
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5">jokers</p>
        </div>
      </div>

      {pattern && (
        <div className="flex items-start gap-2 rounded-lg p-3 bg-stack-recovery/10 border border-stack-recovery/30">
          <CalendarClock className="w-4 h-4 mt-0.5 shrink-0 text-stack-recovery" />
          <p className="text-xs leading-relaxed">
            Tu craques souvent le <strong>{weekdayLabel(pattern.weekday)}</strong>. Ce n'est pas un
            manque de volonté : c'est un moment à préparer autrement.
          </p>
        </div>
      )}

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate("/check")}
        className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 press-tap ${
          answered
            ? "border border-border text-muted-foreground"
            : "bg-primary text-primary-foreground"
        }`}
      >
        {answered ? "Réponse du jour enregistrée" : "As-tu tenu ta diet aujourd'hui ?"}
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
};

export default DisciplineContract;