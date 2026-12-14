import { stadium } from "./art";
import { record, positions, type Save } from "./engine";

export function weekday(seed: number) {
  const v = String(seed);
  const date = new Date(
    v.slice(0, 4) + "-" + v.slice(4, 6) + "-" + v.slice(6) + "T00:00:00Z",
  );
  if (
    !/^20\d{6}$/.test(v) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10).replaceAll("-", "") !== v
  )
    return -1;
  return date.getUTCDay();
}
export function challenge(base: string, s: Save) {
  const url = new URL(base);
  url.search = "";
  url.hash = "";
  url.searchParams.set("v", "1");
  if (s.daily) url.searchParams.set("daily", String(s.seed));
  else if (!s.long)
    url.searchParams.set("replay", [s.seed, s.pos, +s.rookie].join("-"));
  return url;
}
export function replay(params: URLSearchParams): Save | undefined {
  if (params.has("v") && params.get("v") !== "1") return;
  const date = Number(params.get("daily"));
  const initial = { v: 1 as const, name: "Ace", long: false, turns: [] };
  if (weekday(date) >= 0)
    return {
      ...initial,
      seed: date,
      pos: positions[weekday(date)],
      rookie: true,
      daily: true,
    };
  const parts = params.get("replay")?.split("-");
  if (
    !parts ||
    parts.length !== 3 ||
    !/^\d{1,10}$/.test(parts[0]) ||
    !["0", "1"].includes(parts[2])
  )
    return;
  const seed = Number(parts[0]),
    pos = positions.find((p) => p === parts[1]);
  if (!pos || seed < 1 || seed > 4294967295) return;
  return { ...initial, seed, pos, rookie: parts[2] === "1", daily: false };
}
export async function card(s: Save) {
  await document.fonts.ready;
  const el = document.createElement("canvas");
  el.width = 960;
  el.height = 960;
  const c = el.getContext("2d")!;
  c.fillStyle = "#101a37";
  c.fillRect(0, 0, 960, 960);
  const scene = document.createElement("canvas");
  scene.width = 320;
  scene.height = 180;
  stadium(scene);
  c.imageSmoothingEnabled = false;
  c.drawImage(scene, 0, 0, 960, 540);
  c.font = '90px "Press Start 2P"';
  c.shadowOffsetY = 12;
  c.shadowColor = "#090f22";
  c.fillStyle = "white";
  c.fillText("SNAP", 68, 203);
  c.fillStyle = "#ffce42";
  c.fillText("ZERO", 68, 316);
  c.shadowOffsetY = 0;
  c.font = '800 62px "Barlow Condensed"';
  c.fillText(s.pos + "  /  " + (s.daily ? "#" + s.seed : s.name), 55, 641, 840);
  c.font = '75px "Press Start 2P"';
  c.fillStyle = "white";
  c.fillText(record(s).score + " PTS", 55, 783);
  c.fillStyle = "#96aecf";
  c.font = "600 32px Barlow";
  c.fillText("FANTASY INTEL     /     SNAP ZERO     /     LOCAL", 55, 907);
  const a = document.createElement("a");
  a.href = el.toDataURL();
  a.download = "snap-zero.png";
  a.click();
}
