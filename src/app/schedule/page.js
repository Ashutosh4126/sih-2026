"use client";

import { useState } from "react";

const TICKER_ITEMS = [
  "BLOCK PLANNER · WEEKLY & MONTHLY HORIZONS",
  "PLAN GENERATED FROM TMS + SMMS + TDMS + COA FEED",
];

const APPROX_SCORE = { clear: 30, caution: 60, danger: 90 };

const WEEKLY_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const WEEKLY_ROWS = [
  {
    corridor: "Mumbai CST–Pune",
    days: [
      [{ cls: "clear", label: "02:10 ENG" }],
      [],
      [{ cls: "clear", label: "02:10 ENG" }],
      [],
      [{ cls: "caution", label: "03:00 S&T" }],
      [],
      [],
    ],
  },
  {
    corridor: "Vadodara–Surat",
    days: [
      [],
      [{ cls: "caution", label: "01:30 S&T" }],
      [],
      [],
      [],
      [{ cls: "clear", label: "02:00 ENG" }],
      [],
    ],
  },
  {
    corridor: "Madgaon Yard",
    days: [
      [{ cls: "danger", label: "04:00 TDMS" }, { cls: "danger", label: "04:30 ENG" }],
      [],
      [],
      [{ cls: "clear", label: "04:00 TDMS" }],
      [],
      [],
      [{ cls: "caution", label: "05:00 S&T" }],
    ],
  },
  {
    corridor: "Hubballi–Belagavi",
    days: [
      [],
      [],
      [{ cls: "clear", label: "23:45 S&T" }],
      [],
      [{ cls: "clear", label: "00:10 ENG" }],
      [],
      [],
    ],
  },
];

const MONTHLY_WEEKS = ["WEEK 1", "WEEK 2", "WEEK 3", "WEEK 4"];

const MONTHLY_ROWS = [
  {
    corridor: "Mumbai CST–Pune",
    weeks: [
      [{ cls: "clear", label: "3 ENG jobs" }],
      [{ cls: "caution", label: "1 S&T job" }],
      [{ cls: "clear", label: "2 ENG jobs" }],
      [],
    ],
  },
  {
    corridor: "Vadodara–Surat",
    weeks: [
      [{ cls: "caution", label: "2 S&T jobs" }],
      [],
      [{ cls: "clear", label: "1 ENG job" }],
      [{ cls: "clear", label: "1 TDMS job" }],
    ],
  },
  {
    corridor: "Madgaon Yard",
    weeks: [
      [{ cls: "danger", label: "Conflict — 2 jobs" }],
      [{ cls: "clear", label: "1 TDMS job" }],
      [],
      [{ cls: "caution", label: "1 S&T job" }],
    ],
  },
  {
    corridor: "Hubballi–Belagavi",
    weeks: [
      [{ cls: "clear", label: "1 S&T job" }],
      [{ cls: "clear", label: "2 ENG jobs" }],
      [],
      [{ cls: "clear", label: "1 TDMS job" }],
    ],
  },
];

function BlockChip({ cls, label, threshold }) {
  const visible = APPROX_SCORE[cls] >= threshold;
  return (
    <span className={"block-chip " + cls} style={{ opacity: visible ? 1 : 0.15 }}>
      {label}
    </span>
  );
}

export default function Schedule() {
  const [navOpen, setNavOpen] = useState(false);
  const [mode, setMode] = useState("weekly");
  const [threshold, setThreshold] = useState(0);

  const rows = mode === "weekly" ? WEEKLY_ROWS : MONTHLY_ROWS;
  const columns = mode === "weekly" ? WEEKLY_DAYS : MONTHLY_WEEKS;
  const gridClass = "schedule-grid" + (mode === "monthly" ? " monthly" : "");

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
            <li><a href="/schedule" className="active">Block Planner</a></li>
            <li><a href="/integration">Data Sources</a></li>
            <li><a href="/analytics">AI Priority Engine</a></li>
          </ul>
        </div>
      </header>

      <main className="wrap section" style={{ paddingTop: 40 }}>
        <div className="section-head">
          <div>
            <h2>Block planner</h2>
            <p>The AI&apos;s output — a conflict-free calendar, week and month.</p>
          </div>
          <div className="toggle-group">
            <button className={mode === "weekly" ? "active" : ""} onClick={() => setMode("weekly")}>WEEKLY</button>
            <button className={mode === "monthly" ? "active" : ""} onClick={() => setMode("monthly")}>MONTHLY</button>
          </div>
        </div>

        <div className="legend" style={{ marginBottom: 22 }}>
          <span><i style={{ background: "var(--signal-clear)" }}></i>Confirmed block</span>
          <span><i style={{ background: "var(--signal-caution)" }}></i>Tentative — awaiting approval</span>
          <span><i style={{ background: "var(--signal-danger)" }}></i>Conflict flagged</span>
        </div>

        <div className="panel slider-panel">
          <p className="slider-panel__title">Priority filter</p>
          <div className="slider-block">
            <div className="slider-head">
              <b>Show blocks scoring above</b>
              <span className="slider-val">{threshold}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={threshold}
              onChange={(e) => setThreshold(parseInt(e.target.value, 10))}
            />
          </div>
        </div>

        <div className={gridClass}>
          <div className="head"></div>
          {columns.map((c) => <div className="head" key={c}>{c}</div>)}

          {rows.map((row) => {
            const cells = mode === "weekly" ? row.days : row.weeks;
            return (
              <div key={row.corridor} style={{ display: "contents" }}>
                <div className="corridor">{row.corridor}</div>
                {cells.map((chips, idx) => (
                  <div key={idx}>
                    {chips.map((chip, ci) => (
                      <BlockChip key={ci} cls={chip.cls} label={chip.label} threshold={threshold} />
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div className="panel reveal" style={{ padding: 26, marginTop: 40, marginBottom: 60 }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>How a block lands here</h3>
          <p style={{ margin: 0, color: "var(--ink-soft)", fontSize: 14, maxWidth: "70ch" }}>
            AI scores every job, then slots it into the emptiest window — batching departments into one possession where it can.
          </p>
          <div style={{ marginTop: 18, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <a href="/analytics" className="btn btn-primary">See how jobs are scored</a>
            <a href="/dashboard" className="btn btn-ghost">Back to control room</a>
          </div>
        </div>
      </main>

      <footer className="site">
        <div className="wrap">
          <span>RailRakshak — prototype for SIH 2026 · PS 26027 · Ministry of Railways</span>
          <div className="foot-links">
            <a href="/">Home</a>
            <a href="/dashboard">Control Room</a>
            <a href="/integration">Data Sources</a>
            <a href="/analytics">AI Priority Engine</a>
          </div>
        </div>
      </footer>
    </>
  );
}