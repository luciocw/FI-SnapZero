import { city, rounds, type Save, type record } from "./engine";
import type { T } from "./text";
type Report = ReturnType<typeof record>;
export function rival(save: Save, stats: Report, i: number) {
  if (save.daily || (i + 1) % rounds(save) !== 0) return;
  const year = Math.floor(i / rounds(save));
  // A trade puts the previous club on the schedule until the next move.
  for (let y = year; y > 0; y -= 1) {
    if (y % 3 === 1 && save.turns[y * rounds(save)]?.decision === 1)
      return stats.years[y - 1]?.team ?? city(save);
  }
}
export function headline(save: Save, stats: Report, t: T) {
  const year = stats.years.at(-1)!;
  const former = rival(save, stats, save.turns.length - 1);
  const won = stats.results.at(-1)?.win;
  if (former)
    return (
      former +
      " · " +
      (won
        ? t(
            "Ex-clube pede a camisa de volta. Autografada.",
            "Old club wants the jersey back. Signed.",
            "Tu exequipo pide la camiseta. Firmada.",
          )
        : t(
            "Ex-clube manda o replay no grupo da família.",
            "Old club sends the replay to the family chat.",
            "Tu exequipo envía la repetición al chat familiar.",
          ))
    );
  if (year.title)
    return t(
      "A festa foi tão longe que o ônibus voltou sem o técnico.",
      "The party ran so late the bus left without the coach.",
      "La fiesta duró tanto que el autobús se fue sin el entrenador.",
    );
  if (year.injury)
    return t(
      "Departamento médico reserva sua cadeira favorita.",
      "Medical staff save your favorite seat.",
      "Los médicos reservan tu silla favorita.",
    );
  if (year.trust >= 85)
    return t(
      "Técnico entrega a prancheta. E pede sua senha do Wi-Fi.",
      "Coach hands you the clipboard. And asks for your Wi-Fi password.",
      "El entrenador te da la pizarra. Y pide tu clave de wifi.",
    );
  if (year.w < 7)
    return t(
      "Torcida elege o mascote como reforço do ano.",
      "Fans vote mascot signing of the year.",
      "La afición elige al muñeco del equipo como fichaje del año.",
    );
  return won
    ? t(
        "Jornal local já chama a jogada de ensaiada.",
        "Local paper insists the play was rehearsed.",
        "La prensa local insiste en que fue una jugada ensayada.",
      )
    : t(
        "Agente pede para cortar o último lance do vídeo.",
        "Agent asks to cut the last play from the highlight reel.",
        "Tu agente pide cortar la última jugada del vídeo.",
      );
}
export function honors(stats: Report, t: T) {
  const { years, titles, results } = stats;
  const list = [];
  if (titles >= 2 && years.some((y) => y.trust >= 85))
    list.push(t("Hall da Fama", "Hall of Fame", "Salón de la Fama"));
  if (results.some((r) => r.active && r.points === 100))
    list.push(t("Técnica perfeita", "Perfect technique", "Técnica perfecta"));
  if (years.some((y, i) => i > 0 && years[i - 1].injury && y.title))
    list.push(t("Volta por cima", "Comeback", "Gran regreso"));
  if (years.every((y) => y.team === years[0].team))
    list.push(t("Fiel à camisa", "One club", "Un solo equipo"));
  return list;
}
