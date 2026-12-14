import { test, expect } from "vitest";
import {
  positions,
  record,
  limit,
  resolve,
  situation,
  type Save,
} from "./engine";
test("1000 career invariants and replay", () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const s: Save = {
      v: 1,
      seed,
      name: "Rio",
      pos: positions[seed % 8],
      long: seed % 3 !== 0,
      daily: false,
      rookie: true,
      turns: [],
    };
    for (let i = 0; i < limit(s); i++)
      s.turns.push({ prep: i % 2 ? 0 : 1, lane: 0, tick: 50 });
    const r = record(s);
    expect(JSON.stringify(r)).toEqual(
      JSON.stringify(record(structuredClone(s))),
    );
    expect(
      r.years.length >= 3 &&
        r.years.length <= 14 &&
        r.years.every(
          (y) => y.w >= 0 && y.w <= 17 && y.health > 0 && y.stat >= 0,
        ),
    ).toBe(true);
  }
});
test("practice changes the window without rerolling coverage", () => {
  const s: Save = {
    v: 1,
    seed: 90,
    pos: "QB",
    name: "Bob",
    daily: true,
    long: false,
    rookie: false,
    turns: [],
  };
  const tick = situation(s, 0).center + 16;
  expect(resolve(s, 0, { prep: 0, lane: 0, tick }).timed).toBe(true);
  expect(resolve(s, 0, { prep: 1, lane: 0, tick }).timed).toBe(false);
});
