import { describe, expect, test } from "bun:test";
import { detectRegion, sexualViolenceSupportText, textLineText } from "../src/lib/crisisResources";

describe("crisis region", () => {
  test("Edmonton is Canada and Alberta", () => expect(detectRegion("America/Edmonton")).toEqual({ country: "ca", alberta: true }));
  test("Toronto is Canada, not Alberta", () => expect(detectRegion("America/Toronto")).toEqual({ country: "ca", alberta: false }));
  test("US zone and unknown default to US", () => {
    expect(detectRegion("America/Chicago").country).toBe("us");
    expect(detectRegion("").country).toBe("us");
  });
  test("Canada swaps RAINN and Crisis Text Line", () => {
    const ca = detectRegion("America/Toronto");
    expect(sexualViolenceSupportText(ca)).not.toContain("RAINN");
    expect(textLineText(ca)).toContain("686868");
    expect(sexualViolenceSupportText(detectRegion("America/Edmonton"))).toContain("1-866-403-8000");
    expect(sexualViolenceSupportText(detectRegion("America/New_York"))).toContain("RAINN");
  });
});
