import { honors } from "./press";
import { useEffect, useRef, useState } from "react";
import {
  alternate,
  city,
  nextTeam,
  dilemma,
  rounds,
  record,
  metric,
  teamColor,
  type Save,
} from "./engine";
import { roll } from "./random";
import { choices, type T } from "./text";

// A small original portrait instead of an image request per player.
export function Portrait({ save, team }: { save: Save; team: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    const ink = "#10142c",
      white = "#fff7df",
      shirt = teamColor(team);
    const tone = roll(save.seed, "complexion", 4);
    const skin = ["#f4b383", "#db8759", "#a2563a", "#773f37"][tone];
    const shade = ["#b96448", "#994533", "#753931", "#4b2731"][tone];
    function box(color: string, x: number, y: number, w: number, h: number) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    box("#253863", 0, 0, 32, 32);
    for (let i = 0; i < 32; i += 3) box("#314474", 0, i, 32, 1);
    box(ink, 6, 4, 20, 17);
    box(ink, 9, 2, 14, 21);
    box(shirt, 8, 4, 16, 7);
    box(shirt, 10, 3, 12, 2);
    box(white, 14, 3, 4, 7);
    box(white, 9, 5, 3, 1);
    box(ink, 5, 10, 22, 4);
    box(shade, 9, 13, 14, 7);
    box(skin, 10, 13, 11, 6);
    box(skin, 11, 17, 10, 5);
    box(shade, 13, 22, 6, 3);
    for (const x of [11, 18]) {
      box(white, x, 14, 3, 2);
      box(ink, x, 14, 2, 2);
      box(ink, x, 16, 3, 1);
    }
    box(shade, 15, 16, 2, 2);
    box(ink, 13, 19, 6, 2);
    box(white, 13, 19, 6, 1);
    if (roll(save.seed, "beard", 2)) box("#452431", 12, 21, 8, 2);
    box(ink, 4, 23, 24, 9);
    box(ink, 2, 25, 28, 7);
    box(shirt, 5, 24, 22, 8);
    box(shirt, 3, 26, 26, 6);
    box(white, 13, 24, 6, 2);
    box(white, 15, 26, 2, 2);
    for (const x of [3, 23]) box("#ffc23e", x, 27, 6, 2);
  }, [team, save.seed]);
  return (
    <canvas className="portrait" width={32} height={32} ref={ref} aria-hidden />
  );
}

export function Legacy({ save, t }: { save: Save; t: T }) {
  const { years, titles } = record(save);
  if (save.daily || !years.length) return null;
  const peak = years.reduce((a, b) => (a.stat > b.stat ? a : b));
  const stat = years.reduce((a, b) => a + b.stat, 0);
  const headline =
    titles >= 3
      ? t("Dinastia", "Dynasty", "Dinastía")
      : titles
        ? t("Um anel no bolso", "Ring secured", "Un anillo en el bolsillo")
        : years.every((y) => y.team === peak.team)
          ? t("Uma camisa só", "One jersey", "Una camiseta")
          : t("Mala sempre pronta", "Always packed", "Maleta lista");
  return (
    <details className="recap">
      <summary>
        ★ {headline} · {stat} {metric[save.pos]}
      </summary>
      <div className="club">
        <Portrait save={save} team={peak.team} />
        {save.name} · {save.pos}
      </div>
      <small>
        {t("Melhor ano", "Peak year", "Mejor año")} · {peak.team} · {peak.stat}{" "}
        {metric[save.pos]}
      </small>
      {honors(record(save), t).map((label) => (
        <small key={label}>★ {label}</small>
      ))}
      {years.map((y, i) => (
        <div className="season" key={i}>
          <b>
            {i + 1} · {y.team}
          </b>
          <span>
            {y.w}–{17 - y.w}
            {y.title ? " ★" : ""}
          </span>
          <span>{y.stat}</span>
          <span>${y.salary}M</span>
        </div>
      ))}
      {years.length > 1 && <Timeline save={save} t={t} />}{" "}
    </details>
  );
}

function Timeline({ save, t }: { save: Save; t: T }) {
  const [selected, setYear] = useState(1);
  const index = selected * rounds(save);
  const original = record(save);
  const scenario = alternate(save, selected);
  const other = record(scenario);
  const first = original.years.at(-1)!,
    second = other.years.at(-1)!;
  const kind = dilemma(save, index);
  const [story, left, right] = choices(
    t,
    kind,
    nextTeam(original.years[selected - 1]?.team ?? city(save)),
  );
  const swapped = scenario.turns[index].decision;
  return (
    <div className="timeline">
      <h2>{t("E se…", "What if…", "¿Y si…?")}</h2>
      <select
        aria-label={t("Temporada", "Season", "Temporada")}
        value={selected}
        onChange={(e) => setYear(+e.target.value)}
      >
        {original.years.map((y, i) => (
          <option key={i} value={i}>
            {t("Ano", "Year", "Año")} {i + 1} · {y.team}
          </option>
        ))}
      </select>
      <p>{story}</p>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>{swapped ? left : right}</th>
            <th>{swapped ? right : left}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>{t("Último time", "Last team", "Último equipo")}</th>
            <td>{first.team}</td>
            <td>{second.team}</td>
          </tr>
          <tr>
            <th>{t("Títulos", "Titles", "Títulos")}</th>
            <td>{original.titles}</td>
            <td>{other.titles}</td>
          </tr>
          <tr>
            <th>{t("Ganhos", "Earnings", "Ingresos")}</th>
            <td>${first.earnings}M</td>
            <td>${second.earnings}M</td>
          </tr>
          <tr>
            <th>{metric[save.pos]}</th>
            <td>{original.years.reduce((a, y) => a + y.stat, 0)}</td>
            <td>{other.years.reduce((a, y) => a + y.stat, 0)}</td>
          </tr>
        </tbody>
      </table>
      <small>
        {t(
          "Mesmas jogadas. Só a decisão do ano mudou. A carreira original continua salva.",
          "Same plays. Only this decision changed. Your original career remains saved.",
          "Mismas jugadas. Solo cambió esta decisión. Tu carrera original sigue guardada.",
        )}
      </small>
    </div>
  );
}
