"use client";

import { useState } from "react";

const TICKER_ITEMS = [
  "DATA SOURCES · FOUR SYSTEMS, ONE FEED",
  "TMS → SMMS → TDMS → COA → RailRakshak → BDMS",
];

const FLOW_NODES = [
  { key: "tms", name: "TMS", desc: "Track defects", delay: "0s",
    icon: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M8 4v16" /></> },
  { key: "smms", name: "SMMS", desc: "Signal faults", delay: ".08s",
    icon: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></> },
  { key: "tdms", name: "TDMS", desc: "OHE & power defects", delay: ".16s",
    icon: <path d="M13 3L4 14h6l-1 7 9-11h-6l1-7z" /> },
  { key: "coa", name: "COA", desc: "Timetable & goods forecast", delay: ".24s",
    icon: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 3v3M16 3v3" /><path d="M7 13h3M7 17h3M14 13h3M14 17h3" /></> },
];

const PUBLISH_CARDS = [
  { title: "Published back to BDMS", desc: "Weekly & monthly plans go back as ready-to-approve block requests." },
  { title: "Departments keep their records", desc: "TMS, SMMS, TDMS stay the source of truth. RailRakshak only reads." },
];

function DashedConnector() {
  return (
    <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
      <svg width="2" height="34" viewBox="0 0 2 34">
        <line x1="1" y1="0" x2="1" y2="34" stroke="#9FB4B2" strokeWidth="2" className="pulse" strokeDasharray="5 5" />
      </svg>
    </div>
  );
}

export default function Integration() {
  const [navOpen, setNavOpen] = useState(false);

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
            <li><a href="/integration" className="active">Data Sources</a></li>
            <li><a href="/analytics">AI Priority Engine</a></li>
          </ul>
        </div>
      </header>

      <main className="wrap section" style={{ paddingTop: 40 }}>
        <div className="section-head">
          <div>
            <h2>Where the data comes from</h2>
            <p>Four systems, one pipeline, before any block is approved.</p>
          </div>
        </div>

        <div className="flow">
          {FLOW_NODES.map((n) => (
            <div className="flow-node reveal" style={{ animationDelay: n.delay }} key={n.key}>
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="#C1560B" strokeWidth="1.6">{n.icon}</svg>
              <b>{n.name}</b>
              <span>{n.desc}</span>
            </div>
          ))}
        </div>

        <DashedConnector />

        <div className="engine reveal" style={{ marginBottom: 48 }}>
          <div>
            <h3>RailRakshak engine</h3>
            <p>One record per job. Scored, then checked against real corridor availability — before any block is proposed.</p>
          </div>
          <svg viewBox="0 0 220 160" width="100%">
            <rect x="10" y="10" width="200" height="140" rx="8" fill="#16324F" stroke="#3B6788" />
            <g stroke="#8FB4CE" strokeWidth="1.4">
              <line x1="30" y1="35" x2="190" y2="35" />
              <line x1="30" y1="60" x2="150" y2="60" />
              <line x1="30" y1="85" x2="175" y2="85" />
              <line x1="30" y1="110" x2="130" y2="110" />
            </g>
            <circle cx="30" cy="35" r="4" fill="#2E8B57" />
            <circle cx="30" cy="60" r="4" fill="#D9932C" />
            <circle cx="30" cy="85" r="4" fill="#2E8B57" />
            <circle cx="30" cy="110" r="4" fill="#BE4B3F" />
          </svg>
        </div>

        <DashedConnector />

        <div className="grid-2" style={{ marginBottom: 56 }}>
          {PUBLISH_CARDS.map((c) => (
            <div className="card" key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>

        <div className="panel reveal" style={{ padding: 26, marginBottom: 60 }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Next: how jobs get scored</h3>
          <p style={{ margin: "0 0 16px", color: "var(--ink-soft)", fontSize: 14 }}>
            See the criticality × urgency × impact logic on the AI Priority Engine page.
          </p>
          <a href="/analytics" className="btn btn-primary">View the priority engine</a>
        </div>
      </main>

      <footer className="site">
        <div className="wrap">
          <span>RailRakshak — prototype for SIH 2026 · PS 26027 · Ministry of Railways</span>
          <div className="foot-links">
            <a href="/">Home</a>
            <a href="/dashboard">Control Room</a>
            <a href="/schedule">Block Planner</a>
            <a href="/analytics">AI Priority Engine</a>
          </div>
        </div>
      </footer>
    </>
  );
}