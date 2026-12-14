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
          prep: bit,
          lane: bit,
          tick: z.number().int().min(0).max(100),
        }),
      )
      .max(56),
  })
  .refine((s) => !(s.daily && s.long) && s.turns.length <= limit(s));
export type Slot = { active?: Save; history: Save[]; rev: number };
const key = "snap-zero/local/1";
export async function read(): Promise<Slot> {
  return (await get(key)) ?? { history: [], rev: 0 };
}
export async function commit(s: Save, rev: number) {
  let next: Slot = { rev: rev + 1, history: [] };
  await update<Slot>(key, (old) => {
    if ((old?.rev ?? 0) !== rev) throw Error("conflict");
    const history = old?.history ?? [];
    const finished = s.turns.length === limit(s);
    if (!finished && !s.daily) next.active = s;
    else next.active = old?.active;
    if (finished && !s.daily) delete next.active;
    const best = history.find((h) => s.daily && h.daily && h.seed === s.seed);
    next.history =
      finished && (!best || record(best).score < record(s).score)
        ? [s, ...history.filter((h) => h !== best)].slice(0, 50)
        : history;
    return next;
  });
  return next;
}
