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
  extra?: { pain?: number; focus?: number; hunger?: number } | null;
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

// =====================================================================
// Daily Actions (Dashboard dopamine loop)
// =====================================================================

export type DailyAction = {
  id: string;
  label: string;
  detail?: string;
  kind: "fuel" | "recover" | "reset";
  stack: "energy" | "recovery" | "safety";
  premium?: boolean;
};

const baseActions = (goal: string): DailyAction[] => {
  const fuelLabel =
    goal === "Prise de masse"
      ? "Repas costaud +30g protéines"
      : goal === "Perte de poids"
        ? "Assiette protéines + légumes"
        : "Repas équilibré (P/G/L)";

  return [
    { id: "hydration",   label: "Hydratation 2L d'eau", detail: "Bois régulièrement, pas d'un coup", kind: "fuel",   stack: "energy" },
    { id: "fuel-meal",   label: fuelLabel,              detail: "Le carburant de ta journée",        kind: "fuel",   stack: "energy" },
    { id: "walk",        label: "10 min de marche",     detail: "Post-repas si possible",            kind: "recover", stack: "recovery" },
    { id: "mobility",    label: "5 min mobilité",       detail: "Hanches + épaules",                 kind: "recover", stack: "recovery" },
    { id: "sleep-cutoff",label: "Écrans coupés 22h",    detail: "Sommeil sacré",                     kind: "reset",  stack: "recovery" },
    { id: "magnesium",   label: "Magnésium ce soir",    detail: "300mg bisglycinate · récup système nerveux", kind: "reset", stack: "recovery", premium: true },
  ];
};

export const getDailyActions = (
  profile?: ProfileData | null,
  lastCheck?: (CheckData & { completed_actions?: string[] }) | null,
  context?: { cyclePhase?: "menstrual" | "follicular" | "ovulation" | "luteal" | null }
): { actions: DailyAction[]; adjustment: string | null; mode: "critical" | "optimal" | "standard" } => {
  const goal = profile?.goal || "default";
  let actions = baseActions(goal);

  let adjustment: string | null = null;
  let mode: "critical" | "optimal" | "standard" = "standard";
  const energy = lastCheck?.energy ?? null;
  const sleep = lastCheck?.sleep_hours ?? null;
  const pain = lastCheck?.extra?.pain ?? null;
  const focus = lastCheck?.extra?.focus ?? null;
  const cyclePhase = context?.cyclePhase ?? null;

  const critical = (energy !== null && energy <= 2) || cyclePhase === "menstrual";
  if (critical) mode = "critical";
  else if (energy !== null && energy >= 4) mode = "optimal";

  // === ÉTAT CRITIQUE → bascule "Récupération prioritaire" (dominante bleue)
  if (critical) {
    // Masque les objectifs haute intensité
    actions = actions.filter((a) => a.id !== "fuel-meal" || cyclePhase !== "menstrual");

    if (cyclePhase === "menstrual") {
      adjustment =
        "Phase menstruelle : priorité au fer, oméga-3 et au sommeil. Pas de haute intensité aujourd'hui.";
      actions.unshift(
        { id: "cycle-iron",   label: "Repas riche en fer (lentilles, épinards)", detail: "Compense la perte naturelle", kind: "fuel",    stack: "recovery" },
        { id: "cycle-omega",  label: "Source d'oméga-3",                          detail: "Saumon, sardines, chia, lin", kind: "fuel",    stack: "recovery" },
        { id: "cycle-rest",   label: "Marche légère ou repos",                    detail: "Pas de force, pas d'HIIT",    kind: "recover", stack: "recovery" },
        { id: "cycle-sleep",  label: "Sommeil prioritaire (+30 min)",             detail: "Récupération hormonale",       kind: "reset",   stack: "recovery" }
      );
    } else {
      adjustment =
        "Ajustement Terrain : ajoute 50g de glucides complexes à midi pour ton système nerveux et double ton magnésium ce soir.";
      // Fusion : on remplace l'action magnésium standard par sa version doublée
      // pour éviter les doublons dans "Mes Actions du Jour".
      actions = actions.filter((a) => a.id !== "magnesium");
      actions.unshift(
        { id: "adj-carbs", label: "+50g glucides complexes à midi", detail: "Riz, patate douce ou avoine", kind: "fuel", stack: "recovery" },
        { id: "magnesium", label: "Magnésium ce soir (x2)",          detail: "2×300mg bisglycinate · récup système nerveux", kind: "reset", stack: "recovery" }
      );
    }
  } else if (sleep !== null && sleep <= 2) {
    adjustment =
      "Sommeil court : hydrate-toi davantage et coupe les écrans plus tôt ce soir.";
    actions.unshift({
      id: "adj-hydra",
      label: "+500ml d'eau dans la matinée",
      detail: "Compense la dette de sommeil",
      kind: "fuel",
      stack: "recovery",
    });
  }

  if (pain !== null && pain >= 4) {
    actions.unshift({
      id: "adj-mobility",
      label: "Session mobilité (zéro charge)",
      detail: "Pas de force aujourd'hui",
      kind: "recover",
      stack: "recovery",
    });
  }

  if (focus !== null && focus <= 2) {
    actions.unshift({
      id: "adj-breath",
      label: "Respiration 4-7-8 x 4 cycles",
      detail: "Avant la première tâche",
      kind: "reset",
      stack: "recovery",
    });
  }

  return { actions, adjustment, mode };
};
