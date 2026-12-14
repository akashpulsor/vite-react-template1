import { useEffect, useState } from "react";

// dalaillama.in/w/demo?view=rsvps: what the couple sees once guests answer, with sample families.
// Numbers count up and replies arrive one by one, the way they do in the week after sending.

const FUNCTIONS = [
  ["Haldi", 18, 3, 2, 6, 41],
  ["Mehndi", 24, 4, 1, 4, 63],
  ["Sangeet", 29, 5, 2, 3, 92],
  ["Shubh Vivah", 36, 2, 1, 2, 148],
  ["Reception", 33, 3, 2, 3, 131],
];

const REPLIES = [
  ["Sharma Family", 4, "Shubh Vivah, Reception", "yes"],
  ["Gupta Ji & family", 5, "All five functions", "yes"],
  ["Nisha Bua", 2, "Mehndi, Sangeet", "yes"],
  ["Verma Family", 3, "Shubh Vivah", "maybe"],
  ["Rohan (college)", 1, "Sangeet, Shubh Vivah", "yes"],
  ["Agarwal Family", 4, "Reception", "no"],
];

function useCount(to, ms = 1400, delay = 0) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf; const t0 = performance.now() + delay;
    const tick = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, delay]);
  return n;
}

const Stat = ({ value, label, delay }) => <div className="sr-stat"><b>{useCount(value, 1400, delay)}</b><span>{label}</span></div>;

export default function SampleRsvps({ colours }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setShown((s) => (s < REPLIES.length ? s + 1 : s)), 900);
    return () => clearInterval(id);
  }, []);
  const style = { "--inv-deep": colours.deep, "--inv-accent": colours.accent, "--inv-paper": colours.paper };
  return (
    <div className="sr-page" style={style}>
      <header className="sr-head">
        <p>Ananya &amp; Kabir</p>
        <h1>Who's coming</h1>
      </header>
      <div className="sr-stats">
        <Stat value={42} label="families sent" delay={0} />
        <Stat value={40} label="opened" delay={200} />
        <Stat value={39} label="replied" delay={400} />
      </div>
      <section className="sr-card">
        <h2>By function</h2>
        <table>
          <thead><tr><th /><th>Yes</th><th>Maybe</th><th>No</th><th>Guests</th></tr></thead>
          <tbody>
            {FUNCTIONS.map(([name, yes, maybe, no, , heads], i) => (
              <tr key={name} style={{ animationDelay: `${0.3 + i * 0.12}s` }}>
                <td>{name}</td><td className="sr-yes">{yes}</td><td>{maybe}</td><td>{no}</td><td><b>{heads}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sr-note">148 people for the wedding: the number your caterer needs.</p>
      </section>
      <section className="sr-card">
        <h2>Latest replies</h2>
        <ul>
          {REPLIES.slice(0, shown).reverse().map(([who, party, what, answer]) => (
            <li key={who}>
              <span className={`sr-dot sr-${answer}`} />
              <div><b>{who}</b>{party > 1 ? ` +${party - 1}` : ""}<small>{answer === "yes" ? "Coming" : answer === "maybe" ? "Maybe" : "Can't come"} · {what}</small></div>
            </li>
          ))}
        </ul>
      </section>
      <p className="sr-foot">Sample · <a href="/w/demo">see the invitation</a></p>
    </div>
  );
}
