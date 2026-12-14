import {
  mkdtempSync,
  readFileSync,
  unlinkSync,
  rmdirSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { test, expect } from "vitest";
import { top } from "./ranking";
import { reserveSQL, submitSQL } from "./attempts";

test("restore preserves standings and unfinished reservations", async () => {
  const folder = mkdtempSync(join(tmpdir(), "snap-zero-"));
  const path = join(folder, "snapshot.sqlite");
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync("server/ranking.sql", "utf8"));
    const first = Buffer.alloc(16, 1),
      second = Buffer.alloc(16, 2);
    for (const user of [first, second])
      db.prepare(reserveSQL).run(20261214, user, 5);
    db.prepare(submitSQL).run(75, 9, 20261214, first, 9);
    await backup(db, path);
    const restored = new DatabaseSync(path);
    try {
      expect(
        restored.prepare("PRAGMA integrity_check").get()?.integrity_check,
      ).toBe("ok");
      expect(restored.prepare(top).all(20261214)).toEqual(
        db.prepare(top).all(20261214),
      );
      const submit = restored.prepare(submitSQL);
      expect(submit.run(95, 10, 20261214, first, 10).changes).toBe(0);
      expect(submit.run(80, 10, 20261214, second, 10).changes).toBe(1);
      expect(
        restored
          .prepare(top)
          .all(20261214)
          .map((r) => r.points),
      ).toEqual([80, 75]);
    } finally {
      restored.close();
    }
  } finally {
    db.close();
    if (existsSync(path)) unlinkSync(path);
    rmdirSync(folder);
  }
});
