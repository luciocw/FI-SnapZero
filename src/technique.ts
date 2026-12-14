import type { Pos, Play } from "./engine";
import type { T } from "./text";

export function technique(pos: Pos, t: T) {
  switch (pos) {
    case "QB":
      return [
        t("Finta de passe", "Pump fake", "Finta de pase"),
        t(
          "Desmarca o alvo treinado",
          "Free your practiced target",
          "Libera al objetivo entrenado",
        ),
      ];
    case "WR":
      return [
        t("Corte seco", "Sharp cut", "Corte rápido"),
        t(
          "Mais tempo para receber no fundo",
          "More time on deep catches",
          "Más tiempo para pases largos",
        ),
      ];
    case "RB":
      return [
        t("Mudar de direção", "Cut back", "Cambiar de dirección"),
        t(
          "Troque de lado sem perder o treino",
          "Switch lanes and keep practice",
          "Cambia de lado sin perder el entrenamiento",
        ),
      ];
    case "TE":
      return [
        t("Bloqueio duplo", "Double block", "Doble bloqueo"),
        t(
          "Neutraliza a pressão ao bloquear",
          "Beat pressure when blocking",
          "Anula la presión al bloquear",
        ),
      ];
    case "EDGE":
      return [
        t("Explosão no snap", "Jump the snap", "Salida explosiva"),
        t(
          "Bônus de 15% se atacar cedo",
          "15% bonus for an early rush",
          "15% extra si atacas pronto",
        ),
      ];
    case "CB":
      return [
        t("Ler os olhos", "Read the QB", "Leer al QB"),
        t(
          "Antecipe por dentro mesmo sob pressão",
          "Jump the inside route under pressure",
          "Anticipa por dentro bajo presión",
        ),
      ];
    case "S":
      return [
        t("Recuar", "Backpedal", "Retroceder"),
        t(
          "Recupere uma cobertura atrasada",
          "Recover late coverage",
          "Recupera una cobertura tardía",
        ),
      ];
    case "K":
      return [
        t("Ajustar ao vento", "Adjust for wind", "Ajustar al viento"),
        t(
          "Compensa o vento com força precisa",
          "Counter wind with precise power",
          "Compensa el viento con fuerza precisa",
        ),
      ];
  }
}
export function techniqueWindow(pos: Pos, center: number) {
  const width = { EDGE: 6, QB: 10, RB: 9, WR: 8, TE: 12, CB: 7, S: 11, K: 8 }[
    pos
  ];
  const start = pos === "EDGE" ? 1 : Math.floor((center - 12 - width) / 2);
  return { start, end: start + width };
}
export function effects(pos: Pos, p: Play, center: number, daily: boolean) {
  const { start, end } = techniqueWindow(pos, center);
  const active =
    !daily && p.action !== undefined && p.action >= start && p.action <= end;
  const delta = p.tick - center;
  const trained = p.lane === p.prep || (active && pos === "RB");
  const evade =
    active &&
    ((pos === "QB" && trained) ||
      (pos === "TE" && p.lane === 1) ||
      (pos === "CB" && p.lane === 0) ||
      (pos === "K" && Math.abs(delta) <= 6));
  const extra =
    active && ((pos === "WR" && p.lane === 1) || (pos === "S" && delta > 0))
      ? 10
      : 0;
  const bonus = active && pos === "EDGE" && delta <= 0 && delta >= -19 ? 15 : 0;
  return { active, trained, evade, extra, bonus };
}
