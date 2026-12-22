import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { loadCore } from "./coreController";
import Backdrop from "./Backdrop";
import Banner from "./Banner";
import Certificates from "./Certificates";
import "./Portfolio.css";

const GH = "https://github.com/";
const projects = [
  ["Project Unwind", "A privacy-first mental wellness platform, built as a team, with journaling, self-assessment, community and supportive AI.", "React · Vite · Node.js · Express · PostgreSQL · Socket.IO", GH + "Project-Unwind/Project-Unwind"],
  ["Unwind BrandGuard", "National Finalist, ranked 15th, CodeNova India 2026. AI-assisted brand compliance review of text, images and PDFs.", "React · Node.js · Supabase · Gemini API", GH + "Parth170606/Unwind-BrandGuard", "https://www.project-unwind.cv"],
  ["Jessica", "A personal AI assistant running Qwen3 1.7B through Ollama, with persistent memory across sessions.", "Python · Ollama", GH + "Parth170606/Jessica-Your-Personal-AI-Assistant"],
  ["Unwind OFA", "In development: a password manager and passkey-first sign-in for Unwind apps.", "Next.js · TypeScript · Express · WebAuthn · Supabase", GH + "Project-Unwind/Unwind-OFA"],
  ["ARTifact", "AR furniture discovery and 3D product visualization.", "Augmented reality · 3D", null, "https://ar-tifact-six.vercel.app/"],
  ["Expense Tracker API", "A RESTful API for managing personal finances.", "Java · Spring Boot · MySQL · JPA", GH + "Parth170606/expense-tracker-api"],
];
const skills = ["JavaScript", "React", "Node.js", "Java", "Python", "PostgreSQL", "FastAPI", "Socket.IO", "Transformers", "PEFT / LoRA", "Neon", "Vercel", "Render", "Google Colab"];
const journey = [["Build", "Software with stronger, more maintainable architecture."], ["Deepen", "Backend engineering, database design and API security."], ["Explore", "LLM applications and model adaptation with careful evaluation."], ["Improve", "Deployment, testing, monitoring and performance."]];

/* Click anywhere: circuit nodes in Engineer mode, runes in Sorcerer mode */
function Sparks({ magic }) {
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current, g = c.getContext("2d");
    let parts = [], id = 0;
    const draw = () => {
      g.clearRect(0, 0, c.width, c.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        g.globalAlpha = Math.max(p.life, 0);
        g.fillStyle = magic ? "#c9a2ff" : "#FAD9A0";
        if (magic) { g.font = "20px serif"; g.fillText(p.rune, p.x, p.y); }
        else g.fillRect(p.x, p.y, 5, 5);
      }
      id = parts.length ? requestAnimationFrame(draw) : 0;
    };
    const cast = (e) => {
      c.width = innerWidth; c.height = innerHeight;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 1, rune: "ᚠᚢᚦᚨᚱᚲ"[i % 6] });
      }
      if (!id) id = requestAnimationFrame(draw);
    };
    addEventListener("pointerdown", cast);
    return () => { cancelAnimationFrame(id); removeEventListener("pointerdown", cast); g.clearRect(0, 0, c.width, c.height); };
  }, [magic]);
  return <canvas ref={ref} className="sparks" aria-hidden="true" />;
}

/* Small command console */
function Console({ setMagic }) {
  const [out, setOut] = useState("Try: work, skills, certificates, connect, magic, tech");
  const run = (cmd) => {
    if (cmd === "magic" || cmd === "tech") { setMagic(cmd === "magic"); setOut("Switching to " + cmd + " mode"); }
    else if (["about", "work", "skills", "certificates", "connect"].includes(cmd)) { document.getElementById(cmd).scrollIntoView(); setOut("Opening " + cmd); }
    else setOut("Unknown command: " + cmd);
  };
  return (
    <div className="console">
      <label>&gt; <input aria-label="Command" placeholder="type a command, press Enter" onKeyDown={(e) => { if (e.key === "Enter") { run(e.currentTarget.value.trim().toLowerCase()); e.currentTarget.value = ""; } }} /></label>
      <p role="status">{out}</p>
    </div>
  );
}

/* The 3D object in the hero: reactor in Engineer mode, relic in Sorcerer mode */
function CoreStage({ mode, onReady, onError }) {
  const ref = useRef(null);
  const wanted = useRef(mode);
  wanted.current = mode;
  useEffect(() => {
    const canvas = ref.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      onError();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 8);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = environment.texture;
    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(-3, 4, 5);
    scene.add(light);

    let core, id = 0, size = 0, visible = false, shown = null, gone = false;
    const clock = new THREE.Clock();
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.2 });
    observer.observe(canvas);

    const draw = () => {
      id = requestAnimationFrame(draw);
      const delta = Math.min(clock.getDelta(), 0.05);
      const s = canvas.clientWidth;
      if (s && s !== size) {
        size = s;
        renderer.setSize(s, s, false);
      }
      if (still) {
        if (shown !== wanted.current) core.snap((shown = wanted.current));
      } else {
        core.setMode(wanted.current);
        if (visible) core.start();
        core.update(delta);
      }
      if (visible) renderer.render(scene, camera);
    };

    loadCore("/dual_core.glb", { onReady })
      .then((loaded) => {
        if (gone) return;
        core = loaded;
        core.model.traverse((o) => (o.frustumCulled = false));
        scene.add(core.model);
        renderer.compile(scene, camera); // build shaders early to avoid a first-run stutter
        clock.getDelta();
        draw();
      })
      .catch((error) => {
        console.error("Could not load the 3D core:", error);
        if (!gone) onError();
      });

    return () => {
      gone = true;
      cancelAnimationFrame(id);
      observer.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [onReady, onError]);

  const glow = mode === "magic" ? "rgba(169, 112, 255, 0.55)" : "rgba(255, 140, 40, 0.45)";
  return <canvas ref={ref} className="core" width="600" height="600" aria-hidden="true" style={{ filter: `drop-shadow(0 0 14px ${glow})` }} />;
}

const tilt = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
};
const reset = (e) => (e.currentTarget.style.transform = "");
const Link = ({ href, children }) => <a className="btn" href={href} target="_blank" rel="noreferrer">{children}</a>;

export default function Portfolio() {
  const [magic, setMagic] = useState(false);   // the page theme
  const [wanted, setWanted] = useState(false); // the mode the visitor asked for
  const failed = useRef(false);
  const busy = wanted !== magic;

  // the theme changes only after the new object has been built
  const onReady = useRef((mode) => setMagic(mode === "magic")).current;
  const onError = useRef(() => { failed.current = true; setWanted((w) => { setMagic(w); return w; }); }).current;

  const requestMode = (next) => {
    setWanted(next);
    if (failed.current) setMagic(next);
    else scrollTo({ top: 0, behavior: "smooth" }); // so the transformation is seen
  };
  useEffect(() => { document.documentElement.dataset.mode = magic ? "magic" : "tech"; }, [magic]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)), { threshold: 0.15 });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty("--p", max ? scrollY / max : 0);
      document.documentElement.style.setProperty("--y", scrollY + "px");
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); };
  }, []);

  return (
    <>
      <div className="bar" />
      <Backdrop magic={magic} />
      <Sparks magic={magic} />
      <button className="mode" disabled={busy} aria-live="polite" onClick={() => requestMode(!magic)}>{busy ? "Transforming…" : magic ? "Switch to Engineer mode" : "Switch to Sorcerer mode"}</button>
      <div className="floor" aria-hidden="true" />
      {[1, 2, 3, 4].map((n) => <div key={n} className={`cube c${n}`} aria-hidden="true">{[...Array(6)].map((_, i) => <i key={i} />)}</div>)}
      <nav>
        <a href="#" className="logo"><img src={magic ? "/logo-magic.png" : "/logo-tech.png"} alt="Parth Nikam, back to top" /></a>
        {["about", "work", "skills", "certificates", "connect"].map((s) => <a key={s} href={"#" + s}>{s}</a>)}
      </nav>
      <main>
        <header className="hero">
          <div>
            <p className="status">System online</p>
            <h1>Parth Nikam</h1>
            <p className="lead">Full-stack developer and IT engineering student in Mumbai, turning ideas into working software.</p>
            <a className="btn solid" href="#work">View my work</a>
            <Link href={GH + "Parth170606"}>GitHub</Link>
          </div>
          <CoreStage mode={wanted ? "magic" : "tech"} onReady={onReady} onError={onError} />
        </header>
        <Console setMagic={requestMode} />
        <Banner magic={magic} />

        <section id="about" className="rv">
          <h2>About me</h2>
          <p>I build applications that go beyond a classroom demo: thoughtful interfaces, useful backend logic and data handled carefully. My interests span full-stack engineering, backend systems, AI and large language models.</p>
        </section>

        <section id="work">
          <h2 className="rv">Selected work</h2>
          <div className="grid">
            {projects.map(([name, text, stack, code, live], i) => (
              <div className="rv" key={name} style={{ transitionDelay: (i % 2) * 120 + "ms" }}>
                <article onPointerMove={tilt} onPointerLeave={reset}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <small>{stack}</small>
                  <div>{code && <Link href={code}>Source code</Link>}{live && <Link href={live}>Live demo</Link>}</div>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section id="skills">
          <h2 className="rv">Toolbox</h2>
          <div className="marquee">
            <div>{[...skills, ...skills].map((s, i) => <span key={i}>{s}</span>)}</div>
          </div>
        </section>

        <section>
          <h2 className="rv">What comes next</h2>
          <ol>{journey.map(([t, d]) => <li className="rv" key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </section>

        <Certificates onPointerMove={tilt} onPointerLeave={reset} />

        <section id="connect" className="rv end">
          <h2>Let’s build something</h2>
          <Link href="https://www.linkedin.com/in/parth-nikam-535132375/">LinkedIn</Link>
          <Link href={GH + "Parth170606"}>GitHub</Link>
        </section>
      </main>
    </>
  );
}