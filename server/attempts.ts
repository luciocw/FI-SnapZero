import { day } from "../src/random";
import { verify } from "./ranking";

// The API must derive "account" from the verified FI session and supply
// server time. Never pass through an account or score sent by a client.
type SQLValue = number | Uint8Array;
export type Run = (sql: string, ...params: SQLValue[]) => Promise<number>;

export const reserveSQL =
  "INSERT INTO daily_attempts(day,user,started) VALUES(?,?,?) ON CONFLICT(day,user) DO NOTHING";
export const submitSQL = `INSERT INTO daily_results(day,user,points,finished)
SELECT day,user,?,? FROM daily_attempts WHERE day=? AND user=? AND started<=?
ON CONFLICT(day,user) DO NOTHING`;
export function reserve(run: Run, account: Uint8Array, now: Date) {
  return run(reserveSQL, day(now), account, now.getTime());
}
export async function submit(
  run: Run,
  account: Uint8Array,
  payload: unknown,
  now: Date,
) {
  const points = verify(payload, now);
  const written = await run(
    submitSQL,
    points,
    now.getTime(),
    day(now),
    account,
    now.getTime(),
  );
  return written === 1 ? points : null;
}
