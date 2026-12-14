import { test, expect } from "vitest";
import { roll, day } from "./random";
test("Brasília midnight", () => {
  expect(day(new Date("2026-12-14T02:59Z"))).toBe(20261213);
  expect(day(new Date("2026-12-14T03:00Z"))).toBe(20261214);
});
test("draws are replayable", () => {
  const v = roll(3, "rush", 20);
  roll(3, "dialog", 50);
  expect(roll(3, "rush", 20)).toBe(v);
});
