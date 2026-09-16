"use client";

import { useEffect, useRef, useState } from "react";

/* ---------- data (ported from script.js / index.html) ---------- */

const TICKER_ITEMS = [
  "BDMS INTEGRATION LIVE",
  "TMS · SMMS · TDMS · COA UNIFIED FEED",
  "SIH 2026 · PS 26027 · MINISTRY OF RAILWAYS",
  "ASSET AVAILABILITY UP 14.2% IN SIMULATION",
];

const BOARD_ROWS = [
  {
    corridor: ["MUMBAI CST–PUNE", "MUMBAI CST–PUNE", "MYSURU–BENGALURU"],
    window: ["02:10–04:40", "02:10–04:40", "03:00–05:15"],
    status: ["CLEARED", "CLEARED", "CLEARED"],
  },
  {
    corridor: ["VADODARA–SURAT", "VADODARA–SURAT"],
    window: ["01:30–03:00", "01:30–03:00"],
    status: ["PENDING", "IN REVIEW"],
  },
  {
    corridor: ["MADGAON YARD", "MADGAON YARD"],
    window: ["04:00–06:20", "04:00–06:20"],
    status: ["CONFLICT", "CONFLICT", "RESOLVING"],
  },
  {
    corridor: ["HUBBALLI–BELAGAVI", "HUBBALLI–BELAGAVI"],
    window: ["23:45–02:00", "23:45–02:00"],
    status: ["CLEARED", "CLEARED"],
  },
];

const STATUS_CLASS = {
  CLEARED: "clear",
  PENDING: "caution",
  "IN REVIEW": "caution",
  RESOLVING: "caution",
  CONFLICT: "danger",
};

const STATIONS = [
  { name: "Mumbai CST", full: "Mumbai CST–Pune", status: "Cleared", dept: "Engineering", win: "02:10–04:40", cx: 66, cy: 182, lx: 74, ly: 178, cls: "clear" },
  { name: "Pune", full: "Mumbai CST–Pune", status: "Cleared", dept: "Engineering", win: "02:10–04:40", cx: 182, cy: 208, lx: 190, ly: 204, cls: "clear" },
  { name: "Vadodara", full: "Vadodara–Surat", status: "In review", dept: "Signal & Telecom", win: "01:30–03:00", cx: 98, cy: 60, lx: 60, ly: 48, cls: "caution" },
  { name: "Surat", full: "Vadodara–Surat", status: "In review", dept: "Signal & Telecom", win: "01:30–03:00", cx: 196, cy: 80, lx: 204, ly: 76, cls: "caution" },
  { name: "Madgaon Yard", full: "Madgaon Yard", status: "Conflict", dept: "Traction (TDMS) & Engineering", win: "04:00–06:20", cx: 90, cy: 290, lx: 98, ly: 286, cls: "danger" },
  { name: "Hubballi", full: "Hubballi–Belagavi", status: "Cleared", dept: "Signal & Telecom", win: "23:45–02:00", cx: 222, cy: 308, lx: 184, ly: 326, cls: "clear" },
  { name: "Belagavi", full: "Hubballi–Belagavi", status: "Cleared", dept: "Signal & Telecom", win: "23:45–02:00", cx: 270, cy: 288, lx: 278, ly: 284, cls: "clear" },
  { name: "Mysuru", full: "Mysuru–Bengaluru", status: "Cleared", dept: "Traction (TDMS)", win: "03:00–05:15", cx: 248, cy: 366, lx: 198, ly: 384, cls: "clear" },
  { name: "Bengaluru", full: "Mysuru–Bengaluru", status: "Cleared", dept: "Traction (TDMS)", win: "03:00–05:15", cx: 312, cy: 342, lx: 320, ly: 338, cls: "clear" },
];

const MAP_PATHS = [
  { id: "path-mp", cls: "clear", d: "M66,182 Q124,177 182,208", dur: "2.6s" },
  { id: "path-vs", cls: "caution", d: "M98,60 Q147,52 196,80", dur: "3.2s" },
  { id: "path-hb", cls: "clear", d: "M222,308 Q246,283 270,288", dur: "2.2s" },
  { id: "path-mb", cls: "clear", d: "M248,366 Q280,339 312,342", dur: "2.4s" },
];

const STATS = [
  { end: 87.4, suffix: "%", label: "Asset availability, simulated corridor" },
  { end: 3, suffix: "", label: "Departments planning on one calendar" },
  { end: 41, suffix: "%", label: "Fewer overlapping block requests" },
  { end: 2, suffix: "", label: "Planning horizons — weekly & monthly" },
];

const SAHAYAK_QUICK = [
  { q: "Where is maintenance happening now?", label: "Where is maintenance happening?" },
  { q: "What's currently in conflict?", label: "What's in conflict?" },
  { q: "Which department has the most pending jobs?", label: "Busiest department?" },
  { q: "What's the top priority job right now?", label: "Top priority job?" },
  { q: "How many blocks are scheduled today?", label: "Blocks today?" },
];

const KNOWLEDGE = [
  { keys: ["where is maintenance", "maintenance happening", "maintenance going on", "where is work", "current maintenance"],
    a: "Right now: Mumbai CST–Pune (Engineering, 02:10–04:40, cleared) · Vadodara–Surat (Signal & Telecom, 01:30–03:00, in review) · Madgaon Yard (TDMS + Engineering, 04:00–06:20, conflict) · Hubballi–Belagavi (Signal & Telecom, 23:45–02:00, cleared) · Mysuru–Bengaluru (TDMS, 03:00–05:15, cleared)." },
  { keys: ["currently going on", "currently in conflict", "current status", "any conflict", "conflict right now", "status update", "what's happening"],
    a: "One active conflict: Madgaon Yard, where Engineering and Traction Distribution both want the 04:00–06:20 window. RailRakshak's fix — shift the Traction job 25 minutes earlier so both fit in the same possession." },
  { keys: ["which department", "most pending", "most jobs", "busiest department"],
    a: "Engineering (TMS) currently has the most pending jobs — 3 in queue, versus 2 each for Signal & Telecom and Traction Distribution." },
  { keys: ["top priority", "highest priority", "most urgent", "most critical"],
    a: "OHE insulator failure at Madgaon Yard — Traction Distribution — scoring 94/100, the highest in today's queue." },
  { keys: ["how many blocks", "blocks scheduled", "blocks today", "total blocks"],
    a: "6 blocks are on today's ledger across all three departments — 2 cleared without issue, 1 in review, and a conflicting pair at Madgaon Yard." },
  { keys: ["what is railrakshak", "what is this", "about this", "about railrakshak", "project"],
    a: "RailRakshak is an AI system that merges maintenance requests from Engineering (TMS), Signal & Telecom (SMMS) and Traction Distribution (TDMS) with the COA timetable, then outputs one conflict-free block schedule — instead of three departments planning separately." },
  { keys: ["score", "scoring", "priority", "criticality", "urgency", "impact", "how does ai", "rank"],
    a: "Every job gets a score out of 100 from three weighted factors — Criticality, Urgency, and Impact. Try the AI Priority Engine page: drag the weight sliders and watch the whole queue re-rank live." },
  { keys: ["tms", "smms", "tdms", "coa"],
    a: "TMS tracks Engineering defects (track/formation), SMMS tracks Signal & Telecom faults, TDMS tracks Traction/OHE power defects, and COA holds the corridor timetable and goods-train forecast. RailRakshak reads all four before proposing a block." },
  { keys: ["madgaon", "conflict", "yard"],
    a: "Madgaon Yard is flagged because Engineering and Traction Distribution both requested overlapping windows on the same line. RailRakshak's fix: shift the Traction job 25 minutes earlier so both run in the same 04:00–06:20 possession." },
  { keys: ["weekly", "monthly", "horizon", "calendar", "plan"],
    a: "The Block Planner publishes two horizons — a weekly plan for immediate execution, and a rolling monthly plan for longer-range maintenance — both checked against the COA timetable." },
  { keys: ["corridor", "station", "map", "maharashtra", "gujarat", "goa", "karnataka", "network"],
    a: "The live network covers five corridors across Maharashtra, Gujarat, Goa and Karnataka: Mumbai CST–Pune, Vadodara–Surat, Madgaon Yard, Hubballi–Belagavi and Mysuru–Bengaluru. Scroll up to see it, or tap a station on the map." },
  { keys: ["bdms"],
    a: "BDMS is the existing Block Demand Management System where departments request blocks manually today. RailRakshak doesn't replace BDMS — it feeds it a pre-optimized, conflict-free plan instead of raw competing requests." },
  { keys: ["availability", "uptime", "downtime", "asset"],
    a: "By resolving conflicts before approval and batching compatible jobs from different departments into shared blocks, RailRakshak's simulation shows a 14.2% lift in asset availability." },
  { keys: ["hi", "hello", "hey", "namaste"],
    a: "Namaste! Ask me about the AI scoring, the block planner, or why a corridor is flagged." },
  { keys: ["thank", "thanks"],
    a: "Happy to help — feel free to explore the Block Planner or AI Priority Engine pages too." },
];

function findAnswer(text) {
  const t = text.toLowerCase();
  for (const entry of KNOWLEDGE) {
    if (entry.keys.some((k) => t.indexOf(k) !== -1)) return entry.a;
  }
  return "I'm a scripted demo assistant, so I know RailRakshak's own workings best. Try asking about the AI scoring, TMS/SMMS/TDMS, or why Madgaon Yard shows a conflict — or tap a quick question below.";
}

/* ---------- small reusable pieces ---------- */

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

function FlapCell({ options }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  useEffect(() => {
    const id = setInterval(() => {
      setFlip(true);
      setTimeout(() => {
        setI((prev) => (prev + 1) % options.length);
        setFlip(false);
      }, 220);
    }, 2600 + Math.random() * 900);
    return () => clearInterval(id);
  }, [options]);
  return <div className={"flap" + (flip ? " flip" : "")}>{options[i]}</div>;
}

function StatusFlap({ options }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setFlip(true);
      setTimeout(() => {
        setI((prev) => (prev + 1) % options.length);
        setFlip(false);
      }, 220);
    }, 2600 + Math.random() * 900);

    return () => clearInterval(id);
  }, [options]);

  const status = options[i];

  return (
    <div className={"flap" + (flip ? " flip" : "")}>
      <span className={"status-chip " + STATUS_CLASS[status]}>
        {status}
      </span>
    </div>
  );
}

/* ---------- SAHAYAK chatbot ---------- */

function Sahayak() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  function toggleOpen() {
    setOpen((o) => {
      const next = !o;
      if (next && messages.length === 0) {
        setMessages([{ who: "bot", text: "Namaste! I'm SAHAYAK, RailRakshak's AI block planning assistant. Ask me how scoring works, why a corridor is flagged, or what TMS/SMMS/TDMS mean." }]);
      }
      return next;
    });
  }

  function respond(userText) {
    setMessages((m) => [...m, { who: "user", text: userText }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { who: "bot", text: findAnswer(userText) }]);
    }, 550 + Math.random() * 350);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    respond(text);
  }

  return (
    <div id="sahayak-widget" className={open ? "open" : ""}>
      <button id="sahayak-toggle" aria-label="Open SAHAYAK assistant" onClick={toggleOpen}>
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span className="sahayak-ping"></span>
      </button>

      <div id="sahayak-panel">
        <div className="sahayak-head">
          <div className="sahayak-head__id">
            <span className="sahayak-avatar">S</span>
            <div>
              <b>SAHAYAK</b>
              <small><i className="sahayak-online-dot"></i>AI Block Planning Assistant</small>
            </div>
          </div>
          <button id="sahayak-close" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
        </div>

        <div className="sahayak-messages" ref={scrollRef}>
          {messages.map((m, idx) => (
            <div key={idx} className={"sahayak-msg " + m.who}>{m.text}</div>
          ))}
          {typing && (
            <div className="sahayak-msg typing bot"><span></span><span></span><span></span></div>
          )}
        </div>

        <div className="sahayak-quick">
          {SAHAYAK_QUICK.map((q) => (
            <button key={q.q} onClick={() => respond(q.q)}>{q.label}</button>
          ))}
        </div>

        <form id="sahayak-form" onSubmit={handleSubmit}>
          <input
            type="text"
            id="sahayak-input"
            placeholder="Ask SAHAYAK…"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" aria-label="Send">➤</button>
        </form>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function Home() {
  const [navOpen, setNavOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [flash, setFlash] = useState(false);

  function selectStation(s) {
    setSelected(s);
    setFlash(true);
    setTimeout(() => setFlash(false), 400);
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
            <li><a href="/" className="active">Home</a></li>
            <li><a href="/dashboard">Control Room</a></li>
            <li><a href="/schedule">Block Planner</a></li>
            <li><a href="/integration">Data Sources</a></li>
            <li><a href="/analytics">AI Priority Engine</a></li>
          </ul>
        </div>
      </header>

      <main>
        <section className="wrap hero">
          <div className="reveal">
            <div className="eyebrow-tag"><span className="dot"></span> PS 26027 · Ministry of Railways</div>
            <h1 className="display">One AI. One block plan. Every department.</h1>
            <p className="lede"><b>RailRakshak turns three departments&apos; separate maintenance requests into one AI-scheduled, conflict-free block plan.</b> It reads TMS, SMMS and TDMS, checks the COA timetable, and outputs a ready-to-approve calendar.</p>
            <div className="hero-actions">
              <a href="/dashboard" className="btn btn-primary">Open the control room</a>
              <a href="/schedule" className="btn btn-ghost">View a block plan</a>
            </div>
          </div>

          <div className="board reveal" style={{ animationDelay: ".15s" }}>
            <div className="board__head"><span>CORRIDOR</span><span>WINDOW</span><span>STATUS</span></div>
            {BOARD_ROWS.map((row, i) => (
              <div className="board__row" key={i}>
                <FlapCell options={row.corridor} />
                <FlapCell options={row.window} />
                <StatusFlap options={row.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="wrap section" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <div>
              <h2>Live corridor network</h2>
              <p>Tap a station to see its status. Lines pulse while a block window is active.</p>
            </div>
            <div className="legend">
              <span><i style={{ background: "var(--signal-clear)" }}></i>Cleared</span>
              <span><i style={{ background: "var(--signal-caution)" }}></i>In review</span>
              <span><i style={{ background: "var(--signal-danger)" }}></i>Conflict</span>
            </div>
          </div>

          <div className="panel map-panel map-panel--dark">
            <div className="map-hud">
              <span><i className="hud-dot"></i>LIVE FEED</span>
              <span>5 CORRIDORS MONITORED</span>
              <span>4 STATES</span>
              <span className="hud-alert">1 CONFLICT</span>
            </div>

            <div className="map-svg-wrap">
              <svg viewBox="0 0 380 400" width="100%" style={{ maxWidth: 520, display: "block", margin: "0 auto" }}>
                <rect className="map-zone" x="30" y="16" width="220" height="88" rx="14" />
                <text className="map-zone-label" x="42" y="34">Gujarat</text>
                <rect className="map-zone" x="18" y="122" width="290" height="110" rx="14" />
                <text className="map-zone-label" x="30" y="140">Maharashtra</text>
                <rect className="map-zone" x="40" y="250" width="110" height="66" rx="14" />
                <text className="map-zone-label" x="52" y="268">Goa</text>
                <rect className="map-zone" x="168" y="240" width="180" height="146" rx="14" />
                <text className="map-zone-label" x="180" y="258">Karnataka</text>

                {MAP_PATHS.map((p) => (
                  <path key={p.id} id={p.id} className={"map-line " + p.cls} d={p.d} />
                ))}
                {MAP_PATHS.map((p) => (
                  <circle key={p.id + "-train"} className={"map-train " + p.cls} r="3.4">
                    <animateMotion dur={p.dur} repeatCount="indefinite" rotate="auto">
                      <mpath href={"#" + p.id} />
                    </animateMotion>
                  </circle>
                ))}

                {STATIONS.map((s, i) => (
                  <g
                    key={i}
                    className={"map-node " + s.cls}
                    onClick={() => selectStation(s)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle className="halo" cx={s.cx} cy={s.cy} r="5" fill="none" strokeWidth="2" />
                    <circle className="halo2" cx={s.cx} cy={s.cy} r="5" fill="none" strokeWidth="2" />
                    <circle className="core" cx={s.cx} cy={s.cy} r="5" />
                    <text className="map-station-label" x={s.lx} y={s.ly}>{s.name}</text>
                  </g>
                ))}
              </svg>
            </div>

            <div
              className="panel map-detail"
              style={{
                marginTop: 14,
                border: "1px dashed rgba(255,255,255,.18)",
                background: flash ? "rgba(193,86,11,.06)" : "rgba(255,255,255,.03)",
                color: "#B7C4CF",
                transition: "background .2s",
              }}
            >
              {selected ? (
                <>
                  <b>{selected.full}</b> — {selected.dept} · window {selected.win}
                  <span className={"status-chip " + STATUS_CLASS[selected.status.toUpperCase()] || ""}>
                    {selected.status.toUpperCase()}
                  </span>
                </>
              ) : (
                "Tap a station above to see its live block status."
              )}
            </div>
          </div>
        </section>

        <section className="wrap section" style={{ paddingTop: 0 }}>
          <div className="stats">
            {STATS.map((s, i) => <StatCounter key={i} {...s} />)}
          </div>
        </section>

        <section className="wrap section">
          <div className="section-head">
            <div>
              <h2>The problem, today</h2>
              <p>Three departments, three systems, zero shared view — blocks clash after they&apos;re approved.</p>
            </div>
          </div>
          <div className="grid-3">
            <div className="card">
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="#C1560B" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>
              <h3>3 systems, 1 corridor</h3>
              <p>TMS, SMMS, TDMS — same track, no cross-check.</p>
            </div>
            <div className="card">
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="#C1560B" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
              <h3>First-come scheduling</h3>
              <p>Whoever files first gets the slot — not the most urgent job.</p>
            </div>
            <div className="card">
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="#C1560B" strokeWidth="1.6"><path d="M4 19V5m0 14h16M8 15l4-4 3 3 5-6" /></svg>
              <h3>Timetable checked too late</h3>
              <p>Conflicts with COA surface right before execution.</p>
            </div>
          </div>
        </section>

        <section className="wrap section" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <div>
              <h2>What RailRakshak does</h2>
              <p>Raw defect data in → one approved block calendar out.</p>
            </div>
          </div>
          <div className="grid-2">
            <div className="card"><h3>1 · Pull</h3><p>Defects &amp; overdue jobs from TMS, SMMS, TDMS + the COA timetable.</p></div>
            <div className="card"><h3>2 · Score</h3><p>AI ranks each job by criticality, urgency, impact.</p></div>
            <div className="card"><h3>3 · Slot</h3><p>Fits jobs into the lowest-impact corridor windows, batched across departments.</p></div>
            <div className="card"><h3>4 · Publish</h3><p>Weekly + monthly plans, sent back to BDMS for approval.</p></div>
          </div>
          <div style={{ marginTop: 28, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <a href="/integration" className="btn btn-primary">See the data flow</a>
            <a href="/analytics" className="btn btn-ghost">See the priority engine</a>
          </div>
        </section>
      </main>

      <footer className="site">
        <div className="wrap">
          <span>RailRakshak — prototype for SIH 2026 · PS 26027 · Ministry of Railways</span>
          <div className="foot-links">
            <a href="/dashboard">Control Room</a>
            <a href="/schedule">Block Planner</a>
            <a href="/integration">Data Sources</a>
            <a href="/analytics">AI Priority Engine</a>
          </div>
        </div>
      </footer>

      <Sahayak />
    </>
  );
}