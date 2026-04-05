type PlanAdvice = {
  fuel: string;
  recover: string;
  reset: string;
};

type ProfileData = {
  goal?: string | null;
  activity_level?: string | null;
};

type CheckData = {
  energy?: number | null;
  mood?: number | null;
  sleep_hours?: number | null;
  nutrition_score?: number | null;
  training?: boolean | null;
};

const fuelByGoal: Record<string, string[]> = {
  "Perte de poids": [
    "Privilégie protéines + légumes aujourd'hui. Réduis les féculents ce soir.",
    "Repas simples et riches en fibres. Évite les snacks transformés.",
    "Focus hydratation : bois 2L d'eau minimum. Mange des légumes à chaque repas.",
    "Réduis les glucides rapides. Privilégie les sources complètes.",
    "Repas léger ce soir. Salade + protéines = combo gagnant.",
  ],
  "Prise de masse": [
    "Augmente les féculents aujourd'hui. Riz, pâtes, patate douce.",
    "Assure 3 repas + 2 collations riches en protéines.",
    "N'oublie pas les lipides sains : amandes, avocat, huile d'olive.",
    "Post-entraînement : whey + banane dans les 30 min.",
    "Vise 2g de protéines par kg de poids de corps.",
  ],
  "Remise en forme": [
    "Équilibre tes repas : protéines, glucides, lipides à chaque assiette.",
    "Privilégie les aliments non transformés. Cuisine simple et rapide.",
    "Hydrate-toi bien. L'eau est la base de la performance.",
    "Mange coloré : plus de légumes variés = plus de micronutriments.",
    "Prépare tes repas à l'avance pour rester constant.",
  ],
  default: [
    "Mange équilibré : protéines, légumes et une source de glucides.",
    "Hydrate-toi régulièrement. L'eau, c'est la base.",
    "Prépare tes repas pour ne pas être pris au dépourvu.",
    "Évite les excès, reste dans la simplicité.",
    "Un repas bien construit vaut mieux que 10 snacks.",
  ],
};

const recoverByEnergy: Record<string, string[]> = {
  low: [
    "Journée repos total. Priorité sommeil et hydratation.",
    "Pas de sport aujourd'hui. Mobilité douce et étirements.",
    "Écoute ton corps. Douche chaude + 8h de sommeil minimum.",
    "Récupération active : marche légère 20 min, pas plus.",
    "Limite les écrans ce soir. Couche-toi 30 min plus tôt.",
  ],
  medium: [
    "Bonne hydratation aujourd'hui. 2 à 3L d'eau.",
    "Si entraînement, garde-le court et efficace.",
    "Étire-toi 10 min ce soir. Ta mobilité en a besoin.",
    "Marche 30 min si tu peux. Ça aidera la récupération.",
    "Couche-toi avant 23h. Le sommeil répare tout.",
  ],
  high: [
    "Tu es en forme. Profite pour un entraînement de qualité.",
    "L'énergie est là. Reste discipliné dans ta nutrition.",
    "Tu peux pousser aujourd'hui, mais n'oublie pas de t'étirer après.",
    "Bonne énergie = bonne session. Va chercher ta meilleure version.",
    "Maintiens ton hydratation même quand tu te sens bien.",
  ],
};

const resetByMood: Record<string, string[]> = {
  low: [
    "Reste structuré. La discipline compense quand la motivation manque.",
    "Ne prends pas de décision impulsive aujourd'hui. Tiens le cadre.",
    "Un jour difficile ne définit pas ta trajectoire. Tiens bon.",
    "Fais l'essentiel, pas plus. Économise ton énergie mentale.",
    "Rappelle-toi pourquoi tu fais ça. Relis ton objectif.",
  ],
  medium: [
    "Reste concentré sur une seule chose aujourd'hui.",
    "Évite les distractions inutiles. Protège ton focus.",
    "Bonne journée en vue si tu restes dans le cadre.",
    "Pas besoin d'être parfait. Juste constant.",
    "Chaque petite action compte. Avance pas à pas.",
  ],
  high: [
    "Excellente énergie mentale. Utilise-la pour avancer sur tes objectifs.",
    "Tu es dans un bon mindset. Garde cette dynamique toute la journée.",
    "Profite de ce bon état pour ancrer tes habitudes.",
    "Le mental est fort. Les résultats suivront.",
    "Capitalise sur cette motivation. Fais quelque chose qui compte.",
  ],
};

const getLevel = (score: number | null | undefined): "low" | "medium" | "high" => {
  if (!score || score <= 2) return "low";
  if (score <= 3) return "medium";
  return "high";
};

const pickDaily = (arr: string[]): string => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return arr[dayOfYear % arr.length];
};

export const getDailyPlan = (profile?: ProfileData | null, lastCheck?: CheckData | null): PlanAdvice => {
  const goal = profile?.goal || "default";
  const fuelPool = fuelByGoal[goal] || fuelByGoal["default"];

  const energyLevel = lastCheck ? getLevel(lastCheck.energy) : "medium";
  const moodLevel = lastCheck ? getLevel(lastCheck.mood) : "medium";

  return {
    fuel: pickDaily(fuelPool),
    recover: pickDaily(recoverByEnergy[energyLevel]),
    reset: pickDaily(resetByMood[moodLevel]),
  };
};
