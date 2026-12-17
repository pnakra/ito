import { describe, expect, mock, test } from "bun:test";

let next: () => Promise<unknown> = async () => ({ data: null, error: null });
mock.module("@/lib/supabase", () => ({ supabase: { functions: { invoke: () => next() } } }));
const { combineRisk, fetchAiRiskTier } = await import("../src/lib/aiRiskTier");

const ai = (tier: "green" | "yellow" | "red", confidence: number) => ({ tier, confidence, categories: [], reason: "" });
const rules = (level: "green" | "yellow" | "red") => ({ level, reasoning: "x" });
const opts = { textIsOriginal: true };

describe("combineRisk", () => {
  test("rules green + AI yellow at any confidence raises to yellow", () => {
    expect(combineRisk(rules("green"), ai("yellow", 5), opts)).toEqual({ level: "yellow", source: "ai-raise-yellow" });
  });
  test("never lowers", () => {
    expect(combineRisk(rules("red"), ai("yellow", 99), opts).level).toBe("red");
    expect(combineRisk(rules("yellow"), ai("green", 99), opts).level).toBe("yellow");
    expect(combineRisk(rules("yellow"), ai("yellow", 99), opts)).toEqual({ level: "yellow", source: "rules" });
  });
  test("confident AI red still raises to red; no AI leaves rules alone", () => {
    expect(combineRisk(rules("green"), ai("red", 80), opts)).toEqual({ level: "red", source: "ai-raise" });
    expect(combineRisk(rules("green"), null, opts)).toEqual({ level: "green", source: "rules" });
  });
});

describe("fetchAiRiskTier failure reasons", () => {
  test("timeout", async () => {
    next = () => new Promise(() => {});
    expect(await fetchAiRiskTier("x", 10)).toEqual({ result: null, reason: "timeout" });
  });
  test("no_tier carries the function's error string", async () => {
    next = async () => ({ data: { tier: null, error: "model overloaded" }, error: null });
    expect(await fetchAiRiskTier("x")).toEqual({ result: null, reason: "no_tier", error: "model overloaded" });
  });
  test("error", async () => {
    next = async () => ({ data: null, error: { message: "boom" } });
    expect(await fetchAiRiskTier("x")).toEqual({ result: null, reason: "error", error: "boom" });
    next = async () => { throw new Error("net"); };
    expect(await fetchAiRiskTier("x")).toEqual({ result: null, reason: "error", error: "net" });
  });
  test("success has no reason", async () => {
    next = async () => ({ data: { tier: "yellow", confidence: 70, categories: ["a"], reason: "r" }, error: null });
    expect(await fetchAiRiskTier("x")).toEqual({ result: { tier: "yellow", confidence: 70, categories: ["a"], reason: "r" } });
  });
});
