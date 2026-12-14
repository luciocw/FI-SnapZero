import { get, update } from "idb-keyval";
import { z } from "zod";
import { limit, positions, record, type Save } from "./engine";
const bit = z.union([z.literal(0), z.literal(1)]);
export const schema = z
  .object({
    v: z.literal(1),
    seed: z.number().int().min(1).max(4294967295),
    pos: z.enum(positions),
    daily: z.boolean(),
    long: z.boolean(),
    rookie: z.boolean(),
    name: z.string().trim().min(1).max(24),
    turns: z
      .array(
        z.object({
          decision: bit.optional(),
          action: z.number().int().min(0).max(100).optional(),
          prep: bit,
          lane: bit,
          tick: z.number().int().min(0).max(100),
        }),
      )
      .max(56),
  })
  .refine((s) => !(s.daily && s.long) && s.turns.length <= limit(s));
export type Slot = { active?: Save; full?: Save; history: Save[]; rev: number };
function storageKey(account: string) {
  if (!account) return "snap-zero/local/1";
  if (!/^[0-9a-f]{64}$/.test(account)) throw Error("invalid account");
  return "snap-zero/full/1/" + account;
}
export async function read(account = ""): Promise<Slot> {
  const raw = await get(storageKey(account));
  if (raw === undefined) return { history: [], rev: 0 };
  return z
    .object({
      full: schema
        .refine((s) => s.long && s.turns.length < limit(s))
        .optional(),
      active: schema
        .refine((s) => !s.daily && s.turns.length < limit(s))
        .optional(),
      history: z.array(schema).max(50),
      rev: z.number().int().nonnegative(),
    })
    .parse(raw);
}
export async function commit(s: Save, rev: number, account = "") {
  if (s.long !== Boolean(account)) throw Error("scope");
  let next: Slot = { rev: rev + 1, history: [] };
  await update<Slot>(storageKey(account), (old) => {
    if ((old?.rev ?? 0) !== rev) throw Error("conflict");
    const history = old?.history ?? [];
    const finished = s.turns.length === limit(s);
    next.active = old?.active;
    next.full = old?.full;
    if (!s.daily) {
      const field = s.long ? "full" : "active";
      if (!finished) next[field] = s;
      else if (next[field]?.seed === s.seed) delete next[field];
    }
    const best = history.find((h) => s.daily && h.daily && h.seed === s.seed);
    next.history =
      finished && (!best || record(best).score < record(s).score)
        ? [s, ...history.filter((h) => h !== best)].slice(0, 50)
        : history;
    return next;
  });
  return next;
}
