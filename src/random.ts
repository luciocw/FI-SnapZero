// Keyed draws keep narrative additions independent of sports outcomes.
export function roll(seed: number, key: string, range: number) {
  let x = seed | 0;
  for (const ch of key) x = Math.imul(x ^ ch.charCodeAt(0), 16777619);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) % range;
}
export function day(now = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
  }).format(now);
  return Number(parts.replaceAll("-", ""));
}
