import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { reserveSQL, submitSQL } from "../server/attempts.ts";
import { top } from "../server/ranking.ts";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("server/ranking.sql", "utf8"));
const reserve = db.prepare(reserveSQL);
const insert = db.prepare(submitSQL);
db.exec("BEGIN");
for (let d = 1; d <= 30; d++) {
  for (let i = 0; i < 10000; i++) {
    const id = Buffer.alloc(16);
    id.writeUInt32BE(i, 12);
    const date = 20261100 + d,
      time = Date.UTC(2026, 10, d, 12) + i;
    reserve.run(date, id, time);
    insert.run((i * 17 + d) % 101, time + 10000, date, id, time + 10000);
  }
}
db.exec("COMMIT");
const statement = db.prepare(top);
const times = Array.from({ length: 1000 }, (_, i) => {
  const start = performance.now();
  if (statement.all((i % 30) + 20261101).length !== 100)
    throw Error("expected 100");
  return performance.now() - start;
}).sort((a, b) => a - b);
console.log({
  bytes: db
    .prepare(
      "SELECT page_count*page_size AS n FROM pragma_page_count,pragma_page_size",
    )
    .get().n,
  p50: times[499],
  p95: times[949],
  plan: db.prepare("EXPLAIN QUERY PLAN " + top).all(1),
});
db.close();
