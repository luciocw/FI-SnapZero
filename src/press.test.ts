import { expect, test } from "vitest";
import { city, record, nextTeam, type Save } from "./engine";
import { rival, honors } from "./press";

test("a rivalry starts after a transfer and follows the last former club", () => {
  const s: Save = {
    v: 1,
    seed: 5,
    pos: "RB",
    name: "Leo",
    long: true,
    daily: false,
    rookie: false,
    turns: [],
  };
  for (let i = 0; i < 24; i++)
    s.turns.push({ lane: 1, prep: 1, decision: 1, tick: 45 });
  const report = record(s);
  expect(rival(s, report, 3)).toBeUndefined();
  expect(rival(s, report, 4)).toBeUndefined();
  expect(rival(s, report, 7)).toBe(city(s));
  expect(rival(s, report, 15)).toBe(city(s));
  expect(rival(s, report, 19)).toBe(nextTeam(city(s)));
  expect(honors(report, (_pt, en) => en)).not.toContain("One club");
});
