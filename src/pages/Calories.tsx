import { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Search, Plus, Trash2, Flame, Beef, Wheat, Droplets, Save, X } from "lucide-react";
import SmartPlates from "@/components/nutrition/SmartPlates";

type Food = {
  id: string;
  name: string;
  category: string;
  calories_per_100g: number;
  proteins_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
};

type MealItem = { food: Food; quantity: number };

const CATEGORIES = [
  "Toutes", "Protéines", "Féculents", "Légumes", "Fruits",
  "Produits laitiers", "Matières grasses", "Snacks", "Boissons", "Sauces"
];

const QUICK_GRAMS = [50, 100, 150, 200, 250, 300];

const Calories = () => {
  const { user } = useAuth();
  const [foods, setFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [mealItems, setMealItems] = useState<MealItem[]>([]);
  const [mealName, setMealName] = useState("Mon repas");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [customGrams, setCustomGrams] = useState("100");
  const [saving, setSaving] = useState(false);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from("foods").select("*").order("name");
      if (error) toast.error("Erreur de chargement");
      setFoods((data as Food[]) || []);
      setLoadingFoods(false);
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    return foods.filter((f) => {
      const matchCat = category === "Toutes" || f.category === category;
      const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [foods, search, category]);

  const addToMeal = (food: Food, grams: number) => {
    setMealItems((prev) => [...prev, { food, quantity: grams }]);
    setSelectedFood(null);
    setCustomGrams("100");
    toast.success(`${food.name} ajouté (${grams}g)`);
  };

  const totals = useMemo(() => {
    return mealItems.reduce(
      (acc, item) => {
        const q = item.quantity / 100;
        return {
          calories: acc.calories + item.food.calories_per_100g * q,
          proteins: acc.proteins + item.food.proteins_per_100g * q,
          carbs: acc.carbs + item.food.carbs_per_100g * q,
          fats: acc.fats + item.food.fats_per_100g * q,
        };
      },
      { calories: 0, proteins: 0, carbs: 0, fats: 0 }
    );
  }, [mealItems]);

  const saveMeal = async () => {
    if (!user || mealItems.length === 0) return;
    setSaving(true);
    try {
      const { data: meal, error: mealError } = await supabase
        .from("meals")
        .insert({ user_id: user.id, name: mealName, meal_date: new Date().toISOString().split("T")[0] })
        .select("id")
        .single();
      if (mealError) throw mealError;

      const items = mealItems.map((item) => ({
        meal_id: meal.id,
        food_id: item.food.id,
        quantity_grams: item.quantity,
      }));
      const { error } = await supabase.from("meal_items").insert(items);
      if (error) throw error;

      toast.success("Repas enregistré");
      setMealItems([]);
      setMealName("Mon repas");
    } catch {
      toast.error("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Calculateur</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Compose ton repas, obtiens tes macros
        </p>
      </div>

      {/* Smart Plates / Assiette virtuelle */}
      <SmartPlates />

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-border/50" />
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Ou compose</span>
        <div className="h-px flex-1 bg-border/50" />
      </div>

      {/* Meal Summary */}
      {mealItems.length > 0 && (
        <div className="glass-card p-4 space-y-3 premium-shadow">
          <div className="flex items-center justify-between">
            <input
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              className="bg-transparent text-sm font-semibold border-b border-transparent focus:border-primary/50 outline-none"
            />
            <span className="text-xs text-muted-foreground">
              {mealItems.length} aliment{mealItems.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex items-center justify-center gap-2 py-1">
            <Flame className="w-5 h-5 text-primary" />
            <span className="text-3xl font-bold">{Math.round(totals.calories)}</span>
            <span className="text-muted-foreground text-sm mt-1">kcal</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Protéines", val: totals.proteins, icon: Beef, color: "text-blue-400" },
              { label: "Glucides", val: totals.carbs, icon: Wheat, color: "text-amber-400" },
              { label: "Lipides", val: totals.fats, icon: Droplets, color: "text-orange-400" },
            ].map((m) => (
              <div key={m.label} className="bg-secondary/50 rounded-lg p-2 text-center">
                <m.icon className={`w-3.5 h-3.5 mx-auto ${m.color}`} />
                <p className="text-xs font-semibold mt-1">{m.val.toFixed(1)}g</p>
                <p className="text-[10px] text-muted-foreground">{m.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            {mealItems.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 px-2 bg-secondary/30 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{item.food.name}</p>
                  <p className="text-[10px] text-muted-foreground">{item.quantity}g</p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold">{Math.round(item.food.calories_per_100g * item.quantity / 100)} kcal</p>
                  <button onClick={() => setMealItems((prev) => prev.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={saveMeal}
            disabled={saving}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement..." : "Enregistrer le repas"}
          </button>
        </div>
      )}

      {/* Gram Selector */}
      {selectedFood && (
        <div className="glass-card p-4 space-y-3 border border-primary/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{selectedFood.name}</p>
            <button onClick={() => setSelectedFood(null)} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Pour 100g : {selectedFood.calories_per_100g} kcal | {selectedFood.proteins_per_100g}g P | {selectedFood.carbs_per_100g}g G | {selectedFood.fats_per_100g}g L
          </p>

          <div className="grid grid-cols-3 gap-2">
            {QUICK_GRAMS.map((g) => (
              <button
                key={g}
                onClick={() => addToMeal(selectedFood, g)}
                className="py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium transition-colors"
              >
                {g}g
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              value={customGrams}
              onChange={(e) => setCustomGrams(e.target.value)}
              placeholder="Grammage"
              className="flex-1 bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary/50"
              min="1"
            />
            <button
              onClick={() => {
                const g = Number(customGrams);
                addToMeal(selectedFood, Number.isFinite(g) && g > 0 ? g : 100);
              }}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {Number.isFinite(Number(customGrams)) && Number(customGrams) > 0 && (
            <div className="bg-secondary/30 rounded-lg p-2 text-center">
              <p className="text-xs text-muted-foreground">
                {customGrams}g = <span className="font-semibold text-foreground">
                  {Math.round(selectedFood.calories_per_100g * Number(customGrams) / 100)} kcal
                </span> | {(selectedFood.proteins_per_100g * Number(customGrams) / 100).toFixed(1)}g P
                | {(selectedFood.carbs_per_100g * Number(customGrams) / 100).toFixed(1)}g G
                | {(selectedFood.fats_per_100g * Number(customGrams) / 100).toFixed(1)}g L
              </p>
            </div>
          )}
        </div>
      )}

      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un aliment..."
            className="w-full bg-secondary/50 border border-border/50 rounded-lg pl-9 pr-3 py-2.5 text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Food List */}
      {loadingFoods ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-1.5">
          {filtered.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-6">Aucun aliment trouvé</p>
          )}
          {filtered.map((food) => (
            <button
              key={food.id}
              onClick={() => { setSelectedFood(food); setCustomGrams("100"); }}
              className={`w-full text-left glass-card p-3 flex items-center justify-between hover:border-primary/30 transition-all ${
                selectedFood?.id === food.id ? "border-primary/50" : ""
              }`}
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{food.name}</p>
                <p className="text-[10px] text-muted-foreground">
                  {food.proteins_per_100g}g P | {food.carbs_per_100g}g G | {food.fats_per_100g}g L
                </p>
              </div>
              <div className="text-right ml-3 shrink-0">
                <p className="text-xs font-semibold">{food.calories_per_100g}</p>
                <p className="text-[10px] text-muted-foreground">kcal/100g</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Calories;
