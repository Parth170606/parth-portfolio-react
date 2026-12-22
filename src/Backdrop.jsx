import { useEffect, useRef } from "react";

const rand = (a, b) => a + Math.random() * (b - a);
const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ";

/* Circuit board with data pulses (Engineer) or night sky with rune circles (Sorcerer) */
export default function Backdrop({ magic }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = document.createElement("canvas"), b = base.getContext("2d");
    let w, h, traces, motes, id = 0;

    const build = () => {
      w = c.width = base.width = innerWidth;
      h = c.height = base.height = innerHeight;
      const haze = (x, y, r, color) => {
        const f = b.createRadialGradient(x, y, 0, x, y, r);
        f.addColorStop(0, color);
        f.addColorStop(1, "transparent");
        b.fillStyle = f;
        b.fillRect(0, 0, w, h);
      };
      haze(w * 0.8, h * 0.2, w * 0.6, magic ? "rgba(140,80,255,.22)" : "rgba(255,140,40,.14)");
      haze(w * 0.1, h * 0.9, w * 0.6, magic ? "rgba(40,190,190,.14)" : "rgba(40,150,255,.14)");

      motes = Array.from({ length: Math.min(Math.round((w * h) / 9000), 160) }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(0.5, 2), p: rand(0, 6.28), v: rand(4, 18) }));

      traces = magic ? [] : Array.from({ length: Math.round(w / 90) }, () => {
        const x = rand(0, w), y = rand(0, h), a = rand(60, 200), d = rand(30, 90), s = Math.random() < 0.5 ? -1 : 1;
        return { pts: [[x, y], [x, y + a], [x + d * s, y + a + d], [x + d * s, y + a * 2 + d]], p: Math.random(), v: rand(0.12, 0.3) };
      });
      if (!magic) {
        b.fillStyle = "rgba(120,180,255,.18)";
        for (let x = 0; x < w; x += 36) for (let y = 0; y < h; y += 36) b.fillRect(x, y, 1.5, 1.5);
        b.strokeStyle = b.fillStyle = "rgba(255,174,82,.2)";
        for (const { pts } of traces) {
          b.beginPath();
          pts.forEach(([x, y]) => b.lineTo(x, y));
          b.stroke();
          for (const [x, y] of [pts[0], pts[3]]) b.fillRect(x - 3, y - 3, 6, 6);
        }
      }
    };

    const circle = (x, y, r, turn) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.strokeStyle = g.fillStyle = "rgba(185,140,255,.22)";
      for (const k of [1, 0.82, 0.5]) { g.beginPath(); g.arc(0, 0, r * k, 0, 6.29); g.stroke(); }
      g.beginPath();
      for (let i = 0; i <= 6; i++) { const a = (i * 4 * Math.PI) / 6; g.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); }
      g.stroke();
      g.font = `${r * 0.09}px serif`;
      g.textAlign = "center";
      for (let i = 0; i < 24; i++) { g.rotate(6.283 / 24); g.fillText(RUNES[i % RUNES.length], 0, -r * 0.88); }
      g.restore();
    };

    const draw = (ms) => {
      const t = ms / 1000;
      g.clearRect(0, 0, w, h);
      g.drawImage(base, 0, 0);
      if (magic) {
        circle(w * 0.85, h * 0.25, Math.min(w, h) * 0.34, t * 0.05);
        circle(w * 0.08, h * 0.82, Math.min(w, h) * 0.26, -t * 0.07);
        for (const m of motes) {
          const y = (((m.y - t * m.v) % h) + h) % h;
          g.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t + m.p));
          g.fillStyle = m.p > 5 ? "#ffd98a" : "#d9c2ff";
          g.beginPath();
          g.arc(m.x + Math.sin(t * 0.4 + m.p) * 14, y, m.r, 0, 6.29);
          g.fill();
        }
      } else {
        g.fillStyle = "#ffd49a";
        for (const { pts, p, v } of traces) {
          const u = ((t * v + p) % 1) * 3, i = Math.floor(u), f = u - i;
          for (let n = 0; n < 6; n++) {
            const k = Math.max(f - n * 0.04, 0);
            g.globalAlpha = 0.8 - n * 0.13;
            g.fillRect(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k - 1.5, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k - 1.5, 3, 3);
          }
        }
      }
      g.globalAlpha = 1;
      if (!still) id = requestAnimationFrame(draw);
    };

    const start = () => { cancelAnimationFrame(id); build(); draw(performance.now()); };
    start();
    const onResize = () => { if (innerWidth !== w) start(); };
    addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(id); removeEventListener("resize", onResize); };
  }, [magic]);
  return <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: -1, pointerEvents: "none" }} />;
}