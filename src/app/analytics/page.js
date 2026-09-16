"use client";

import { useEffect, useState } from "react";

const TICKER_ITEMS = [
  "AI PRIORITY ENGINE · CRITICALITY × URGENCY × IMPACT",
  "26 JOBS IN QUEUE ACROSS 3 DEPARTMENTS",
];

const INITIAL_ROWS = [
  { id: 1, name: "OHE insulator failure", dept: "TDMS", corridor: "Madgaon Yard", crit: 96, urgency: 94, impact: 90 },
  { id: 2, name: "Rail fracture, Km 412", dept: "TMS", corridor: "Mumbai CST–Pune", crit: 90, urgency: 88, impact: 88 },
  { id: 3, name: "Point machine overdue", dept: "SMMS", corridor: "Vadodara–Surat", crit: 80, urgency: 76, impact: 72 },
  { id: 4, name: "Ballast renewal, Km 780", dept: "TMS", corridor: "Madgaon Yard", crit: 74, urgency: 70, impact: 66 },
  { id: 5, name: "Feeder inspection overdue", dept: "TDMS", corridor: "Mysuru–Bengaluru", crit: 60, urgency: 58, impact: 54 },
  { id: 6, name: "Cable fault, block hut 9", dept: "SMMS", corridor: "Hubballi–Belagavi", crit: 44, urgency: 42, impact: 38 },
  { id: 7, name: "Routine fastening check", dept: "TMS", corridor: "Hubballi–Belagavi", crit: 26, urgency: 22, impact: 22 },
];

const DEFECT_POOL = [
  { name: "Fish plate crack", dept: "TMS", corridor: "Mumbai CST–Pune" },
  { name: "Rail corrugation", dept: "TMS", corridor: "Hubballi–Belagavi" },
  { name: "Point failure", dept: "SMMS", corridor: "Vadodara–Surat" },
  { name: "Axle counter fault", dept: "SMMS", corridor: "Mysuru–Bengaluru" },
  { name: "OHE wire snap", dept: "TDMS", corridor: "Madgaon Yard" },
  { name: "Feeder pillar overload", dept: "TDMS", corridor: "Mumbai CST–Pune" },
  { name: "Interlocking relay fault", dept: "SMMS", corridor: "Madgaon Yard" },
  { name: "Ballast washout", dept: "TMS", corridor: "Vadodara–Surat" },
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function colorFor(score) {
  if (score >= 78) return "var(--signal-danger)";
  if (score >= 45) return "var(--signal-caution)";
  return "var(--signal-clear)";
}

function StatCounter({ end, suffix, label }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf;
    const dur = 1100;
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = end * eased;
      setVal(Number.isInteger(end) ? Math.round(v) : Number(v.toFixed(1)));
      if (p < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [end]);
  return (
    <div className="stat">
      <b>{val}{suffix}</b>
      <span>{label}</span>
    </div>
  );
}

export default function Analytics() {
  const [navOpen, setNavOpen] = useState(false);
  const [weights, setWeights] = useState({ crit: 50, urg: 30, imp: 20 });
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [nextId, setNextId] = useState(INITIAL_ROWS.length + 1);
  const [justAddedId, setJustAddedId] = useState(null);

  const sum = weights.crit + weights.urg + weights.imp || 1;
  const pctCrit = Math.round((weights.crit / sum) * 100);
  const pctUrg = Math.round((weights.urg / sum) * 100);
  const pctImp = Math.round((weights.imp / sum) * 100);

  const scored = rows
    .map((r) => ({
      ...r,
      score: Math.round((r.crit * weights.crit + r.urgency * weights.urg + r.impact * weights.imp) / sum),
    }))
    .sort((a, b) => b.score - a.score);

  const topScore = scored.length ? scored[0].score : 0;
  const highCritCount = scored.filter((r) => r.score >= 78).length;

  function updateWeight(key, value) {
    setWeights((w) => ({ ...w, [key]: parseInt(value, 10) }));
  }

  function injectDefect() {
    const pick = DEFECT_POOL[rand(0, DEFECT_POOL.length - 1)];
    const newRow = {
      id: nextId,
      name: pick.name,
      dept: pick.dept,
      corridor: pick.corridor,
      crit: rand(35, 99),
      urgency: rand(30, 95),
      impact: rand(30, 95),
    };
    setRows((r) => [...r, newRow]);
    setNextId((n) => n + 1);
    setJustAddedId(newRow.id);
    setTimeout(() => setJustAddedId((id) => (id === newRow.id ? null : id)), 1700);
  }

  return (
    <>
      <div className="ticker">
        <div className="ticker__track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <header className="site">
        <div className="wrap nav">
          <a href="/" className="brand">
            <img src="/logo.jpg" alt="RailRakshak logo" className="brand__mark" />
            <span className="brand__text"><b>RailRakshak</b><small>UNIFIED BLOCK PLANNING</small></span>
          </a>
          <button className="navtoggle" aria-label="menu" onClick={() => setNavOpen((o) => !o)}>☰</button>
          <ul className="navlinks" style={{ display: navOpen ? "flex" : undefined }}>
            <li><a href="/">Home</a></li>
            <li><a href="/dashboard">Control Room</a></li>
            <li><a href="/schedule">Block Planner</a></li>
            <li><a href="/integration">Data Sources</a></li>
            <li><a href="/analytics" className="active">AI Priority Engine</a></li>
          </ul>
        </div>
      </header>

      <main className="wrap section" style={{ paddingTop: 40 }}>
        <div className="section-head">
          <div>
            <h2>AI priority engine</h2>
            <p>Every job scored out of 100. Drag the weights below — the queue reorders live.</p>
          </div>
        </div>

        <div className="stats" style={{ marginBottom: 28 }}>
          <StatCounter end={rows.length} suffix="" label="Jobs currently in queue" />
          <StatCounter end={highCritCount} suffix="" label="Flagged high-criticality" />
          <StatCounter end={9} suffix="" label="Days, oldest overdue job" />
          <StatCounter end={topScore} suffix="" label="Top priority score" />
        </div>

        <div style={{ marginBottom: 28 }}>
          <button className="btn btn-primary" onClick={injectDefect}>⚡ Simulate new defect</button>
        </div>

        <div className="panel slider-panel">
          <p className="slider-panel__title">Scoring weights — drag to re-rank the queue</p>
          <div className="slider-block">
            <div className="slider-head">
              <b>Criticality</b> — how severe the defect is
              <span className="slider-val">{pctCrit}%</span>
            </div>
            <input type="range" min="0" max="100" step="5" value={weights.crit} onChange={(e) => updateWeight("crit", e.target.value)} />
          </div>
          <div className="slider-block">
            <div className="slider-head">
              <b>Urgency</b> — days overdue
              <span className="slider-val">{pctUrg}%</span>
            </div>
            <input type="range" min="0" max="100" step="5" value={weights.urg} onChange={(e) => updateWeight("urg", e.target.value)} />
          </div>
          <div className="slider-block">
            <div className="slider-head">
              <b>Impact</b> — effect on asset availability
              <span className="slider-val">{pctImp}%</span>
            </div>
            <input type="range" min="0" max="100" step="5" value={weights.imp} onChange={(e) => updateWeight("imp", e.target.value)} />
          </div>
        </div>

        <div className="panel" style={{ padding: "8px 26px 6px", marginBottom: 56 }}>
          {scored.map((r) => (
            <div
              key={r.id}
              className={"priority-row" + (r.id === justAddedId ? " just-added" : "")}
            >
              <div className="label">
                <b>{r.name}</b>
                <span>{r.dept} · {r.corridor}</span>
              </div>
              <div className="priority-bar-track">
                <div
                  className="priority-bar-fill"
                  style={{ width: r.score + "%", background: colorFor(r.score) }}
                ></div>
              </div>
              <div className="priority-score">{r.score}</div>
            </div>
          ))}
        </div>

        <div className="panel reveal" style={{ padding: 26, marginBottom: 60 }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>This queue fills the block planner</h3>
          <p style={{ margin: "0 0 16px", color: "var(--ink-soft)", fontSize: 14 }}>
            Top-scoring jobs get the emptiest windows first — see it as a real calendar.
          </p>
          <a href="/schedule" className="btn btn-primary">Open the block planner</a>
        </div>
      </main>

      <footer className="site">
        <div className="wrap">
          <span>RailRakshak — prototype for SIH 2026 · PS 26027 · Ministry of Railways</span>
          <div className="foot-links">
            <a href="/">Home</a>
            <a href="/dashboard">Control Room</a>
            <a href="/schedule">Block Planner</a>
            <a href="/integration">Data Sources</a>
          </div>
        </div>
      </footer>
    </>
  );
}