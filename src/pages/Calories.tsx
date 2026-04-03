import { useState } from "react";
import { Sparkles, Loader2, Flame, Beef, Wheat, Droplets, Leaf } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type NutritionItem = { name: string; calories: number; quantity: string };
type NutritionResult = {
  name: string;
  calories: number;
  proteins: number;
  carbs: number;
  fats: number;
  fiber: number;
  summary: string;
  items: NutritionItem[];
};

const Calories = () => {
  const [meal, setMeal] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionResult | null>(null);

  const analyze = async () => {
    if (!meal.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("estimate-calories", {
        body: { meal: meal.trim() },
      });

      if (error) {
        toast.error("Erreur lors de l'analyse");
        console.error(error);
        return;
      }

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      setResult(data as NutritionResult);
    } catch (e) {
      toast.error("Erreur de connexion");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const macros = result
    ? [
        { label: "Protéines", value: `${result.proteins}g`, icon: Beef, color: "text-blue-400" },
        { label: "Glucides", value: `${result.carbs}g`, icon: Wheat, color: "text-amber-400" },
        { label: "Lipides", value: `${result.fats}g`, icon: Droplets, color: "text-orange-400" },
        { label: "Fibres", value: `${result.fiber}g`, icon: Leaf, color: "text-emerald-400" },
      ]
    : [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Outil Calories IA</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Décris ton repas, obtiens une estimation instantanée
        </p>
      </div>

      {/* Input */}
      <div className="glass-card p-4 space-y-3">
        <textarea
          value={meal}
          onChange={(e) => setMeal(e.target.value)}
          placeholder="Ex: Un bowl de riz avec du poulet grillé, des brocolis et de la sauce soja..."
          className="w-full bg-transparent border border-border/50 rounded-lg p-3 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none min-h-[100px]"
          rows={3}
        />
        <button
          onClick={analyze}
          disabled={loading || !meal.trim()}
          className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all hover:opacity-90"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Analyse en cours...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Analyser mon repas
            </>
          )}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-fade-in">
          {/* Calories header */}
          <div className="glass-card p-5 text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              {result.name}
            </p>
            <div className="flex items-center justify-center gap-2">
              <Flame className="w-6 h-6 text-primary" />
              <span className="text-4xl font-bold">{result.calories}</span>
              <span className="text-muted-foreground text-sm mt-2">kcal</span>
            </div>
          </div>

          {/* Macros grid */}
          <div className="grid grid-cols-2 gap-2">
            {macros.map((m) => (
              <div key={m.label} className="glass-card p-3 flex items-center gap-3">
                <m.icon className={`w-4 h-4 ${m.color}`} />
                <div>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                  <p className="text-sm font-semibold">{m.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Items breakdown */}
          {result.items && result.items.length > 0 && (
            <div className="glass-card p-4 space-y-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                Détail par aliment
              </p>
              {result.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0"
                >
                  <div>
                    <p className="text-xs font-medium">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground">{item.quantity}</p>
                  </div>
                  <p className="text-xs font-semibold">{item.calories} kcal</p>
                </div>
              ))}
            </div>
          )}

          {/* Summary */}
          <div className="glass-card p-4 border-l-2 border-primary/50">
            <p className="text-xs italic text-muted-foreground">💡 Conseil</p>
            <p className="text-sm mt-1">{result.summary}</p>
          </div>
        </div>
      )}

      {/* Examples */}
      {!result && !loading && (
        <div className="space-y-2">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Exemples de descriptions
          </p>
          {[
            "Un sandwich jambon-beurre avec une pomme",
            "Salade César avec poulet grillé et parmesan",
            "2 œufs brouillés, 2 tartines de pain complet avec du beurre de cacahuète",
            "Un bol de pâtes carbonara avec un verre de jus d'orange",
          ].map((ex) => (
            <button
              key={ex}
              onClick={() => setMeal(ex)}
              className="w-full text-left glass-card p-3 text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all"
            >
              "{ex}"
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Calories;
