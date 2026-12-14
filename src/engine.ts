import { roll } from "./random";
export const teams =
  "ARI ATL BAL BUF CAR CHI CIN CLE DAL DEN DET GB HOU IND JAX KC LAC LAR LV MIA MIN NE NO NYG NYJ PHI PIT SEA SF TB TEN WAS".split(
    " ",
  );
export const positions = [
  "QB",
  "WR",
  "RB",
  "TE",
  "EDGE",
  "CB",
  "S",
  "K",
] as const;
export type Pos = (typeof positions)[number];
export type Pick = 0 | 1;
export type Play = { prep: Pick; lane: Pick; tick: number };
export const sides = (p: Pos) => ["CB", "S", "EDGE"].includes(p);
export const metric: Record<Pos, string> = {
  QB: "PASS YDS",
  RB: "RUSH YDS",
  WR: "REC YDS",
  TE: "REC YDS",
  EDGE: "SACKS",
  S: "INT",
  CB: "INT",
  K: "FG",
};
export type Start = {
  seed: number;
  pos: Pos;
  name: string;
  long: boolean;
  rookie: boolean;
  daily: boolean;
};
export type Save = Start & { v: 1; turns: Play[] };
export const rounds = (s: Start) => (s.daily ? 1 : s.long ? 4 : 1);
export const seasons = (s: Start) =>
  s.daily ? 1 : s.long ? 8 + roll(s.seed, "length", 7) : 3;
export const limit = (s: Start) => seasons(s) * rounds(s);
export const city = (s: Start) => teams[roll(s.seed, "team", 32)];
export function situation(s: Start, i: number) {
  const key = s.pos + i;
  const danger = roll(s.seed, key + "coverage", 2);
  const center = 32 + roll(s.seed, key + "window", 37);
  return {
    danger,
    center,
    home: city(s),
    away: teams[
      (teams.indexOf(city(s)) + 1 + roll(s.seed, key + "away", 31)) % 32
    ],
  };
}
export function resolve(s: Start, i: number, p: Play) {
  const { danger, center } = situation(s, i);
  const trained = p.prep === p.lane;
  const open = p.lane !== danger;
  const timed = Math.abs(p.tick - center) <= (trained ? 19 : 11);
  const chance = Math.min(
    98,
    12 +
      Number(open) * 36 +
      Number(timed) * 31 +
      Number(trained) * 17 +
      (s.rookie ? 0 : 2),
  );
  const win = roll(s.seed, s.pos + i + "finish", 100) < chance;
  return {
    win,
    open,
    timed,
    trained,
    chance,
    points:
      (win ? 50 : 0) + (timed ? 20 : 0) + (open ? 20 : 0) + (trained ? 10 : 0),
  };
}
export function record(s: Save) {
  const results = s.turns.map((p, i) => resolve(s, i, p));
  const years = [];
  let team = city(s),
    trust = s.rookie ? 35 : 55,
    health = 100,
    earnings = 0;
  const n = rounds(s);
  for (let y = 0; y < Math.floor(results.length / n); y++) {
    const series = results.slice(y * n, (y + 1) * n);
    const wins = series.filter((r) => r.win).length;
    trust = Math.max(5, Math.min(100, trust + Math.round((24 * wins) / n) - 9));
    const injury = roll(s.seed, "body" + y, 100) < 12;
    health = Math.max(40, Math.min(100, health + (injury ? -24 : 6)));
    const form = ((0.55 + trust / 160) * health) / 100;
    const w = Math.max(
      0,
      Math.min(
        17,
        Math.round(roll(s.seed, "team" + y, 8) + (6 * wins) / n + 3 * form),
      ),
    );
    const title =
      w >= 10 && series.at(-1)!.win && roll(s.seed, "playoffs" + y, 10) < w - 7;
    const stat = Math.round(
      { QB: 3700, WR: 990, RB: 1040, TE: 770, K: 28, CB: 4, S: 4, EDGE: 10 }[
        s.pos
      ] *
        form *
        (0.8 + roll(s.seed, "stats" + y, 41) / 100),
    );
    const salary = Math.round(
      (s.pos === "QB" ? 25 : s.pos === "K" ? 4 : 12) * form * (y < 2 ? 0.3 : 1),
    );
    earnings += salary;
    years.push({
      team,
      w,
      title,
      stat,
      trust,
      health,
      injury,
      salary,
      earnings,
    });
    if (y % 3 === 1 && trust < 60) team = teams[(teams.indexOf(team) + 7) % 32];
  }
  return {
    years,
    team,
    results,
    score: results.reduce((a, r) => a + r.points, 0),
    titles: years.filter((y) => y.title).length,
  };
}
