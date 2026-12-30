import { useEffect, useRef, useState } from "react";
import { CLIPPER_STAGES } from "../clipper.js";

// The Clipper workflow as a prototype film of the product's own screens (the "Shorts from long video"
// design: Upload, Preparing, Pick candidates, Vertical editor), played on one clock with a cursor
// clicking through them, the way a Figma prototype recording plays. Screens are laid out on a fixed
// 1280×760 stage and scaled to fit. Reduced motion shows the editor, still.

const LOOP = 23;
const STILL = 14;
const STAGE_W = 1280;
const STAGE_H = 760;

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
/** 0 before a, 1 after b, eased in between. */
const seg = (t, a, b) => ease(clamp((t - a) / (b - a)));
const lerp = (a, b, k) => a + (b - a) * k;

// When each screen is on: [comes in, goes out].
const SCENES = { upload: [0, 3.0], preparing: [3.0, 7.6], candidates: [7.6, 11.8], editor: [11.8, 18.4], done: [18.4, LOOP] };

/** Seconds into the loop, advanced every frame while the film is on screen; and the stage's scale. */
function useFilm() {
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(0.5);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / STAGE_W));
    if (el) resize.observe(el);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setT(STILL); return () => resize.disconnect(); }
    let frame = 0;
    let visible = true;
    let last = performance.now();
    let clock = 0;
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    if (el) seen.observe(el);
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visible) { clock = (clock + dt) % LOOP; setT(clock); }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); resize.disconnect(); };
  }, []);
  return [t, scale, ref];
}

/** A screen slides in from the right and out to the left, like a prototype's smart animate. */
function sceneStyle(t, [a, b]) {
  const inK = a === 0 ? 1 : seg(t, a - 0.1, a + 0.45);
  const outK = b === LOOP ? 0 : seg(t, b - 0.1, b + 0.45);
  return {
    opacity: inK * (1 - outK),
    transform: `translateX(${(1 - inK) * 60 - outK * 60}px) scale(${lerp(0.985, 1, inK)})`,
    pointerEvents: "none",
  };
}

// The cursor's stops: [time it arrives, x, y]. It clicks on arrival at each CLICK.
const PATH = [
  [0, 1180, 720], [1.6, 430, 503], [2.6, 430, 503],
  [3.3, 980, 690], [8.6, 980, 690], [9.8, 466, 624], [10.9, 466, 624],
  [12.4, 900, 700], [13.3, 492, 288], [14.6, 492, 288], [15.3, 892, 288], [16.4, 892, 288], [17.2, 1100, 152], [18.2, 1100, 152],
  [19.2, 1240, 740],
];
const CLICKS = [1.7, 10.0, 13.4, 15.4, 17.3];

function cursorAt(t) {
  for (let i = 1; i < PATH.length; i += 1) {
    const [tb, xb, yb] = PATH[i];
    const [ta, xa, ya] = PATH[i - 1];
    if (t <= tb) { const k = seg(t, ta, tb); return [lerp(xa, xb, k), lerp(ya, yb, k)]; }
  }
  const [, x, y] = PATH[PATH.length - 1];
  return [x, y];
}

const C = { bg: "#05070D", bar: "#070A12", panel: "#0B101C", line: "#1B2230", text: "#F1F5F9", dim: "#A7B3C5", soft: "#94A3B8", violet: "#6D28D9", lilac: "#A78BFA", lav: "#C4B5FD" };
const pressed = (t, at) => (t > at && t < at + 0.25 ? "scale(.96)" : "none");

function Chrome() {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 28px", background: C.bar }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: "#7C3AED", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 18 }}>D</span>
        <span style={{ lineHeight: 1.2 }}><b style={{ display: "block", fontSize: 17 }}>Dalaillama</b><span style={{ fontSize: 12, color: C.soft }}>Creator Studio</span></span>
      </div>
      <div style={{ display: "flex", gap: 4, padding: "0 28px", background: C.bar, borderBottom: `1px solid ${C.line}`, height: 48, alignItems: "stretch" }}>
        <span style={{ display: "flex", alignItems: "center", padding: "0 16px", color: "#CBD5E1", fontWeight: 600 }}>Repair existing clip</span>
        <span style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 16px", fontWeight: 700, boxShadow: `inset 0 -3px 0 ${C.lilac}` }}>
          Shorts from long video <span style={{ fontSize: 12, color: "#DDD6FE", background: "#2A1B52", padding: "2px 8px", borderRadius: 999 }}>New</span>
        </span>
      </div>
    </>
  );
}

const Abs = ({ x, y, w, h, style, children }) => <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", ...style }}>{children}</div>;
const H1 = ({ children, sub }) => (
  <Abs x={80} y={140} w={1120}>
    <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em" }}>{children}</div>
    <div style={{ color: C.dim, marginTop: 6 }}>{sub}</div>
  </Abs>
);

function UploadScreen({ t }) {
  const hover = t > 1.2 && t < 3;
  return (
    <>
      <H1 sub="We find the 4 best moments, follow whoever is speaking, and make each one ready to post.">Turn one long video into vertical shorts</H1>
      <Abs x={80} y={250} w={700} h={370} style={{ border: `2px dashed ${hover ? C.lilac : "#4C3A86"}`, borderRadius: 12, background: hover ? "#110d24" : "#0B0D1A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transition: "all .2s" }}>
        <svg width="72" height="56" viewBox="0 0 72 56" fill="none"><rect x="1.5" y="8.5" width="50" height="34" rx="5" stroke={C.lilac} strokeWidth="3" /><path d="M21 18l12 7.5L21 33z" fill={C.lilac} /><rect x="46" y="14" width="24" height="40" rx="5" fill="#0B0D1A" stroke={C.text} strokeWidth="3" /><circle cx="58" cy="29" r="4" fill={C.text} /><path d="M51 43a7 7 0 0 1 14 0z" fill={C.text} /></svg>
        <div style={{ fontSize: 21, fontWeight: 700 }}>Drop your video here</div>
        <div style={{ color: C.dim }}>MP4 or MOV, up to 3 hours and 10 GB</div>
        <div style={{ padding: "13px 28px", borderRadius: 8, background: hover ? "#7C3AED" : C.violet, fontWeight: 700, transform: pressed(t, 1.7) }}>Choose video</div>
        <div style={{ fontSize: 14, color: C.soft }}>Only a small copy is uploaded. Your original stays on this laptop.</div>
      </Abs>
      <Abs x={800} y={250} w={400} h={370} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 12, padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Optional</div>
        <div><div style={{ fontWeight: 600 }}>Captions file (SRT)</div><div style={{ fontSize: 14, color: C.dim }}>Makes the words more accurate. Without it, we write them from the audio.</div></div>
        <div style={{ alignSelf: "flex-start", padding: "10px 16px", border: "1px solid #334155", borderRadius: 8, fontWeight: 600 }}>Add SRT</div>
        <div style={{ fontWeight: 600 }}>Language spoken</div>
        <div style={{ height: 44, borderRadius: 8, border: "1px solid #334155", background: C.bar, display: "flex", alignItems: "center", padding: "0 12px" }}>Detect automatically</div>
      </Abs>
    </>
  );
}

function Step({ y, title, note, state, pct }) {
  const ring = state === "done" ? "#38D67A" : state === "on" ? C.lilac : "#475569";
  return (
    <Abs x={284} y={y} w={712} h={100} style={{ display: "flex", gap: 16, borderTop: y > 250 ? `1px solid ${C.line}` : "none", paddingTop: 22 }}>
      <svg width="28" height="28" viewBox="0 0 28 28" style={{ flex: "none" }}>
        <circle cx="14" cy="14" r="12.5" fill={state === "done" ? "#38D67A" : "none"} stroke={ring} strokeWidth="3" />
        {state === "done" && <path d="M8 14.5l4 4 8-9" stroke="#05070D" strokeWidth="3" fill="none" />}
        {state === "on" && <circle cx="14" cy="14" r="5" fill={C.lilac} />}
      </svg>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}><b style={{ fontSize: 17, color: state === "wait" ? "#CBD5E1" : C.text }}>{title}</b>{pct != null && <b style={{ color: "#DDD6FE" }}>{Math.round(pct)}%</b>}</div>
        {pct != null
          ? <div style={{ height: 10, borderRadius: 5, background: C.line, margin: "12px 0 0", overflow: "hidden" }}><div style={{ height: 10, width: `${pct}%`, background: "#8B5CF6" }} /></div>
          : <div style={{ fontSize: 14, color: C.dim, marginTop: 4 }}>{note}</div>}
      </div>
    </Abs>
  );
}

function PreparingScreen({ t }) {
  const pct = 100 * seg(t, 3.4, 5.4);
  const s1 = t > 5.5 ? "done" : "on";
  const s2 = t > 6.6 ? "done" : t > 5.5 ? "on" : "wait";
  const s3 = t > 7.3 ? "done" : t > 6.6 ? "on" : "wait";
  return (
    <>
      <Abs x={260} y={140} w={760}><div style={{ fontSize: 30, fontWeight: 800 }}>Preparing your video</div><div style={{ color: C.dim, marginTop: 6 }}>Founder podcast, episode 12 · 58 min · 4.4 GB</div></Abs>
      <Abs x={260} y={228} w={760} h={330} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 12 }} />
      <Step y={232} title="Making and sending a small copy" state={s1} pct={s1 === "on" ? pct : null} note="Done" />
      <Step y={340} title="Finding the best moments" state={s2} note={s2 === "done" ? "12 moments found" : "Listening to every minute of it…"} />
      <Step y={448} title="Cutting your 4 clips" state={s3} note="This takes a few seconds." />
    </>
  );
}

const CLIPS = [
  { score: 92, title: "He quit with ₹40,000 left", why: "Opens on a number and ends with the risk paying off.", len: "0:42", bg: "#1C1838", x1: 52, x2: 112, at: [21], source: "One clip at 12:04" },
  { score: 88, title: "Why the first 3 hires failed", why: "The question, the mistake and the lesson, from three places.", len: "0:51", bg: "#12263A", x1: 46, x2: 116, at: [14, 47, 78], source: "3 small clips joined" },
  { score: 84, title: "The pricing mistake", why: "Strong claim in the first two seconds.", len: "0:36", bg: "#2B1C2E", x1: 48, x2: 114, at: [56], source: "One clip at 32:40" },
  { score: 81, title: "One question for every customer", why: "Practical tip that makes sense on its own.", len: "0:48", bg: "#14302B", x1: 50, x2: 110, at: [36, 88], source: "2 small clips joined" },
];

/** Two people talking, as the design draws them; the speaking one gently bobs. */
function TwoShot({ clip, t }) {
  const body = (x) => `M${x - 22} 80a22 24 0 0 1 44 0z`;
  const bob = Math.sin(t * 9) * 0.8;
  return (
    <svg width="100%" height="100%" viewBox="0 0 160 90" style={{ display: "block", background: clip.bg }}>
      <rect y="70" width="160" height="20" fill="#000" fillOpacity=".28" />
      <g transform={`translate(0 ${bob})`}><circle cx={clip.x1} cy="38" r="12" fill="#D9A67E" /><path d={body(clip.x1)} fill="#8B5CF6" /></g>
      <circle cx={clip.x2} cy="38" r="12" fill="#B97F5A" /><path d={body(clip.x2)} fill="#2DA79B" />
    </svg>
  );
}

function CandidatesScreen({ t }) {
  return (
    <>
      <H1 sub="Founder podcast, episode 12 · 58 min · 12 moments found">Your 4 best clips are ready</H1>
      {CLIPS.map((c, i) => {
        const k = seg(t, 7.9 + i * 0.18, 8.5 + i * 0.18);
        const x = 80 + i * 285;
        const hot = i === 1 && t > 9.6;
        return (
          <Abs key={c.title} x={x} y={230 + 24 * (1 - k)} w={265} h={440} style={{ opacity: k, background: C.panel, border: `1px solid ${hot ? C.lilac : C.line}`, borderRadius: 12, overflow: "hidden", boxShadow: hot ? "0 0 0 3px rgba(167,139,250,.25)" : "none" }}>
            <div style={{ position: "relative", height: 149 }}>
              <TwoShot clip={c} t={t} />
              <span style={{ position: "absolute", left: "50%", top: "50%", width: 44, height: 44, margin: -22, borderRadius: 99, background: "#fff", display: "grid", placeItems: "center" }}><svg width="16" height="16" viewBox="0 0 18 18"><path d="M5 2.5l10 6.5-10 6.5z" fill="#05070D" /></svg></span>
              <span style={{ position: "absolute", right: 8, bottom: 8, fontSize: 13, fontWeight: 700, background: C.bg, padding: "2px 7px", borderRadius: 5 }}>{c.len}</span>
            </div>
            <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
              <div><b style={{ fontSize: 22, color: C.lav }}>{Math.round(c.score * seg(t, 8.2 + i * 0.18, 9.0 + i * 0.18))}</b> <span style={{ fontSize: 13, color: C.soft }}>out of 100</span></div>
              <b style={{ fontSize: 17, lineHeight: 1.3, minHeight: 44 }}>{c.title}</b>
              <div style={{ fontSize: 14, color: C.dim, minHeight: 60 }}>{c.why}</div>
              <div style={{ position: "relative", height: 8, borderRadius: 4, background: C.line }}>{c.at.map((n) => <span key={n} style={{ position: "absolute", height: 8, width: 7, borderRadius: 3, background: C.lilac, left: `${n}%` }} />)}</div>
              <div style={{ fontSize: 13, color: C.soft }}>{c.source}</div>
            </div>
            <Abs x={16} y={372} w={170} h={44} style={{ borderRadius: 8, background: hot ? "#7C3AED" : C.violet, display: "grid", placeItems: "center", fontWeight: 700, transform: i === 1 ? pressed(t, 10.0) : "none" }}>Make short</Abs>
            <Abs x={196} y={372} w={53} h={44} style={{ borderRadius: 8, border: "1px solid #334155", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 14 }}>Trim</Abs>
          </Abs>
        );
      })}
    </>
  );
}

const LAYOUTS = ["Speaker focus", "Two tiles", "AI video on top", "AI video below"];
// Caption lines, word by word; the highlighted word is the one the speaker leans on.
const CAPTION = [["I", "hired", "for", "speed,"], ["not", "for", "fit"]];
const CAPTION_WORDS = CAPTION.flat().length;

/** The vertical preview: the layout the editor has picked, with word-by-word captions. */
function Preview({ layout, t, words, lines = CAPTION, hot = "speed," }) {
  const head = (cx, cy, r, skin) => <><circle cx={cx} cy={cy} r={r} fill={skin} /><path d={`M${cx - r} ${cy - 6}a${r} ${r} 0 0 1 ${2 * r} 0c-${r / 3} -${r / 2.2} -${r * 1.7} -${r / 2.2} -${2 * r} 0z`} fill="#2A1A14" /></>;
  const talk = 1 + Math.abs(Math.sin(t * 8)) * 0.03;
  return (
    <svg width="270" height="480" viewBox="0 0 304 542" style={{ display: "block" }}>
      {layout === 0 && <g><rect width="304" height="542" fill="#12263A" /><rect y="430" width="304" height="112" fill="#0C1A28" /><g transform={`translate(152 200) scale(${talk}) translate(-152 -200)`}>{head(152, 200, 66, "#D9A67E")}</g><path d="M22 470a130 180 0 0 1 260 0z" fill="#8B5CF6" /></g>}
      {layout === 1 && <g><rect width="304" height="271" fill="#12263A" />{head(152, 104, 44, "#D9A67E")}<path d="M66 271a86 112 0 0 1 172 0z" fill="#8B5CF6" /><rect y="271" width="304" height="271" fill="#171C22" /><circle cx="152" cy="375" r="44" fill="#6F6963" /><path d="M66 542a86 112 0 0 1 172 0z" fill="#47524F" /><rect y="269" width="304" height="4" fill="#05070D" /></g>}
      {layout === 2 && <g><rect width="304" height="271" fill="#3A2412" /><path d="M40 210h224v12H40z" fill="#FDBA74" />{[[70, 120, 90], [136, 150, 60], [202, 184, 26]].map(([x, y, h], i) => <rect key={x} x={x} y={y + (1 - seg(t, 15.6 + i * 0.2, 16 + i * 0.2)) * h} width="34" height={h * seg(t, 15.6 + i * 0.2, 16 + i * 0.2)} fill="#FB923C" />)}<rect y="271" width="304" height="271" fill="#12263A" />{head(152, 375, 44, "#D9A67E")}<path d="M66 542a86 112 0 0 1 172 0z" fill="#8B5CF6" /></g>}
      {lines.map((line, row) => {
        const before = lines.slice(0, row).flat().length;
        return (
          <text key={row} x="152" y={(layout === 0 ? 404 : 236) + row * 30} textAnchor="middle" style={{ font: "900 25px Inter, sans-serif", paintOrder: "stroke", stroke: "#000", strokeWidth: 5 }}>
            {line.map((w, i) => <tspan key={i} fill={w === hot ? "#FDE047" : "#fff"} fillOpacity={before + i < words ? 1 : 0}>{i ? " " : ""}{w}</tspan>)}
          </text>
        );
      })}
    </svg>
  );
}

function EditorScreen({ t }) {
  const layout = t > 15.4 ? 2 : t > 13.4 ? 0 : 1;
  const local = (t - 12.2) % 3.2;
  const words = Math.min(CAPTION_WORDS, Math.floor(local / 0.32) + 1);
  const play = clamp((t - 12) / 6.4);
  const time = Math.floor(7 + play * 12);
  const rows = [["Speaker 1", "#7C3AED", [[0, 26], [38, 22], [72, 28]]], ["Speaker 2", "#23877D", [[26.5, 11], [60.5, 11]]], ["Added video", "#B4591A", [[42, 12], [78, 17]]]];
  return (
    <>
      <Abs x={80} y={124} w={800}><div style={{ fontSize: 14, fontWeight: 600, color: C.lav }}>Back to clips</div><div style={{ fontSize: 26, fontWeight: 800 }}>Why the first 3 hires failed</div></Abs>
      <Abs x={990} y={128} w={210} h={48} style={{ borderRadius: 8, background: t > 17.1 ? "#7C3AED" : C.violet, display: "grid", placeItems: "center", fontWeight: 700, transform: pressed(t, 17.3) }}>Make final video</Abs>
      <Abs x={80} y={200} w={272} h={482} style={{ borderRadius: 16, overflow: "hidden", border: "1px solid #334155" }}>
        <Preview layout={layout} t={t} words={words} />
        <span style={{ position: "absolute", left: 10, top: layout === 2 ? 252 : 10, fontSize: 13, fontWeight: 700, background: C.violet, padding: "3px 9px", borderRadius: 6 }}>Speaker 1</span>
        {layout === 2 && <span style={{ position: "absolute", right: 10, top: 10, fontSize: 13, fontWeight: 700, background: C.bg, color: "#FED7AA", padding: "3px 9px", borderRadius: 6 }}>AI video</span>}
      </Abs>
      <Abs x={80} y={694} w={272}><span style={{ color: "#CBD5E1" }}>▶ 0:{String(time).padStart(2, "0")} / 0:51</span></Abs>
      <Abs x={400} y={210} w={800}><b style={{ fontSize: 18 }}>Layout</b></Abs>
      {LAYOUTS.map((name, i) => (
        <Abs key={name} x={400 + i * 200} y={248} w={185} h={80} style={{ borderRadius: 10, border: `2px solid ${layout === i ? C.lilac : C.line}`, background: layout === i ? "#1A1433" : C.panel, display: "flex", gap: 12, alignItems: "center", padding: "0 12px", fontWeight: 600, transform: pressed(t, [13.4, 0, 15.4, 0][i] || 99) }}>
          <svg width="26" height="46" viewBox="0 0 30 52"><rect x="1" y="1" width="28" height="50" rx="4" fill={i >= 2 && i === 2 ? "#FB923C" : "#8B5CF6"} /><path d="M1 27h28v20a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" fill={i === 0 ? "#8B5CF6" : i === 3 ? "#FB923C" : i === 1 ? "#475569" : "#8B5CF6"} /></svg>{name}
        </Abs>
      ))}
      <Abs x={400} y={350} w={800} h={200} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 12, padding: "18px 20px" }}>
        <b style={{ fontSize: 18 }}>Who is speaking</b>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          {rows.map(([name, color, bars]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 96, fontSize: 14, fontWeight: 600, color: "#CBD5E1" }}>{name}</span>
              <span style={{ position: "relative", flex: 1, height: 30, borderRadius: 6, background: "#131A28" }}>
                {bars.map(([l, w]) => <span key={l} style={{ position: "absolute", height: 30, borderRadius: 6, background: color, left: `${l}%`, width: `${w}%`, opacity: name === "Added video" && layout !== 2 ? 0.35 : 1 }} />)}
                <span style={{ position: "absolute", top: -5, height: 40, width: 2, left: `${8 + play * 84}%`, background: "#fff" }} />
              </span>
            </div>
          ))}
        </div>
      </Abs>
      <Abs x={400} y={570} w={800} h={112} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 12, padding: "16px 20px" }}>
        <b style={{ fontSize: 18 }}>Add video where it helps</b>
        <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 12 }}><b style={{ width: 84, fontSize: 14, color: "#FED7AA" }}>6 seconds</b><span style={{ flex: 1 }}>Three hires leaving, one after another</span><span style={{ padding: "8px 14px", border: "1px solid #7C5CD6", borderRadius: 8, color: "#DDD6FE", fontWeight: 700 }}>{layout === 2 ? "✓ Added" : "Generate or upload"}</span></div>
      </Abs>
    </>
  );
}

function DoneScreen({ t }) {
  const phones = [
    [CLIPS[0], 0, [["I", "quit", "with"], ["₹40,000", "left"]], "₹40,000"],
    [CLIPS[1], 2, CAPTION, "speed,"],
    [CLIPS[3], 1, [["Ask", "every"], ["customer", "this"]], "this"],
  ];
  return (
    <>
      <Abs x={0} y={136} w={STAGE_W} style={{ textAlign: "center" }}>
        <div style={{ fontSize: 32, fontWeight: 800 }}>3 shorts ready to post</div>
        <div style={{ color: C.dim, marginTop: 6 }}>From one 58-minute podcast, while the kettle boiled.</div>
      </Abs>
      {phones.map(([clip, layout, lines, hot], i) => {
        const k = seg(t, 18.8 + i * 0.25, 19.6 + i * 0.25);
        const x = lerp(504, 196 + i * 308, k);
        return (
          <Abs key={clip.title} x={x} y={230} w={272} h={482} style={{ opacity: i === 1 ? 1 : k, borderRadius: 16, overflow: "hidden", border: "1px solid #334155", zIndex: i === 1 ? 2 : 1 }}>
            <Preview layout={layout} t={t} words={99} lines={lines} hot={hot} />
            <span style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontSize: 13, fontWeight: 800 }}><span style={{ background: "rgba(56,214,122,.18)", border: "1px solid #38D67A", color: "#38D67A", borderRadius: 99, padding: "3px 10px" }}>✓ Ready · {clip.len}</span></span>
          </Abs>
        );
      })}
    </>
  );
}

export default function ClipperFilm() {
  const [t, scale, ref] = useFilm();
  const [cx, cy] = cursorAt(t);
  const click = CLICKS.find((at) => t > at && t < at + 0.5);
  const stage = t < SCENES.preparing[0] ? 0 : t < SCENES.editor[0] ? 1 : 2;
  const fade = t < 0.3 ? t / 0.3 : t > LOOP - 0.5 ? (LOOP - t) / 0.5 : 1;
  const chrome = t < SCENES.done[0] + 0.2;
  return (
    <div className="clipper-film">
      <ol className="clipper-demo-steps">
        {CLIPPER_STAGES.map(([title], i) => <li key={title} className={i === stage ? "is-on" : ""}>{i + 1}. {title}</li>)}
      </ol>
      <div className="clipper-film-frame" ref={ref} role="img" aria-label="Clipper at work: a long podcast is uploaded and prepared, its 4 best clips are scored, one is opened in the vertical editor where the layout changes and captions play, and three Shorts come out ready to post">
        <div className="clipper-film-stage" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})`, opacity: fade }} aria-hidden="true">
          <div style={{ opacity: chrome ? 1 : 0, transition: "opacity .4s" }}><Chrome /></div>
          <div style={{ position: "absolute", inset: 0, ...sceneStyle(t, SCENES.upload) }}><UploadScreen t={t} /></div>
          <div style={{ position: "absolute", inset: 0, ...sceneStyle(t, SCENES.preparing) }}><PreparingScreen t={t} /></div>
          <div style={{ position: "absolute", inset: 0, ...sceneStyle(t, SCENES.candidates) }}><CandidatesScreen t={t} /></div>
          <div style={{ position: "absolute", inset: 0, ...sceneStyle(t, SCENES.editor) }}><EditorScreen t={t} /></div>
          <div style={{ position: "absolute", inset: 0, ...sceneStyle(t, SCENES.done) }}><DoneScreen t={t} /></div>
          {click && <span className="clipper-film-ring" style={{ left: cx, top: cy, transform: `translate(-50%,-50%) scale(${0.4 + 1.4 * seg(t, click, click + 0.5)})`, opacity: 1 - seg(t, click, click + 0.5) }} />}
          <svg className="clipper-film-cursor" style={{ left: cx, top: cy, opacity: t > 18.6 ? 1 - seg(t, 18.6, 19.2) : 1 }} width="26" height="34" viewBox="0 0 15 22"><path d="M0 0 L0 18 L5 13.5 L8.5 21 L11.5 19.6 L8 12.4 L14.5 12.4 Z" fill="#fff" stroke="#0b0d14" strokeWidth="1.2" /></svg>
        </div>
      </div>
    </div>
  );
}
