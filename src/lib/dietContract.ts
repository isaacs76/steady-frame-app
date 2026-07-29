export type DietStatus = "held" | "broken" | "joker";

export type DietCheck = { check_date: string; status: DietStatus };

export const BASE_JOKERS = 2;

export const WEEKDAYS = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];

export const todayISO = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d.toISOString().split("T")[0];
};

const shiftISO = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

export type ContractState = {
  streak: number;
  jokersUsed: number;
  jokersTotal: number;
  jokersRemaining: number;
  todayStatus: DietStatus | null;
  heldThisWeek: number;
  answeredLast7: number;
  score: number | null;
  pattern: { weekday: number; count: number } | null;
};

/**
 * Calcule l'état du Contrat de Discipline à partir des réponses quotidiennes.
 * Aucun appel API : uniquement de la comparaison de dates.
 */
export function computeContract(
  checks: DietCheck[],
  opts: { bonusJoker?: boolean } = {}
): ContractState {
  const map = new Map<string, DietStatus>();
  for (const c of checks) map.set(c.check_date, c.status);

  const today = todayISO();
  const now = new Date(`${today}T12:00:00`);
  const monthPrefix = today.slice(0, 7);

  const jokersTotal = BASE_JOKERS + (opts.bonusJoker ? 1 : 0);
  const jokersUsed = checks.filter(
    (c) => c.status === "joker" && c.check_date.startsWith(monthPrefix)
  ).length;

  // Série : on remonte jour par jour. "tenu" et "joker" prolongent la série.
  let streak = 0;
  let cursor = map.has(today) ? today : shiftISO(today, -1);
  for (let i = 0; i < 400; i++) {
    const status = map.get(cursor);
    if (status === "held" || status === "joker") {
      streak++;
      cursor = shiftISO(cursor, -1);
    } else {
      break;
    }
  }

  // Jours tenus sur les 7 derniers jours
  let heldThisWeek = 0;
  let answeredLast7 = 0;
  for (let i = 0; i < 7; i++) {
    const s = map.get(shiftISO(today, -i));
    if (s) answeredLast7++;
    if (s === "held" || s === "joker") heldThisWeek++;
  }

  // Détection de pattern : même jour de semaine craqué 3+ fois sur 6 semaines
  const limit = new Date(now);
  limit.setDate(limit.getDate() - 42);
  const byWeekday: number[] = new Array(7).fill(0);
  for (const c of checks) {
    if (c.status !== "broken") continue;
    const d = new Date(`${c.check_date}T12:00:00`);
    if (d < limit) continue;
    byWeekday[d.getDay()]++;
  }
  let pattern: { weekday: number; count: number } | null = null;
  byWeekday.forEach((count, weekday) => {
    if (count >= 3 && (!pattern || count > pattern.count)) pattern = { weekday, count };
  });

  return {
    streak,
    jokersUsed,
    jokersTotal,
    jokersRemaining: Math.max(0, jokersTotal - jokersUsed),
    todayStatus: map.get(today) ?? null,
    heldThisWeek,
    answeredLast7,
    score: answeredLast7 === 0 ? null : Math.round((heldThisWeek / answeredLast7) * 100),
    pattern,
  };
}

export const weekStartISO = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  const offset = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - offset);
  return d.toISOString().split("T")[0];
};