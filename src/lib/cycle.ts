export type CyclePhaseKey = "menstrual" | "follicular" | "ovulation" | "luteal";

export function getCyclePhase(
  lastPeriod: string | null | undefined,
  cycleLength: number | null | undefined
): { phase: CyclePhaseKey; day: number } | null {
  if (!lastPeriod) return null;
  const len = cycleLength ?? 28;
  const last = new Date(lastPeriod);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - last.getTime()) / 86400000);
  const day = ((diff % len) + len) % len + 1;
  let phase: CyclePhaseKey;
  if (day <= 5) phase = "menstrual";
  else if (day <= 13) phase = "follicular";
  else if (day <= 16) phase = "ovulation";
  else phase = "luteal";
  return { phase, day };
}