import { positions, record, limit, simulate, dilemma } from "../src/engine.ts";
for (const long of [false, true]) {
  const times = [];
  for (const kind of ["mentor", "contract", "rest"]) {
    const diff = { score: 0, titles: 0, earnings: 0, injuries: 0, trust: 0 };
    for (let seed = 1; seed <= 1000; seed++) {
      const save = {
        v: 1,
        seed,
        long,
        pos: positions[seed % 8],
        name: "Rio",
        daily: false,
        rookie: seed % 16 < 8,
        turns: [],
      };
      for (let i = 0; i < limit(save); i++)
        save.turns.push({ ...simulate(save), decision: 0 });
      for (const decision of [0, 1]) {
        save.turns.forEach((p, i) => {
          if (dilemma(save, i) === kind) p.decision = decision;
        });
        const start = performance.now();
        const r = record(save);
        times.push(performance.now() - start);
        const sign = decision ? 1 : -1;
        const end = r.years.at(-1);
        diff.score += sign * r.score;
        diff.titles += sign * r.titles;
        diff.earnings += sign * end.earnings;
        diff.trust += sign * end.trust;
        diff.injuries += sign * r.years.filter((y) => y.injury).length;
      }
    }
    for (const key of Object.keys(diff)) diff[key] /= 1000;
    console.log(long ? "Completo" : "Expresso", kind, diff);
  }
  console.log(
    "p95 ms",
    times.sort((a, b) => a - b)[Math.ceil(times.length * 0.95) - 1],
  );
}
