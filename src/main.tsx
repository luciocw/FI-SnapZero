import { headline, rival } from "./press";
import { technique, techniqueWindow } from "./technique";
import { createRoot } from "react-dom/client";
import { useRef, useState, useEffect } from "react";
import { stadium } from "./art";
import { Portrait, Legacy } from "./Legacy";
import { Field } from "./Field";
import { I, type Icon } from "./icons";
import {
  cities,
  simulate,
  teamColor,
  nextTeam,
  dilemma,
  sides,
  positions,
  record,
  situation,
  rounds,
  metric,
  limit,
  teams,
  type Save,
  type Pick,
  type Pos,
} from "./engine";
import { read, commit, schema, type Slot } from "./store";
import { day } from "./random";
import { choices, options, scenes, type T } from "./text";
import "@fontsource/press-start-2p/latin-400.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow/latin-600.css";
import "./style.css";

type Screen =
  "home" | "setup" | "train" | "play" | "result" | "history" | "login";
const embedded = location.href === "about:srcdoc";
const pageURL = embedded ? parent.location.href : location.href;
const params = new URL(pageURL).searchParams;
const languages = ["pt-BR", "en", "es"];
import { card, challenge, replay, weekday } from "./share";
function daily(seed: number) {
  return replay(new URLSearchParams({ daily: String(seed) }))!;
}
let ac: AudioContext | undefined;
function tone(freq = 460) {
  try {
    ac ??= new AudioContext();
    void ac.resume();
    const osc = ac.createOscillator(),
      v = ac.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    v.gain.setValueAtTime(0.035, ac.currentTime);
    v.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.105);
    osc.connect(v).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.11);
  } catch {}
}
function Hero() {
  const art = useRef<HTMLCanvasElement>(null);
  useEffect(() => stadium(art.current!), []);
  return (
    <div className="hero">
      <canvas width="320" height="180" ref={art} />
      <h1 aria-label="Snap Zero">
        <span>SNAP</span> <span>ZERO</span>
      </h1>
    </div>
  );
}
function Session() {
  const [account, setAccount] = useState("");
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (parent === window) return;
    const receive = (e: MessageEvent) => {
      if (
        e.origin !== window.origin ||
        e.source !== parent ||
        e.data?.type !== "snap:session"
      )
        return;
      const value = e.data.scope;
      const next =
        e.data.member === true &&
        typeof value === "string" &&
        /^[0-9a-f]{64}$/.test(value)
          ? value
          : "";
      setExpired(Boolean(account && !next));
      setAccount(next);
    };
    addEventListener("message", receive);
    parent.postMessage({ type: "snap:ready" }, window.origin);
    return () => removeEventListener("message", receive);
  }, [account]);
  return <App key={account} account={account} expired={expired} />;
}
function App({ account, expired }: { account: string; expired: boolean }) {
  const member = Boolean(account);
  const [lang, L] = useState(
    Math.max(
      0,
      languages.indexOf(
        params.get("lang") ||
          (embedded
            ? document.documentElement.lang
            : navigator.language.split("-")[0]),
      ),
    ),
  );
  const t: T = (...a) => a[lang];
  const [today, setToday] = useState(() => day());
  useEffect(() => {
    const check = () => setToday(day());
    const timer = setInterval(check, 15000);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, []);
  const [screen, show] = useState<Screen>(expired ? "login" : "home"),
    [sound, S] = useState(false);
  const [guest, setGuest] = useState<Slot>({ history: [], rev: 0 });
  const [personal, setPersonal] = useState<Slot>({ history: [], rev: 0 });
  const slot = {
    active: guest.active,
    full: personal.full,
    history: [
      ...personal.history.filter((h) => h.long),
      ...guest.history.filter((h) => !h.long),
    ],
  };
  const [ready, R] = useState(false),
    [warn, W] = useState("");
  const [game, G] = useState<Save>(daily(day())),
    [busy, B] = useState(false),
    [prep, P] = useState<Pick>(0);
  const [action, setAction] = useState<number>();
  const [decision, D] = useState<Pick>(0);
  const [tick, T] = useState(0),
    [paused, H] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [previous, V] = useState<number>(),
    [saved, A] = useState(false);
  const [name, N] = useState(""),
    [pos, O] = useState<Pos>("QB"),
    [rookie, U] = useState(true),
    [long, F] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const [flight, J] = useState(false);
  const [sharing, Q] = useState("");
  const locked = useRef(false);
  const home = () => {
    show("home");
    Q("");
    V(undefined);
  };
  const go = (s: Save) => {
    if (s.long && !member) {
      show("login");
      return;
    }
    D(s.turns[s.turns.length - (s.turns.length % rounds(s))]?.decision ?? 0);
    G(s);
    show("train");
    V(undefined);
    A(false);
  };
  useEffect(() => {
    document.documentElement.lang = languages[lang];
  }, [lang]);
  useEffect(() => {
    Promise.all([
      read().then(setGuest),
      account ? read(account).then(setPersonal) : undefined,
    ])
      .catch(() =>
        W(
          t(
            "Sem acesso ao armazenamento local.",
            "Local storage unavailable.",
            "Sin acceso al almacenamiento.",
          ),
        ),
      )
      .finally(() => R(true));
    const replayGame = replay(params);
    if (replayGame) go(replayGame);
    else if (params.has("daily") || params.has("replay"))
      W(
        t(
          "Desafio inválido ou desatualizado.",
          "Invalid or outdated challenge.",
          "Desafío inválido o desactualizado.",
        ),
      );
  }, []);
  useEffect(() => {
    if (!member && game.long && ["train", "play"].includes(screen))
      show("login");
  }, [member, game.long, screen]);
  useEffect(() => {
    if (screen !== "play" || paused || flight) return;
    const timer = setInterval(() => T((v) => (v + 1) % 101), 32);
    return () => clearInterval(timer);
  }, [screen, paused, flight]);
  const i = game.turns.length - (screen === "result" || flight ? 1 : 0);
  const sit = situation(game, i),
    stats = record(game),
    r = stats.results.at(-1),
    final = game.turns.length === limit(game);
  const [move, hint] = technique(game.pos, t);
  const zone = techniqueWindow(game.pos, sit.center);
  const kind = dilemma(game, i);
  const trade = kind === "contract" && decision === 1 && !game.daily;
  const team =
    screen === "play" &&
    trade &&
    !(flight && game.turns.length % rounds(game) === 0)
      ? nextTeam(stats.team)
      : stats.team;
  const previousClub =
    trade && rounds(game) === 1 && !flight ? stats.team : rival(game, stats, i);
  const [story, a, b, benefitA, benefitB] = choices(
    t,
    kind,
    nextTeam(stats.team),
  );
  const opening = !game.daily && i % rounds(game) === 0;
  const o = options(game.pos, t),
    year = stats.years.at(-1),
    turn = game.turns.at(-1);
  const training = t("Treino", "Practice", "Entrenamiento");
  const menu = t("Menu", "Menu", "Menú");
  const best = slot.history.find((h) => h.daily && h.seed === today);
  const fail = t(
    "Falha ao salvar. Exporte o progresso e recarregue.",
    "Save failed. Export progress and reload.",
    "Error al guardar. Exporta y recarga.",
  );
  async function persist(s: Save) {
    B(true);
    try {
      if (s.long) setPersonal(await commit(s, personal.rev, account));
      else setGuest(await commit(s, guest.rev));
      W("");
      A(true);
      return true;
    } catch {
      W(fail);
      return false;
    } finally {
      B(false);
    }
  }
  async function choose(lane: Pick, automatic = false) {
    if (locked.current || flight || busy) return;
    locked.current = true;
    const next = {
      ...game,
      turns: [
        ...game.turns,
        automatic
          ? { ...simulate(game), prep, decision }
          : { decision, prep, lane, tick, action },
      ],
    };
    G(next);
    J(true);
    if (sound) tone(740);
    await Promise.all([
      persist(next),
      new Promise((done) =>
        setTimeout(
          done,
          matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 760,
        ),
      ),
    ]);
    J(false);
    show("result");
    locked.current = false;
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (screen !== "play" || e.repeat || flight) return;
      if (e.key.toLowerCase() === "a" && !game.daily && action === undefined)
        setAction(tick);
      if (e.key === "1" || e.key === "2") void choose(e.key === "1" ? 0 : 1);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        H(true);
        T((v) =>
          Math.max(0, Math.min(100, v + (e.key === "ArrowLeft" ? -1 : 1))),
        );
      }
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  function start(full: boolean) {
    if (full && !member) {
      show("login");
      return;
    }
    F(full);
    show("setup");
  }
  function download(s: Save) {
    const a = document.createElement("a");
    a.href =
      "data:application/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(s));
    a.download = "snap-zero.json";
    a.click();
  }
  async function share(s: Save) {
    const url = challenge(pageURL, s);
    const text =
      "Snap Zero • " +
      s.pos +
      " • " +
      record(s).score +
      " PTS · " +
      t("local", "local", "local") +
      "\n" +
      url;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      Q(t("Link copiado", "Link copied", "Enlace copiado"));
    } catch {
      Q(text);
    }
  }
  const button = (
    icon: Icon,
    label: string,
    hint: string,
    action: () => void,
    cls = "",
  ) => (
    <button
      className={"mode " + cls}
      disabled={!ready || busy}
      onClick={action}
    >
      <I id={icon} />
      <span>
        {label}
        <small>{hint}</small>
      </span>
      <b>›</b>
    </button>
  );
  const opts = (action: (x: Pick) => void) => (
    <div className="row">
      {([0, 1] as const).map((x) => (
        <button key={x} disabled={flight} onClick={() => action(x)}>
          <small>
            {x + 1} ·{" "}
            {x
              ? t("Direita", "Right", "Derecha")
              : t("Esquerda", "Left", "Izquierda")}
          </small>
          {o[x]}
        </button>
      ))}
    </div>
  );
  const play = screen === "play";
  const title = game.daily
    ? t("Desafio diário", "Daily challenge", "Desafío diario")
    : t("Ano", "Year", "Año") +
      " " +
      (Math.floor(i / rounds(game)) + 1) +
      " · " +
      ((i % rounds(game)) + 1) +
      "/" +
      rounds(game);
  return (
    <main
      onClick={() => {
        if (sound) tone();
      }}
    >
      <header>
        <strong>
          <i>FI</i> FANTASY INTEL
        </strong>
        <div>
          <button
            aria-label={t("Som", "Sound", "Sonido")}
            aria-pressed={sound}
            onClick={() => {
              if (!sound) tone();
              S(!sound);
            }}
          >
            <I id={sound ? "sound" : "mute"} />
          </button>
          <select
            aria-label={t("Idioma", "Language", "Idioma")}
            value={lang}
            onChange={(e) => L(+e.target.value)}
          >
            <option value="0">PT</option>
            <option value="1">EN</option>
            <option value="2">ES</option>
          </select>
        </div>
      </header>
      {warn && (
        <aside role="alert">
          {warn} <button onClick={() => download(game)}>↓ JSON</button>
        </aside>
      )}
      {screen === "home" ? (
        <section className="landing">
          <Hero />
          <div className="menu">
            <h2>{t("Escolha o modo", "Select mode", "Elige el modo")}</h2>
            {slot.active &&
              button(
                "play",
                t("Continuar", "Resume", "Continuar"),
                slot.active.name +
                  " · " +
                  slot.active.pos +
                  " · " +
                  record(slot.active).score +
                  " PTS",
                () => go(slot.active!),
                "yellow",
              )}
            {button(
              "bolt",
              t("Expresso", "Express", "Exprés"),
              t("Carreira rápida", "Quick career", "Carrera rápida") +
                t(" · 3 temporadas", " · 3 seasons", " · 3 temporadas"),
              () => start(false),
              slot.active ? "" : "yellow",
            )}
            {button(
              member ? "play" : "lock",
              member && slot.full
                ? t(
                    "Retomar completo",
                    "Resume full career",
                    "Retomar completo",
                  )
                : t("Completo", "Full career", "Completo"),
              member
                ? t("8 a 14 temporadas", "8–14 seasons", "8 a 14 temporadas")
                : t(
                    "Conta FI gratuita",
                    "Free FI account",
                    "Cuenta FI gratuita",
                  ),
              () => (member && slot.full ? go(slot.full) : start(true)),
              "purple",
            )}
            {button(
              "calendar",
              t("Desafio diário", "Daily challenge", "Desafío diario"),
              (best
                ? record(best).score + " PTS · "
                : t("Um lance", "One play", "Una jugada") + " · ") +
                daily(today).pos,
              () => go(daily(day())),
              "cyan",
            )}
            <button className="link" onClick={() => show("history")}>
              <I id="cup" />
              {t("Minhas carreiras", "My careers", "Mis carreras")}
            </button>
          </div>
        </section>
      ) : (
        <section className="panel">
          <nav>
            <button disabled={busy || flight} onClick={home}>
              <I id="back" /> {menu}
            </button>
            <span>
              SNAP <em>ZERO</em>
            </span>
          </nav>
          {screen === "login" && (
            <>
              <h2>
                {t("Carreira completa", "Full career", "Carrera completa")}
              </h2>
              <p>
                {t(
                  "Entre com uma conta gratuita na Fantasy Intel para jogar o modo completo.",
                  "Sign in with a free Fantasy Intel account to play the full career.",
                  "Entra con una cuenta gratuita de Fantasy Intel para jugar el modo completo.",
                )}
              </p>
              <a
                className="yellow"
                target="_top"
                href="https://www.fantasyintel.app/"
              >
                {t("Abrir", "Open", "Abrir")} Fantasy Intel ↗
              </a>
              <button onClick={() => start(false)}>
                {t("Jogar expresso", "Play express", "Jugar exprés")}
              </button>
            </>
          )}
          {screen === "setup" && (
            <>
              <h2>
                {t("Crie seu atleta", "Create your player", "Crea tu atleta")}
              </h2>
              <input
                aria-label={t("Nome", "Name", "Nombre")}
                maxLength={24}
                value={name}
                onChange={(e) => N(e.target.value)}
                placeholder={t("Nome", "Name", "Nombre") + " · Ace"}
              />
              <div className="positions">
                {positions.map((p) => (
                  <button aria-pressed={p === pos} key={p} onClick={() => O(p)}>
                    {p}
                  </button>
                ))}
              </div>
              <div className="row">
                <button aria-pressed={rookie} onClick={() => U(true)}>
                  {t("Azarão", "Underdog", "Tapado")}
                  <small>Round 7</small>
                </button>
                <button aria-pressed={!rookie} onClick={() => U(false)}>
                  {t("Prodígio", "Prodigy", "Prodigio")}
                  <small>Round 1</small>
                </button>
              </div>
              {(long ? slot.full : slot.active) && (
                <aside>
                  {t(
                    "Uma nova carreira substitui a atual após o primeiro lance.",
                    "A new career replaces your save after the first play.",
                    "La nueva carrera sustituye la anterior tras la primera jugada.",
                  )}
                </aside>
              )}
              <button
                className="yellow"
                onClick={() =>
                  go({
                    v: 1,
                    seed: crypto.getRandomValues(new Uint32Array(1))[0] || 1,
                    pos,
                    name: name.trim() || "Ace",
                    rookie,
                    long,
                    daily: false,
                    turns: [],
                  })
                }
              >
                Draft ›
              </button>
            </>
          )}
          {screen === "train" && (
            <>
              <small>
                {title} · {game.pos} · {game.name}
              </small>
              <h2>
                {i === 0 && !game.daily
                  ? "Draft · " + stats.team
                  : training + " · " + stats.team}
              </h2>

              <div className="club">
                <Portrait save={game} team={team} />
                <b style={{ background: teamColor(team) }}>{team}</b>
                {cities[teams.indexOf(team)]} · {game.pos} #
                {(game.seed % 89) + 1}
              </div>
              {opening && kind === "contract" && (
                <small>
                  {game.turns[i - rounds(game)]?.decision === 1
                    ? t(
                        "O novato ainda te chama de Cone.",
                        "The rookie still calls you Traffic Cone.",
                        "El novato aún te llama Cono.",
                      )
                    : t(
                        "O novato pede para você ficar.",
                        "The rookie wants you to stay.",
                        "El novato quiere que te quedes.",
                      )}
                </small>
              )}
              <p>
                {opening
                  ? story
                  : scenes(t)[game.daily ? weekday(game.seed) : i % 7]}
              </p>
              {opening && (
                <div className="row dilemma">
                  {([0, 1] as const).map((n) => (
                    <button
                      key={n}
                      aria-pressed={decision === n}
                      onClick={() => D(n)}
                    >
                      {n ? b : a}
                      <small>{n ? benefitB : benefitA}</small>
                    </button>
                  ))}
                </div>
              )}
              <strong>
                {t(
                  "Qual jogada treinar?",
                  "Which play will you practice?",
                  "¿Qué jugada vas a entrenar?",
                )}
              </strong>
              <small>
                {t(
                  "O treino amplia a janela de acerto.",
                  "Practice widens your timing window.",
                  "Entrenar amplía el margen de acierto.",
                )}
              </small>
              {opts((n) => {
                P(n);
                setAction(undefined);
                T(0);
                show("play");
              })}
            </>
          )}
          {play && (
            <>
              <div className="score">
                {team} {game.pos === "K" ? 22 : sides(game.pos) ? 27 : 20}{" "}
                <em>Q4 · 00:03</em> 24{" "}
                {previousClub ??
                  (sit.away === team
                    ? teams[(teams.indexOf(team) + 1) % 32]
                    : sit.away)}
              </div>
              {previousClub && (
                <small>
                  {t("Reencontro", "Reunion", "Reencuentro")} · {previousClub}
                </small>
              )}
              <Field
                pos={game.pos}
                danger={sit.danger}
                tick={tick}
                lane={turn?.lane ?? 0}
                win={flight ? r!.win : null}
              />
              <small>
                {training} · {o[prep]} |{" "}
                {game.pos === "K"
                  ? t("Vento", "Wind", "Viento")
                  : t("Risco", "Risk", "Riesgo")}{" "}
                ·{" "}
                {sit.danger
                  ? t("Direita", "Right", "Derecha")
                  : t("Esquerda", "Left", "Izquierda")}
              </small>
              <div
                className="meter"
                style={{
                  background:
                    "linear-gradient(90deg,#283b61 " +
                    (sit.center - 11) +
                    "%,#35e2ae 0 " +
                    (sit.center + 11) +
                    "%,#283b61 0)",
                }}
              >
                {!game.daily && (
                  <span
                    className="gold-zone"
                    style={{
                      left: zone.start + "%",
                      width: zone.end - zone.start + "%",
                    }}
                  />
                )}
                <i style={{ left: tick + "%" }} />
              </div>
              {paused && (
                <input
                  aria-label="Timing"
                  disabled={flight}
                  type="range"
                  value={tick}
                  onChange={(e) => T(+e.target.value)}
                />
              )}
              <div className="instruction">
                {t("Escolha no verde!", "Choose on green!", "¡Elige en verde!")}
                <button disabled={flight} onClick={() => H(!paused)}>
                  {paused ? "Auto" : "II Manual"}
                </button>
              </div>
              {!game.daily && (
                <button
                  className="technique"
                  disabled={flight || action !== undefined}
                  onClick={() => setAction(tick)}
                >
                  {action === undefined
                    ? t("A · No dourado", "A · On gold", "A · En dorado")
                    : action >= zone.start && action <= zone.end
                      ? t("✓ Ativa", "✓ Active", "✓ Activa")
                      : t("× Errou", "× Missed", "× Fallo")}{" "}
                  · {move}
                  <small>{hint}</small>
                </button>
              )}
              {opts(choose)}
              {!game.daily && (
                <button
                  className="link"
                  disabled={flight}
                  onClick={() => void choose(prep, true)}
                >
                  {t("Simular lance", "Simulate play", "Simular jugada")}
                </button>
              )}
            </>
          )}
          {screen === "result" && r && turn && (
            <>
              <small>
                {title} · {game.pos} · {game.name}
              </small>
              <h2>
                {r.win
                  ? game.pos === "K"
                    ? "Field goal!"
                    : ["S", "CB", "EDGE"].includes(game.pos)
                      ? "Stop!"
                      : "Touchdown!"
                  : t("Não foi dessa vez", "So close", "Casi")}{" "}
                <em>+{r.points}</em>
              </h2>
              <div className="card">
                <strong>
                  {o[turn.lane]} · {r.chance}%
                  {turn.action !== undefined && (
                    <small>
                      {move} ·{" "}
                      {r.active
                        ? t("Ativa", "Active", "Activa")
                        : t("Fora do dourado", "Off gold", "Fuera del dorado")}
                    </small>
                  )}
                </strong>
                <p>
                  {r.open
                    ? t("Lado livre.", "Open lane.", "Lado libre.")
                    : t(
                        "Sob pressão.",
                        "Under pressure.",
                        "Bajo presión.",
                      )}{" "}
                  {r.timed
                    ? t("No tempo certo.", "Perfect timing.", "A tiempo.")
                    : t("Fora de tempo.", "Off beat.", "A destiempo.")}{" "}
                  {r.trained
                    ? t(
                        "Treino aplicado.",
                        "Practice paid off.",
                        "Jugada entrenada.",
                      )
                    : t(
                        "Jogada improvisada.",
                        "Improvised play.",
                        "Jugada improvisada.",
                      )}
                </p>
                <small>
                  {t("Novato", "Rookie", "Novato")} ·{" "}
                  {turn.prep === 0
                    ? t(
                        "“Até minha avó treinou essa rota!”",
                        "“Even my grandma ran that route!”",
                        "«¡Hasta mi abuela corrió esa ruta!»",
                      )
                    : t(
                        "“Eu era o plano C ou o cone?”",
                        "“Was I plan C or the cone?”",
                        "«¿Era el plan C o el cono?»",
                      )}
                </small>
              </div>
              {previous !== undefined && (
                <small>
                  {t("Anterior", "Previous", "Anterior")} · {previous} PTS →{" "}
                  {r.points} PTS
                </small>
              )}
              {!game.daily &&
                year &&
                game.turns.length % rounds(game) === 0 && (
                  <div className="card">
                    <strong>{headline(game, stats, t)}</strong>
                    {year.injury && (
                      <small>
                        {t(
                          "Lesão · tempo de recuperação",
                          "Injury · recovery time",
                          "Lesión · recuperación",
                        )}
                      </small>
                    )}
                    {year.team} {year.w}–{17 - year.w} · {year.stat}{" "}
                    {metric[game.pos]} {year.title ? "★" : ""}
                    {!game.daily && (
                      <small>
                        {t("Contrato", "Contract", "Contrato")} ${year.salary}M
                        · {t("Saúde", "Health", "Salud")} {year.health} ·{" "}
                        {t("Confiança", "Trust", "Confianza")} {year.trust}
                      </small>
                    )}
                  </div>
                )}
              {final ? (
                <>
                  <Legacy save={game} t={t} />
                  <strong>
                    {stats.score} PTS{" "}
                    {!game.daily && <span>· {stats.titles} ★</span>}{" "}
                    {!game.daily && year && <span> · ${year.earnings}M</span>}{" "}
                    {saved ? "✓" : ""}
                  </strong>
                  <div className="row">
                    <button onClick={() => card(game)}>↓ PNG</button>
                    <button className="yellow" onClick={() => share(game)}>
                      {t("Compartilhar", "Share", "Compartir")}
                    </button>
                  </div>
                  {sharing && <small>{sharing}</small>}
                </>
              ) : (
                <button className="yellow" onClick={() => go(game)}>
                  {t("Continuar", "Continue", "Continuar")} ›
                </button>
              )}
              <button
                onClick={() => {
                  V(r.points);
                  G({ ...game, turns: game.turns.slice(0, -1) });
                  P(turn.prep === 0 ? 1 : 0);
                  setAction(undefined);
                  T(0);
                  Q("");
                  show("play");
                }}
              >
                {t(
                  "Testar o outro treino",
                  "Try the other drill",
                  "Probar el otro entrenamiento",
                )}
              </button>
              {final && (
                <button className="link" onClick={home}>
                  {menu}
                </button>
              )}
            </>
          )}
          {screen === "history" && (
            <>
              <h2>{t("Minhas carreiras", "My careers", "Mis carreras")}</h2>
              <small>
                {t(
                  "Salvas neste navegador. Limpar os dados apaga os jogos.",
                  "Saved in this browser. Clearing data erases games.",
                  "Guardadas en este navegador. Borrar datos elimina las partidas.",
                )}
              </small>
              {[
                ...(slot.active ? [slot.active] : []),
                ...(slot.full && member ? [slot.full] : []),
                ...slot.history.filter((s) => !s.long || member),
              ].map((s, k) => (
                <div className="card" key={k}>
                  <strong>
                    {s.name} · {s.pos} · {record(s).score} PTS
                  </strong>
                  {s.turns.length === limit(s) && <Legacy save={s} t={t} />}
                  <small>
                    {s.daily
                      ? "#" + s.seed
                      : record(s)
                          .years.map(
                            (y) =>
                              y.team +
                              " " +
                              y.w +
                              "–" +
                              (17 - y.w) +
                              (y.title ? "★" : ""),
                          )
                          .join(" / ")}
                  </small>
                  <div className="row">
                    <button onClick={() => card(s)}>↓ PNG</button>
                    <button onClick={() => download(s)}>↓ JSON</button>
                    <button
                      onClick={() => {
                        if (
                          !s.daily &&
                          (s.long ? slot.full : slot.active) &&
                          !confirm(
                            t(
                              "Reiniciar a carreira?",
                              "Restart career?",
                              "¿Reiniciar carrera?",
                            ),
                          )
                        )
                          return;
                        go({ ...s, turns: [] });
                      }}
                    >
                      ↻ Replay
                    </button>
                  </div>
                </div>
              ))}
              <input
                hidden
                ref={file}
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  try {
                    if (f.size > 20000) throw Error();
                    const s = schema.parse(JSON.parse(await f.text()));
                    if (s.long && !member) {
                      show("login");
                      return;
                    }
                    if (
                      (s.long ? slot.full : slot.active) &&
                      !s.daily &&
                      !confirm(
                        t(
                          "Substituir carreira?",
                          "Replace career?",
                          "¿Sustituir carrera?",
                        ),
                      )
                    )
                      return;
                    if (await persist(s)) {
                      if (s.turns.length < limit(s)) go(s);
                      else home();
                    }
                  } catch {
                    W(
                      t("Arquivo inválido", "Invalid file", "Archivo inválido"),
                    );
                  }
                }}
              />
              <button disabled={busy} onClick={() => file.current?.click()}>
                {t("Importar", "Import", "Importar")} JSON
              </button>
            </>
          )}
        </section>
      )}
      <footer>★ &nbsp; SNAP ZERO &nbsp; ★</footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Session />);
