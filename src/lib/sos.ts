export const BREATHING_SECONDS = 60;
export const SOS_PLANS = {
  annual: { price: 39.99, monthlyEquivalent: 3.33, trialDays: 7 },
  monthly: { price: 6.99, trialDays: 0 },
} as const;
export type SosPlanId = keyof typeof SOS_PLANS;
export type SosOutcome = "tenu" | "craque";
export function entitlementActive(expiresAt: string | null, now = Date.now()) {
  return expiresAt === null || new Date(expiresAt).getTime() > now;
}
export function breathingPhase(elapsed: number) {
  return elapsed % 8 < 4 ? "inhale" : "exhale";
}