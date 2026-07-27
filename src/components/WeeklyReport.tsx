import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ScrollText, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { weekStartISO } from "@/lib/dietContract";

/** Bilan hebdomadaire narratif — 1 génération IA par semaine, mise en cache. */
const WeeklyReport = () => {
  const { user } = useAuth();
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const week_start = weekStartISO();
      const [{ data: cached }, { data: checks }] = await Promise.all([
        supabase
          .from("weekly_reports")
          .select("content")
          .eq("user_id", user.id)
          .eq("week_start", week_start)
          .maybeSingle(),
        supabase
          .from("diet_checks")
          .select("check_date")
          .eq("user_id", user.id)
          .gte("check_date", week_start),
      ]);
      if (cancelled) return;
      if (cached?.content) setContent(cached.content);
      setAvailable((checks?.length ?? 0) >= 3);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("weekly-review");
      if (fnError) throw fnError;
      if (data?.content) setContent(data.content);
      else setError(data?.error ?? "Bilan indisponible pour le moment.");
    } catch {
      setError("Bilan indisponible pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  if (!available && !content) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 space-y-3"
    >
      <div className="flex items-center gap-2">
        <ScrollText className="w-4 h-4 text-primary" />
        <p className="text-sm font-semibold">Bilan de la semaine</p>
      </div>
      {content ? (
        <p className="text-xs text-muted-foreground leading-relaxed">{content}</p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Un résumé calme de ta semaine, écrit à partir de tes réponses.
          </p>
          <button
            onClick={generate}
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 border border-primary/40 text-primary press-tap disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? "Rédaction en cours…" : "Générer mon bilan"}
          </button>
        </>
      )}
      {error && <p className="text-[11px] text-stack-safety">{error}</p>}
    </motion.div>
  );
};

export default WeeklyReport;