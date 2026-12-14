import { z } from "zod";
import { day } from "../src/random";
import { resolve } from "../src/engine";
import { replay } from "../src/share";

const pick = z.union([z.literal(0), z.literal(1)]);
const entry = z.strictObject({
  v: z.literal(1),
  day: z.number().int(),
  prep: pick,
  lane: pick,
  tick: z.number().int().min(0).max(100),
});
// Local result verifier. Authentication and attempt reservation belong to
// the host Worker, never to the browser or the submitted payload.
export function verify(payload: unknown, now: Date) {
  const cmd = entry.parse(payload);
  if (cmd.day !== day(now)) throw Error("expired challenge");
  const start = replay(new URLSearchParams({ daily: String(cmd.day) }));
  if (!start) throw Error("bad date");
  return resolve(start, 0, cmd).points;
}
export const finish =
  "INSERT INTO daily_results(day,user,points,finished) VALUES(?,?,?,?) ON CONFLICT(day,user) DO NOTHING";
export const top =
  "SELECT user,points FROM daily_results WHERE day=? ORDER BY points DESC,finished,user LIMIT 100";
export function capacity(used: number, quota: number, netGrowth30: number) {
  if (
    ![used, quota, netGrowth30].every(Number.isFinite) ||
    quota <= 0 ||
    used < 0
  )
    throw Error("invalid capacity");
  if (used >= quota * 0.8) return "critical";
  if (used >= quota * 0.6 || used + 2 * netGrowth30 >= quota) return "warning";
  return "ok";
}
