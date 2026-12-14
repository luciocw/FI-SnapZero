import { test, expect } from "vitest";
import { challenge, replay } from "./share";
test("replay excludes player data and preserves setup", () => {
  const s = replay(new URLSearchParams("replay=982-EDGE-1"))!;
  const link = challenge("https://example.org/game?token=private#secret", {
    ...s,
    name: "Sam",
  });
  expect(link.href).toBe("https://example.org/game?v=1&replay=982-EDGE-1");
  expect(replay(link.searchParams)).toEqual(s);
});
test("calendar and invalid links", () => {
  const week = Array.from(
    { length: 7 },
    (_, i) => replay(new URLSearchParams("daily=" + (20261214 + i)))?.pos,
  );
  expect(new Set(week).size).toBe(7);
  for (const value of [
    "daily=20260231",
    "daily=1",
    "v=7&daily=20261214",
    "replay=3-X-0",
    "replay=0-QB-1",
  ])
    expect(replay(new URLSearchParams(value))).toBeUndefined();
});
