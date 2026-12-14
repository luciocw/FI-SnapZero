import { useEffect, useRef } from "react";
import { sides, type Pos, type Pick } from "./engine";
type Rect = (color: string, x: number, y: number, w: number, h: number) => void;
function paint(
  r: Rect,
  danger: number,
  tick: number,
  flight: number,
  lane: Pick,
  win: boolean,
  pos: Pos,
) {
  const cream = "#eaffec",
    ink = "#0c1933",
    gold = "#ffcc35";
  r("#172553", 0, 0, 180, 28);
  for (let i = 0; i < 18; i++) r(i % 2 ? gold : "#dd883a", 10 * i, 26, 10, 2);
  for (let i = 0; i < 6; i++) {
    const y = 28 + i * 20;
    r(i % 2 ? "#15745a" : "#168362", 0, y, 180, 20);
    r("#61bd86", 0, y + 19, 180, 1);
    for (const x of [18, 64, 114, 160])
      for (let j = 1; j <= 4; j++) r("#96db9b", x, y + 4 * j - 1, 3, 1);
  }
  for (const x of [3, 175]) r(cream, x, 0, 2, 148);
  function player(x: number, y: number, enemy = false) {
    r("#124337", x - 5, y + 4, 12, 3);
    r(ink, x - 5, y - 4, 11, 9);
    r(enemy ? "#eb4939" : "#3488ff", x - 5, y - 2, 11, 5);
    r(ink, x - 3, y - 6, 7, 7);
    r(enemy ? "#ff8252" : cream, x - 2, y - 5, 5, 4);
    r(enemy ? cream : gold, x, y - 5, 1, 4);
    r(cream, x - 3, y + 3, 2, 2);
    r(cream, x + 2, y + 3, 2, 2);
  }
  if (pos === "K") {
    r(gold, 60, 5, 3, 27);
    r(gold, 117, 5, 3, 27);
    r(gold, 60, 31, 60, 3);
    r(gold, 89, 34, 3, 9);
    player(86, 123);
    const dx = lane ? 1 : -1;
    const x = 90 + dx * (win ? 16 : 44) * flight,
      y = 114 - 100 * flight;
    r(ink, x - 3, y - 4, 7, 9);
    r("#f68a3b", x - 2, y - 3, 5, 7);
    r(cream, 90, 56, 1, 42);
    r(gold, danger ? 110 : 61, 49, 9, 3);
    return;
  }
  for (let i = 0; i < 5; i++) {
    player(62 + i * 14, 97);
    player(62 + i * 14, 81, true);
  }
  const progress = tick / 100 + (1 - tick / 100) * flight;
  for (const side of [0, 1]) {
    const d = side ? 1 : -1;
    for (let i = 0; i < 21; i++)
      r(
        side === danger ? "#ff9a77" : "#f9de69",
        90 + d * (59 - Math.max(0, i - 12) * 2),
        93 - i * 4,
        2,
        2,
      );
    const y = 92 - progress * 77;
    player(90 + d * (59 - Math.max(0, (92 - y) / 4 - 12) * 2), y);
    player(
      90 + d * (side === danger ? 39 : 68),
      side === danger ? 39 - progress * 17 : 60 - progress * 16,
      true,
    );
    r(ink, 90 + d * 57 - 6, 5, 13, 13);
    r(side === danger ? "#fa593b" : gold, 90 + d * 57 - 4, 7, 9, 9);
    r(ink, 90 + d * 57 - 1, 8, 2, 4);
    r(ink, 90 + d * 57 - 1, 13, 2, 1);
    if (side !== danger) r(gold, 90 + d * 57 - 4, 7, 9, 9);
  }
  player(90, 119);
  if (pos === "RB" || pos === "EDGE") {
    const d = lane ? 1 : -1;
    const distance = flight * (win ? 1 : 0.35);
    player(
      90 + d * distance * 53,
      pos === "RB" ? 132 - distance * 115 : 69 + distance * 48,
      pos === "EDGE",
    );
    if (pos === "RB") return;
  }
  const x = 90 + (lane ? 45 : -45) * flight,
    y = 116 - flight * (win !== sides(pos) ? 102 : 87);
  r(ink, x - 3, y - 4, 7, 9);
  r("#f68a3b", x - 2, y - 3, 5, 7);
  r(cream, x, y - 2, 1, 4);
}
export function Field(props: {
  pos: Pos;
  danger: number;
  tick: number;
  lane: Pick;
  win: boolean | null;
}) {
  const host = useRef<HTMLDivElement>(null),
    data = useRef(props);
  data.current = props;
  useEffect(() => {
    let dead = false,
      frame = 0,
      start = 0,
      dispose = () => {};
    const element = host.current!;
    const fallback = document.createElement("canvas");
    fallback.width = 180;
    fallback.height = 148;
    element.replaceChildren(fallback);
    const ctx = fallback.getContext("2d")!;
    let rect: Rect = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    let begin = () => {},
      end = () => {},
      last = "";
    async function init() {
      if (!document.createElement("canvas").getContext("webgl2")) return;
      const { Application, Graphics } = await import("pixi.js");
      if (dead) return;
      const app = new Application();
      await app.init({
        width: 180,
        height: 148,
        preference: "webgl",
        autoStart: false,
        antialias: false,
      });
      dispose = () => app.destroy(true, { children: true });
      if (dead) {
        dispose();
        return;
      }
      const g = new Graphics();
      app.stage.addChild(g);
      element.replaceChildren(app.canvas);
      begin = () => {
        g.clear();
      };
      rect = (color, x, y, w, h) => {
        g.rect(Math.round(x), Math.round(y), w, h).fill(color);
      };
      end = () => app.render();
      last = "";
    }
    init().catch(() => {}); // retain the software field on devices without WebGL
    const draw = (time: number) => {
      const { danger, tick, lane, win } = data.current;
      if (win === null) start = 0;
      else start ||= time;
      const flight = start ? Math.min(1, (time - start) / 550) : 0;
      const key = [danger, tick, lane, win, flight].join();
      if (key !== last) {
        begin();
        paint(rect, danger, tick, flight, lane, !!win, data.current.pos);
        end();
        last = key;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      dispose();
    };
  }, []);
  return <div className="field" ref={host} aria-hidden />;
}
