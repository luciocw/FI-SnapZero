import type { Pos } from "./engine";
export type T = (pt: string, en: string, es: string) => string;
export function options(p: Pos, t: T): [string, string] {
  switch (p) {
    case "QB":
      return [
        t("Passe ao novato", "Hit the rookie", "Pase al novato"),
        t("Rolar e lançar", "Roll out", "Salir y lanzar"),
      ];
    case "WR":
      return [
        t("Cortar por dentro", "Inside cut", "Corte interior"),
        t("Rota profunda", "Go deep", "Ruta larga"),
      ];
    case "RB":
      return [
        t("Atacar o espaço", "Hit the gap", "Atacar el hueco"),
        t("Abrir pela ponta", "Bounce outside", "Por la banda"),
      ];
    case "TE":
      return [
        t("Soltar na rota", "Release", "Salir a recibir"),
        t("Bloquear", "Block", "Bloquear"),
      ];
    case "EDGE":
      return [
        t("Giro por dentro", "Spin inside", "Giro interior"),
        t("Atacar por fora", "Speed rush", "Por fuera"),
      ];
    case "CB":
      return [
        t("Antecipar a rota", "Jump route", "Anticipar"),
        t("Cobrir fundo", "Stay deep", "Cubrir profundo"),
      ];
    case "S":
      return [
        t("Dobrar marcação", "Double team", "Doble marca"),
        t("Fechar o meio", "Cover middle", "Cerrar el medio"),
      ];
    case "K":
      return [
        t("Curva à esquerda", "Hook left", "Curva izquierda"),
        t("Curva à direita", "Fade right", "Curva derecha"),
      ];
  }
}
export function scenes(t: T) {
  return [
    t(
      "O titular espirrou dentro do capacete e ainda não voltou. O novato quer treinar contigo.",
      "The starter sneezed inside his helmet and hasn’t come back. The rookie wants to practice.",
      "El titular estornudó dentro del casco y no volvió. El novato quiere entrenar contigo.",
    ),
    t(
      "O mascote vendeu o plano de jogo por dois churros. Hora de improvisar.",
      "The mascot sold the playbook for two churros. Improvise.",
      "La mascota vendió el plan por dos churros. Toca improvisar.",
    ),
    t(
      "O treinador perdeu a voz no karaokê. Hoje você manda.",
      "Coach lost his voice at karaoke. You call the shots.",
      "El entrenador se quedó sin voz en el karaoke. Hoy mandas tú.",
    ),
    t(
      "O olheiro achou seu vídeo de dança. Mostre outra habilidade.",
      "A scout found your dance reel. Show him another skill.",
      "Un ojeador encontró tu vídeo de baile. Muestra otro talento.",
    ),
    t(
      "O estádio ficou sem luz. A torcida ligou 60 mil celulares.",
      "Stadium blackout. The fans turned on 60,000 phones.",
      "Apagón en el estadio. La afición encendió 60 mil móviles.",
    ),
    t(
      "O juiz apostou que você não consegue. Com um sanduíche em jogo.",
      "The ref bet a sandwich you couldn’t do it.",
      "El árbitro se jugó un bocadillo a que no puedes.",
    ),
    t(
      "O rival trouxe sua mãe para a arquibancada. Ela está torcendo por você.",
      "Your rival brought his mom. She’s cheering for you.",
      "Tu rival trajo a su madre. Ella te anima a ti.",
    ),
  ];
}
export function choices(
  t: T,
  kind: "mentor" | "contract" | "rest",
  destination: string,
) {
  switch (kind) {
    case "mentor":
      return [
        t(
          "O novato decorou o cardápio em vez das rotas.",
          "The rookie learned the menu instead of the playbook.",
          "El novato memorizó el menú en vez de las rutas.",
        ),
        t("Ajudar o novato", "Coach him", "Ayudarle"),
        t("Treinar sozinho", "Solo drills", "Entrenar solo"),
        t("Confiança +8", "Trust +8", "Confianza +8"),
        t("Acerto +5%", "Accuracy +5%", "Acierto +5%"),
      ];
    case "contract":
      return [
        t(
          "Seu agente trouxe dois contratos e uma caneta sem tinta.",
          "Two contracts. Your agent brought a pen with no ink.",
          "Dos contratos. Tu agente trajo un boli sin tinta.",
        ),
        t("Renovar", "Renew", "Renovar"),
        destination,
        t("Confiança +10", "Trust +10", "Confianza +10"),
        t("Troca · $ +40%", "Trade · $ +40%", "Cambio · $ +40%"),
      ];
    case "rest":
      return [
        t(
          "O médico receitou repouso. O técnico receitou playoffs.",
          "Doctor says rest. Coach says playoffs.",
          "El médico receta descanso. El entrenador, playoffs.",
        ),
        t("Recuperar", "Recover", "Recuperar"),
        t("Forçar", "Push harder", "Arriesgar"),
        t("Saúde +15", "Health +15", "Salud +15"),
        t("Acerto +8% · risco", "Aim +8% · risk", "Acierto +8% · riesgo"),
      ];
  }
}
