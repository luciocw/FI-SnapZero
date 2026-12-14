import { test, expect } from "vitest";
import { schema } from "./store";
const save = {
  v: 1,
  name: "Alex",
  seed: 10,
  pos: "WR",
  long: false,
  daily: false,
  rookie: true,
  turns: [{ lane: 0, prep: 1, tick: 90 }],
};
test("save round trip and invalid input", () => {
  expect(schema.parse(JSON.parse(JSON.stringify(save)))).toEqual(save);
  for (const invalid of [
    { seed: 0 },
    { v: 9 },
    { long: true, daily: true },
    { turns: [{ lane: 3, prep: 1, tick: 90 }] },
    { turns: Array(4).fill(save.turns[0]) },
  ]) {
    expect(schema.safeParse({ ...save, ...invalid }).success).toBe(false);
  }
});
