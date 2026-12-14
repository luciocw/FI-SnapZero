import { reserve, submit, reserveSQL, submitSQL, type Run } from "./attempts";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test, expect } from "vitest";
import { verify, top, capacity } from "./ranking";
test("official replay uses the server clock and ignores no extra fields", () => {
  const command = { day: 20261214, v: 1, prep: 1, lane: 0, tick: 53 };
  const date = new Date("2026-12-14T03:00:00Z");
  const points = verify(command, date);
  expect(points).toBeGreaterThanOrEqual(0);
  expect(() => verify({ ...command, points: 100 }, date)).toThrow();
  expect(() => verify(command, new Date("2026-12-14T02:59:59Z"))).toThrow();
  for (const tick of [-1, 101, 0.1, NaN])
    expect(() => verify({ ...command, tick }, date)).toThrow();
});
test("only the first result per player counts, with stable ties", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("server/ranking.sql", "utf8"));
  const statement = db.prepare(submitSQL);
  const begin = db.prepare(reserveSQL);
  for (const id of [2, 1]) {
    const user = Buffer.alloc(16, id);
    for (const d of [1, 2]) begin.run(d, user, 8);
    expect(statement.run(70, 9, 1, user, 9).changes).toBe(1);
    expect(statement.run(100, 10, 1, user, 10).changes).toBe(0);
    expect(statement.run(100, 10, 2, user, 10).changes).toBe(1);
  }
  const rows = db.prepare(top).all(1);
  expect(rows).toHaveLength(2);
  expect(rows[0].points).toBe(70);
  expect((rows[0].user as Uint8Array)[0]).toBe(1);
  db.close();
});
test("quota warnings include forecast", () => {
  expect(capacity(20, 100, 0)).toBe("ok");
  expect(capacity(20, 100, 41)).toBe("warning");
  expect(capacity(60, 100, 0)).toBe("warning");
  expect(capacity(80, 100, 0)).toBe("critical");
});

test("a finish needs a reservation for the same day and account, and a retry cannot replace it", async () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync("server/ranking.sql", "utf8"));
    const run: Run = async (sql, ...values) =>
      Number(db.prepare(sql).run(...values).changes);
    const user = Buffer.alloc(16, 1);
    const now = new Date("2026-12-14T06:01:00Z");
    const cmd = { v: 1, day: 20261214, prep: 1, lane: 0, tick: 41 };
    expect(await submit(run, user, cmd, now)).toBeNull();
    expect(await reserve(run, user, now)).toBe(1);
    expect(await reserve(run, user, now)).toBe(0);
    expect(await submit(run, Buffer.alloc(16, 2), cmd, now)).toBeNull();
    expect(
      await submit(run, user, cmd, new Date(now.getTime() - 1)),
    ).toBeNull();
    const results = await Promise.all([
      submit(run, user, cmd, now),
      submit(run, user, { ...cmd, lane: 1 }, now),
    ]);
    expect(results).toEqual([verify(cmd, now), null]);
    expect(
      await submit(
        run,
        user,
        { ...cmd, day: 20261215 },
        new Date("2026-12-15T06:01Z"),
      ),
    ).toBeNull();
  } finally {
    db.close();
  }
});
