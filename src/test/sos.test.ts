import { describe, expect, it } from "vitest";
import { BREATHING_SECONDS, SOS_PLANS, breathingPhase, entitlementActive } from "@/lib/sos";

describe("SOS rules", () => {
  it("uses a sixty second breathing step", () => expect(BREATHING_SECONDS).toBe(60));
  it("alternates inhale and exhale every four seconds", () => {
    expect(breathingPhase(0)).toBe("inhale"); expect(breathingPhase(4)).toBe("exhale"); expect(breathingPhase(8)).toBe("inhale");
  });
  it("prices the annual plan at 39.99", () => expect(SOS_PLANS.annual.price).toBe(39.99));
  it("shows the annual monthly equivalent at 3.33", () => expect(SOS_PLANS.annual.monthlyEquivalent).toBe(3.33));
  it("provides seven trial days annually", () => expect(SOS_PLANS.annual.trialDays).toBe(7));
  it("prices the monthly plan at 6.99", () => expect(SOS_PLANS.monthly.price).toBe(6.99));
  it("rejects expired access and accepts non-expiring access", () => {
    expect(entitlementActive("2026-01-01T00:00:00Z", Date.parse("2026-11-01T00:00:00Z"))).toBe(false);
    expect(entitlementActive(null)).toBe(true);
    expect(entitlementActive("2027-01-01T00:00:00Z", Date.parse("2026-11-01T00:00:00Z"))).toBe(true);
  });
});