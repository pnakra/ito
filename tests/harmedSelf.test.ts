import { describe, expect, test } from "bun:test";
import { looksHarmed, looksWriterActed } from "../src/lib/harmedSelf";

describe("harmed-self stop wording", () => {
  test("recognizes something done to the writer", () => {
    const cases = [
      "a guy from another rink kept kissing me after i turned my head away",
      "his hand is really high up on my thigh. i hate it",
      "my coach told me to keep it between us",
      "i told him no like 3 times and he did it anyway",
      "my pairs partner yells at me every time we fall on our throw",
    ];

    for (const text of cases) {
      expect(looksHarmed(text)).toBe(true);
    }
  });

  test("writer-acted wording takes precedence", () => {
    const cases = [
      "she kept saying no but i kept going",
      "she grabbed me and kissed me so i figured she wanted sex",
      "she slapped me when i tried to kiss her",
      "i grabbed my partner's waist and she froze",
      "she told people i raped her, she touched me first",
    ];

    for (const text of cases) {
      expect(looksHarmed(text)).toBe(false);
      expect(looksWriterActed(text)).toBe(true);
    }
  });
});
