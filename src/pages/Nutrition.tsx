import { useState } from "react";
import { Clock, Flame, ChefHat, Search, Sparkles } from "lucide-react";
import { categories, recipes } from "@/data/recipes";
import Calories from "./Calories";
import { useDailyState } from "@/hooks/useDailyState";

type Tab = "assiettes" | "recettes";

const Nutrition = () => {
  const [tab, setTab] = useState<Tab>("assiettes");
  const { mode } = useDailyState();

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Nutrition</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Assiettes, recettes et calculateur
        </p>
      </div>

      {mode === "critical" && (
        <div className="glass-card p-3 border-stack-recovery aura-recovery flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-stack-recovery flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-xs leading-relaxed">
            Aujourd'hui, privilégie un template d'assiette <b>riche en micronutriments</b> (fer, oméga-3, magnésium) pour compenser ta baisse d'énergie.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 p-1 bg-secondary/40 rounded-xl">
        {(["assiettes", "recettes"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === t
                ? "bg-primary text-primary-foreground shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "assiettes" ? "Assiettes & Calculateur" : "Recettes"}
          </button>
        ))}
      </div>

      {tab === "assiettes" ? <Calories /> : <RecipesPanel />}
    </div>
  );
};

const RecipesPanel = () => {
  const [activeCategory, setActiveCategory] = useState("breakfast");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);
  const filtered = recipes.filter((r) => {
    const matchCat = r.category === activeCategory;
    const matchSearch = !searchTerm || r.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher une recette..."
          className="w-full bg-secondary/50 border border-border/50 rounded-lg pl-9 pr-3 py-2.5 text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-1 focus:ring-primary/50"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => { setActiveCategory(cat.id); setSelectedRecipe(null); }}
            className={`shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              activeCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-6">Aucune recette trouvée</p>
        )}
        {filtered.map((recipe) => (
          <button
            key={recipe.id}
            onClick={() => setSelectedRecipe(selectedRecipe === recipe.id ? null : recipe.id)}
            className="w-full glass-card p-4 text-left hover:border-primary/30 transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{recipe.name}</p>
                <p className="text-[10px] text-primary mt-1">{recipe.benefit}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" /> {recipe.prepTime}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Flame className="w-3 h-3" /> {recipe.calories} kcal
                  </span>
                </div>
              </div>
            </div>

            {selectedRecipe === recipe.id && (
              <div className="mt-3 pt-3 border-t border-border/50 space-y-4 animate-fade-in">
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Ingrédients</p>
                  <div className="flex flex-wrap gap-1.5">
                    {recipe.ingredients.map((ing) => (
                      <span key={ing} className="text-[10px] bg-secondary px-2 py-1 rounded-md text-secondary-foreground">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1">
                    <ChefHat className="w-3 h-3" /> Préparation
                  </p>
                  <ol className="space-y-1.5">
                    {recipe.instructions.map((step, index) => (
                      <li key={index} className="flex gap-2 text-[11px] text-foreground/80">
                        <span className="shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
                          {index + 1}
                        </span>
                        <span className="pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="text-[10px] text-muted-foreground">
                  Moment recommandé : {recipe.timing}
                </p>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Nutrition;