const express = require("express");
const cors = require("cors");
const db = require("./data");
const sahayak = require("./sahayak");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// simple request log — helpful while wiring up the frontend
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ---------- Health check ----------
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "railrakshak-backend" });
});

// ---------- Stats (top 4 numbers + availability target slider) ----------
app.get("/api/stats", (_req, res) => {
  res.json(db.getStats());
});

app.put("/api/stats/target", (req, res) => {
  const { target } = req.body;
  if (typeof target !== "number" || target < 50 || target > 100) {
    return res.status(400).json({ error: "target must be a number between 50 and 100" });
  }
  res.json(db.updateTargetAvailability(target));
});

// ---------- Homepage stats (the 4 numbers under the hero/map) ----------
app.get("/api/home/stats", (_req, res) => {
  res.json(db.getHomeStats());
});

// ---------- Corridor network (homepage map + flap board) ----------
app.get("/api/corridors", (_req, res) => {
  res.json(db.getCorridorNetwork());
});

// ---------- SAHAYAK assistant (rule-based, no external AI call) ----------
app.post("/api/sahayak/ask", (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "question (string) is required" });
  }
  res.json(sahayak.ask(question));
});

// ---------- Departments (Engineering / Signal & Telecom / Traction cards) ----------
app.get("/api/departments", (_req, res) => {
  res.json(db.getDepartments());
});

app.get("/api/departments/:id", (req, res) => {
  const dept = db.getDepartment(req.params.id);
  if (!dept) return res.status(404).json({ error: "Department not found" });
  res.json(dept);
});

// ---------- Block ledger (today's block ledger table) ----------
app.get("/api/ledger", (req, res) => {
  const { department, status } = req.query;
  let entries = db.getLedger();

  if (department) {
    entries = entries.filter((e) =>
      e.department.toLowerCase().includes(String(department).toLowerCase())
    );
  }
  if (status) {
    entries = entries.filter(
      (e) => e.status.toLowerCase() === String(status).toLowerCase()
    );
  }

  res.json(entries);
});

app.post("/api/ledger", (req, res) => {
  const { corridor, department, windowStart, windowEnd, reason, criticality } = req.body;
  if (!corridor || !department || !windowStart || !windowEnd || !reason) {
    return res.status(400).json({
      error: "corridor, department, windowStart, windowEnd, and reason are required",
    });
  }
  const entry = db.addLedgerEntry({
    corridor,
    department,
    windowStart,
    windowEnd,
    reason,
    criticality: criticality || "Medium",
  });
  res.status(201).json(entry);
});

app.patch("/api/ledger/:id/status", (req, res) => {
  const { status } = req.body;
  const allowed = ["CLEARED", "IN REVIEW", "CONFLICT"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${allowed.join(", ")}` });
  }
  const updated = db.updateLedgerStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ error: "Ledger entry not found" });
  res.json(updated);
});

// ---------- Conflicts (the "Conflict at Madgaon Yard" panel) ----------
app.get("/api/conflicts", (_req, res) => {
  res.json(db.getConflicts());
});

app.post("/api/conflicts/:id/resolve", (req, res) => {
  const resolved = db.resolveConflict(req.params.id);
  if (!resolved) return res.status(404).json({ error: "Conflict not found" });
  res.json(resolved);
});

// ---------- Fallback ----------
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`RailRakshak backend running on http://localhost:${PORT}`);
});
