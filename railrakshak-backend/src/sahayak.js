// SAHAYAK — simple, rule-based question answering.
// No AI model involved: each rule looks for keywords in the question
// and builds its answer straight from the current ledger/conflicts data.
// This keeps answers 100% consistent with what's on screen, and makes
// it trivial to swap in a real LLM later (see server.js comment).

const db = require("./data");

function activeCorridors() {
  return db
    .getLedger()
    .filter((e) => e.status !== "CLEARED")
    .map((e) => `${e.corridor} (${e.department}, ${e.windowStart}–${e.windowEnd})`);
}

function conflictSummary() {
  const conflicts = db.getConflicts().filter((c) => !c.resolved);
  if (conflicts.length === 0) return "There are no unresolved conflicts right now.";
  return conflicts
    .map((c) => `${c.location}: ${c.description} Suggested fix — ${c.suggestedFix}`)
    .join(" ");
}

function busiestDepartment() {
  const counts = {};
  db.getLedger().forEach((e) => {
    counts[e.department] = (counts[e.department] || 0) + 1;
  });
  const [dept, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
  if (!dept) return "There are no jobs logged yet.";
  return `${dept} has the most jobs in the ledger right now, with ${count}.`;
}

function topPriorityJob() {
  const conflictJob = db
    .getLedger()
    .find((e) => e.status === "CONFLICT" && e.criticality === "High");
  if (conflictJob) {
    return `Top priority is ${conflictJob.reason} on ${conflictJob.corridor} — it's High criticality and currently in conflict.`;
  }
  const highJob = db.getLedger().find((e) => e.criticality === "High");
  if (highJob) {
    return `Top priority is ${highJob.reason} on ${highJob.corridor} (High criticality, ${highJob.status}).`;
  }
  return "No High-criticality jobs are queued right now.";
}

function blocksToday() {
  const entries = db.getLedger();
  const cleared = entries.filter((e) => e.status === "CLEARED").length;
  const review = entries.filter((e) => e.status === "IN REVIEW").length;
  const conflict = entries.filter((e) => e.status === "CONFLICT").length;
  return `${entries.length} blocks are on today's ledger: ${cleared} cleared, ${review} in review, ${conflict} in conflict.`;
}

// Ordered list of {test, answer} rules — first match wins.
const rules = [
  {
    test: (q) => /where.*(maintenance|happening)/.test(q),
    answer: () => {
      const active = activeCorridors();
      if (active.length === 0) return "No maintenance windows are currently active outside cleared blocks.";
      return `Active maintenance right now: ${active.join("; ")}.`;
    },
  },
  {
    test: (q) => /conflict/.test(q),
    answer: conflictSummary,
  },
  {
    test: (q) => /(busiest|most pending|most jobs)/.test(q),
    answer: busiestDepartment,
  },
  {
    test: (q) => /(top priority|highest priority|priority job)/.test(q),
    answer: topPriorityJob,
  },
  {
    test: (q) => /(how many|blocks).*(today|scheduled)/.test(q),
    answer: blocksToday,
  },
];

function ask(question) {
  const q = (question || "").toLowerCase().trim();
  if (!q) {
    return {
      question,
      answer: "Ask me about maintenance locations, conflicts, department workload, or today's blocks.",
      matched: false,
    };
  }
  const rule = rules.find((r) => r.test(q));
  if (rule) {
    return { question, answer: rule.answer(), matched: true };
  }
  return {
    question,
    answer:
      "I can currently answer questions about active maintenance, conflicts, the busiest department, top priority jobs, and today's block count. Try one of the quick questions below.",
    matched: false,
  };
}

module.exports = { ask };
