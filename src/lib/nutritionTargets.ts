// Personnalisation des macros selon le profil utilisateur.
// Mifflin-St Jeor + facteur d'activité + ajustement objectif.

type ProfileLike = {
  sex?: string | null;
  age?: number | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  activity_level?: string | null;
  goal?: string | null;
};

const ACTIVITY: Record<string, number> = {
  "Sédentaire": 1.2,
  "Léger": 1.375,
  "Modéré": 1.55,
  "Actif": 1.725,
  "Très actif": 1.9,
};

const GOAL_DELTA: Record<string, number> = {
  "Perte de poids": -0.18,
  "Prise de masse": 0.12,
  "Remise en forme": -0.05,
  "Maintien": 0,
  "Performance": 0.08,
};

// Part calorique de chaque créneau dans la journée.
export const SLOT_SHARE = {
  matin: 0.28,
  midi: 0.38,
  soir: 0.34,
} as const;

export type Slot = keyof typeof SLOT_SHARE;

export function computeDailyKcal(p: ProfileLike | null | undefined): number {
  if (!p?.weight_kg || !p?.height_cm || !p?.age) return 2000;
  const w = Number(p.weight_kg);
  const h = Number(p.height_cm);
  const a = Number(p.age);
  const sexBase = p.sex === "Femme" ? -161 : 5;
  const bmr = 10 * w + 6.25 * h - 5 * a + sexBase;
  const factor = ACTIVITY[p.activity_level ?? ""] ?? 1.4;
  const delta = GOAL_DELTA[p.goal ?? ""] ?? 0;
  const tdee = bmr * factor * (1 + delta);
  return Math.round(tdee / 10) * 10;
}

export function scaleTemplate(
  tpl: { kcal: number; protein: number; carbs: number; fat: number; slot: Slot },
  dailyKcal: number,
) {
  const target = dailyKcal * SLOT_SHARE[tpl.slot];
  const ratio = tpl.kcal > 0 ? target / tpl.kcal : 1;
  // Garde-fou : pas de variation trop brutale.
  const safeRatio = Math.max(0.6, Math.min(1.6, ratio));
  return {
    kcal: Math.round((tpl.kcal * safeRatio) / 5) * 5,
    protein: Math.round(tpl.protein * safeRatio),
    carbs: Math.round(tpl.carbs * safeRatio),
    fat: Math.round(tpl.fat * safeRatio),
  };
}