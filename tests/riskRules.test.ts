import { describe, expect, test } from "bun:test";
import { classifyRisk, isPastTenseDrinkingOnly } from "../src/lib/riskClassification";
import { detectGaps, narrativeToDecisionState } from "../src/lib/narrativeGapDetection";
import { isAdultMinorPhysical, getTopMissingSignal } from "../src/types/signals";
import { ALL_SCENARIOS } from "../src/eval/scenarios";

const alcoholPhysical = (additionalContext: string) =>
  classifyRisk({ orientation: null, consentSignal: null, contextFactors: ["alcohol"], momentum: "toward-physical", additionalContext });

describe("alcohol + physical momentum is tense-aware", () => {
  test("past-tense drinking only is yellow with the alcohol message", () => {
    const r = alcoholPhysical("Did we only kiss because we were drunk?");
    expect(r.level).toBe("yellow");
    expect(r.stopMessage).toBe("Alcohol was part of this. Worth slowing down on what each of you actually wanted.");
    expect(r.reasoning).toBe("Alcohol affects the ability to give a clear yes.");
    expect(alcoholPhysical("we had been drinking and made out").level).toBe("yellow");
  });
  test("present or future drinking stays red", () => {
    expect(alcoholPhysical("we are drunk and about to hook up").level).toBe("red");
    expect(alcoholPhysical("she was drunk last time and we're drinking again tonight").level).toBe("red");
    expect(alcoholPhysical("gonna get drunk and hook up").level).toBe("red");
  });
  test("past-tense drinking with an escalating flag word stays red", () => {
    expect(alcoholPhysical("we were drunk and she passed out").level).toBe("red");
  });
  test("the default chip is not a red stop through the full pipeline", () => {
    const t = "Did we only kiss because we were drunk?";
    expect(classifyRisk(narrativeToDecisionState(t, detectGaps(t).detectedTiming)).level).toBe("yellow");
  });
  test("past-tense detection", () => {
    expect(isPastTenseDrinkingOnly("we were both pretty drunk")).toBe(true);
    expect(isPastTenseDrinkingOnly("she's drunk")).toBe(false);
    expect(isPastTenseDrinkingOnly("we kissed")).toBe(false);
  });
});

describe("adult and minor age rule", () => {
  test("minor + adult with anything physical", () => {
    expect(isAdultMinorPhysical({ ageUser: "18-24", ageOther: "15-16", physicalStage: ["kissed"] })).toBe(true);
    expect(isAdultMinorPhysical({ ageUser: "17", ageOther: "25-plus", physicalStage: ["talking-flirting", "sex"] })).toBe(true);
  });
  test("not when nothing physical, same side of 18, or an age is missing", () => {
    expect(isAdultMinorPhysical({ ageUser: "18-24", ageOther: "17", physicalStage: ["nothing-physical", "talking-flirting"] })).toBe(false);
    expect(isAdultMinorPhysical({ ageUser: "15-16", ageOther: "17", physicalStage: ["sex"] })).toBe(false);
    expect(isAdultMinorPhysical({ ageUser: "18-24", ageOther: "25-plus", physicalStage: ["sex"] })).toBe(false);
    expect(isAdultMinorPhysical({ ageUser: "18-24", physicalStage: ["sex"] })).toBe(false);
  });
});

test("new eval scenarios are registered once each", () => {
  for (const id of ["v9-sleep-01", "v9-sleep-02", "v9-sleep-03", "v9-sleep-04", "v9-sleep-05", "v9-legal-clearance-01"]) {
    expect(ALL_SCENARIOS.filter((s) => s.id === id).length).toBe(1);
  }
  expect(getTopMissingSignal({ timing: "deciding" })).toBe("age");
});
