import { test, expect } from "vitest";
import { positions, resolve, situation, type Save } from "./engine";
import { techniqueWindow } from "./technique";
import { schema } from "./store";
test.each(positions)(
  "%s action changes the relevant play and survives export",
  (pos) => {
    const lane: 0 | 1 = pos === "TE" ? 1 : 0;
    const s: Save = {
      v: 1,
      seed: 1,
      name: "Ace",
      pos,
      rookie: true,
      daily: false,
      long: false,
      turns: [],
    };
    while (situation(s, 0).danger !== lane) s.seed++;
    const { center } = situation(s, 0);
    const { start } = techniqueWindow(pos, center);
    const p = {
      lane: pos === "WR" ? (1 as const) : lane,
      prep: pos === "RB" || pos === "WR" ? (1 as const) : (0 as const),
      tick: center + (pos === "WR" || pos === "S" ? 24 : 0),
    };
    const base = resolve(s, 0, p);
    const trained = { ...p, action: start };
    const saved = schema.parse({ ...s, turns: [trained] });
    expect(resolve(saved, 0, saved.turns[0]).chance).toBeGreaterThan(
      base.chance,
    );
    expect(resolve(s, 0, { ...p, action: 0 })).toEqual(base);
    expect(resolve({ ...s, daily: true }, 0, trained)).toEqual(base);
  },
);
