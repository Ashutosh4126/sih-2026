"use client";

import { useEffect, useState } from "react";

const TICKER_ITEMS = [
  "CONTROL ROOM · LIVE CORRIDOR STATUS",
  "4 CORRIDORS UNDER ACTIVE BLOCK REQUEST",
  "1 CONFLICT AWAITING RESOLUTION",
];

const STATS = [
  { end: 87.4, suffix: "%", label: "Network-wide asset availability" },
  { end: 12, suffix: "", label: "Blocks approved this week" },
  { end: 1, suffix: "", label: "Unresolved conflicts" },
  { end: 26, suffix: "", label: "Overdue jobs in queue" },
];

const DEPT_CARDS = [
  { name: "Engineering (TMS)", sub: "Track & formation defects", availability: 82, gaugeCls: "clear" },
  { name: "Signal & Telecom (SMMS)", sub: "Interlocking & comms faults", availability: 68, gaugeCls: "caution" },
  { name: "Traction Distribution (TDMS)", sub: "OHE & power feed defects", availability: 91, gaugeCls: "clear" },
];

const LEDGER_ROWS = [
  { corridor: "Mumbai CST – Pune", dept: "Engineering", window: "02:10 – 04:40", reason: "Rail fracture, Km 412", crit: "High", status: "CLEARED", cls: "clear" },
  { corridor: "Vadodara – Surat", dept: "Signal & Telecom", window: "01:30 – 03:00", reason: "Point machine overdue", crit: "Medium", status: "IN REVIEW", cls: "caution" },
  { corridor: "Madgaon Yard", dept: "Traction (TDMS)", window: "04:00 – 06:20", reason: "OHE insulator replacement", crit: "High", status: "CONFLICT", cls: "danger" },
  { corridor: "Madgaon Yard", dept: "Engineering", window: "04:30 – 06:00", reason: "Ballast renewal, Km 780", crit: "Medium", status: "CONFLICT", cls: "danger" },
  { corridor: "Hubballi – Belagavi", dept: "Signal & Telecom", window: "23:45 – 02:00", reason: "Cable fault, block hut 9", crit: "Low", status: "CLEARED", cls: "clear" },
  { corridor: "Mysuru – Bengaluru", dept: "Traction (TDMS)", window: "03:00 – 05:15", reason: "Feeder overdue inspection", crit: "Medium", status: "CLEARED", cls: "clear" },
];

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

export default function Dashboard() {
  const [navOpen, setNavOpen] = useState(false);
  const [target, setTarget] = useState(75);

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
            <li><a href="/dashboard" className="active">Control Room</a></li>
            <li><a href="/schedule">Block Planner</a></li>
            <li><a href="/integration">Data Sources</a></li>
            <li><a href="/analytics">AI Priority Engine</a></li>
          </ul>
        </div>
      </header>

      <main className="wrap section" style={{ paddingTop: 40 }}>
        <div className="section-head">
          <div>
            <h2>Control room</h2>
            <p>Every department&apos;s block requests, in one live view.</p>
          </div>
          <a href="/schedule" className="btn btn-primary">Go to block planner</a>
        </div>

        <div className="stats" style={{ marginBottom: 40 }}>
          {STATS.map((s, i) => <StatCounter key={i} {...s} />)}
        </div>

        <div className="panel slider-panel">
          <p className="slider-panel__title">Availability target</p>
          <div className="slider-block">
            <div className="slider-head">
              <b>Minimum acceptable availability</b>
              <span className="slider-val">{target}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={target}
              onChange={(e) => setTarget(parseInt(e.target.value, 10))}
            />
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: 44 }}>
          {DEPT_CARDS.map((d, i) => {
            const below = d.availability < target;
            return (
              <div
                key={i}
                className="panel dept-card"
                style={{
                  padding: "20px 22px",
                  borderLeft: below ? "3px solid var(--signal-danger)" : "",
                }}
              >
                <h3 style={{ margin: "0 0 4px", fontSize: 15 }}>{d.name}</h3>
                <span className="mono" style={{ color: "var(--ink-soft)", fontSize: 12.5 }}>{d.sub}</span>
                <div className="gauge">
                  <div className={"gauge__fill " + d.gaugeCls} style={{ width: d.availability + "%" }}></div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12.5, color: "var(--ink-soft)" }}>
                  <span
                    className="dept-status"
                    style={below ? { color: "var(--signal-danger)", fontWeight: 600 } : {}}
                  >
                    {below ? "Below target" : "Availability"}
                  </span>
                  <span className="mono">{d.availability}%</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="section-head">
          <div>
            <h2 style={{ fontSize: 20 }}>Today&apos;s block ledger</h2>
            <p>All three departments, one merged list.</p>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--signal-clear)" }}></i>Cleared</span>
            <span><i style={{ background: "var(--signal-caution)" }}></i>In review</span>
            <span><i style={{ background: "var(--signal-danger)" }}></i>Conflict</span>
          </div>
        </div>

        <div className="panel" style={{ overflowX: "auto", marginBottom: 56 }}>
          <table className="ledger">
            <thead>
              <tr>
                <th>Corridor</th><th>Department</th><th>Requested window</th><th>Reason</th><th>Criticality</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {LEDGER_ROWS.map((r, i) => (
                <tr key={i}>
                  <td>{r.corridor}</td>
                  <td>{r.dept}</td>
                  <td className="mono">{r.window}</td>
                  <td>{r.reason}</td>
                  <td className="mono">{r.crit}</td>
                  <td><span className={"status-chip " + r.cls}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel" style={{ padding: "24px 26px", borderLeft: "3px solid var(--signal-danger)", marginBottom: 60 }}>
          <h3 style={{ margin: "0 0 6px", fontSize: 15, color: "var(--signal-danger)" }}>Conflict at Madgaon Yard</h3>
          <p style={{ margin: "0 0 14px", color: "var(--ink-soft)", fontSize: 14 }}>
            Engineering &amp; Traction overlap on the same line. AI fix: shift the Traction job 25 min earlier — both run in one 04:00–06:20 block.
          </p>
          <a href="/schedule" className="btn btn-primary">Review suggested resolution</a>
        </div>
      </main>

      <footer className="site">
        <div className="wrap">
          <span>RailRakshak — prototype for SIH 2026 · PS 26027 · Ministry of Railways</span>
          <div className="foot-links">
            <a href="/">Home</a>
            <a href="/schedule">Block Planner</a>
            <a href="/integration">Data Sources</a>
            <a href="/analytics">AI Priority Engine</a>
          </div>
        </div>
      </footer>
    </>
  );
}