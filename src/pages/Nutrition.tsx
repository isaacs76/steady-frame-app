import { useState } from "react";
import { Clock, Flame, ChefHat } from "lucide-react";
import { categories, recipes, getRecipeImage } from "@/data/recipes";
import { getDailyQuoteByCategory } from "@/data/mindsetQuotes";

const Nutrition = () => {
  const [activeCategory, setActiveCategory] = useState("breakfast");
  const filtered = recipes.filter((r) => r.category === activeCategory);
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);

  const categoryQuoteMap: Record<string, string> = {
    breakfast: "nutrition",
    snack: "nutrition",
    lunch: "nutrition",
    dinner: "nutrition",
    "pre-workout": "discipline",
    "post-workout": "recovery",
  };

  const dailyQuote = getDailyQuoteByCategory(categoryQuoteMap[activeCategory] || "nutrition");

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Recettes</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Ta bibliothèque de recettes
        </p>
      </div>

      {/* Daily Mindset Quote */}
      <div className="glass-card p-4 border-l-2 border-primary/50">
        <p className="text-xs italic text-muted-foreground">💡 Mindset du jour</p>
        <p className="text-sm font-medium mt-1">"{dailyQuote.quote}"</p>
      </div>

      {/* Category Tabs */}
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
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Recipes */}
      <div className="space-y-3">
        {filtered.map((recipe) => (
          <button
            key={recipe.id}
            onClick={() => setSelectedRecipe(selectedRecipe === recipe.id ? null : recipe.id)}
            className="w-full glass-card p-4 text-left hover:border-primary/30 transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-2xl shrink-0">
                {getRecipeImage(recipe.id)}
              </div>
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
                  ⏰ Moment recommandé : {recipe.timing}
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
