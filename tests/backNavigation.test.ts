import { describe, expect, test } from "bun:test";
import { backDestination } from "../src/lib/backNavigation";

describe("page back navigation", () => {
  test("returns to the previous page instead of a fixed check-in destination", () => {
    expect(backDestination({ idx: 1 }, "/")).toBe(-1);
  });

  test("uses the page fallback for a direct visit", () => {
    expect(backDestination({ idx: 0 }, "/blog")).toBe("/blog");
  });

  test("does not send a direct visitor back outside the app", () => {
    expect(backDestination(null)).toBe("/check-in");
    expect(backDestination({ idx: "1" })).toBe("/check-in");
  });
});