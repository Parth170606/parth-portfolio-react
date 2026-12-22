import { useEffect, useState } from "react";
import "./Extras.css";
import "./Banner.css";

// [tech name, magic name, what happens, tools]
const stages = [
  ["Idea", "Vision", "Start with a real problem and the people who have it.", ["Research", "Scope", "Privacy first"]],
  ["Interface", "Glyphs", "Shape screens that are clear and pleasant to use.", ["React", "Next.js", "Three.js"]],
  ["Logic", "Spellwork", "Build the services and rules behind every click.", ["Node.js", "FastAPI", "Spring Boot", "Socket.IO"]],
  ["Data", "Archive", "Model the data well and handle it carefully.", ["PostgreSQL", "MySQL", "Supabase"]],
  ["Deploy", "Summon", "Ship it, watch how it behaves and keep improving.", ["Vercel", "Render", "Neon"]],
];

const icons = [
  "M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11z",
  "M3 5h18v14H3zM3 9h18M7 13h6M7 16h4",
  "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  "M12 15V3m0 0L7 8m5-5l5 5M4 15v5h16v-5",
];

export default function Banner({ magic }) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false); // visitor is exploring, so stop auto-play

  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % stages.length), 3500);
    return () => clearInterval(id);
  }, [held]);

  const name = (s) => s[magic ? 1 : 0];
  const [, , text, tools] = stages[active];
  const pick = (i) => { setActive(i); setHeld(true); };

  return (
    <section className="pipe rv" data-look={magic ? "magic" : "tech"} aria-label="How I build"
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <h2>{magic ? "How a spell is cast" : "How a build ships"}</h2>
      <ol style={{ "--p": active / (stages.length - 1) }}>
        {stages.map((s, i) => (
          <li key={s[0]} className={i <= active ? "done" : ""}>
            <button type="button" aria-pressed={i === active} onClick={() => pick(i)} onPointerEnter={() => pick(i)}>
              <i aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d={icons[i]} /></svg>
              </i>
              {name(s)}
            </button>
          </li>
        ))}
      </ol>
      <div className="detail" key={active + String(magic)}>
        <h3>{name(stages[active])}</h3>
        <p>{text}</p>
        <ul>{tools.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </section>
  );
}