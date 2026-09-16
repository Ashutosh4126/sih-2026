// In-memory "database" for the RailRakshak control room.
// Swap this out for a real database (Postgres/Mongo) later —
// every route in server.js only talks to the functions below,
// so that swap won't touch your route logic.

let stats = {
  networkAvailability: 87.4,
  blocksApprovedThisWeek: 12,
  unresolvedConflicts: 1,
  overdueJobs: 26,
  targetAvailability: 75,
};

// Stats shown on the public homepage (different numbers than the control room's live stats)
let homeStats = {
  simulatedAvailability: 87.4,
  departmentsUnified: 3,
  fewerOverlappingRequests: 41,
  planningHorizons: 2,
};

// Station metadata for the homepage's live corridor map.
// Kept separate from `ledger` because a corridor can span two stations
// (e.g. Mumbai CST + Pune) that both need coordinates on the map.
let corridorStations = [
  { corridor: "Mumbai CST – Pune", state: "Maharashtra", stations: ["Mumbai CST", "Pune"] },
  { corridor: "Vadodara – Surat", state: "Gujarat", stations: ["Vadodara", "Surat"] },
  { corridor: "Madgaon Yard", state: "Goa", stations: ["Madgaon Yard"] },
  { corridor: "Hubballi – Belagavi", state: "Karnataka", stations: ["Hubballi", "Belagavi"] },
  { corridor: "Mysuru – Bengaluru", state: "Karnataka", stations: ["Mysuru", "Bengaluru"] },
];

let departments = [
  {
    id: "eng",
    name: "Engineering (TMS)",
    description: "Track & formation defects",
    availability: 82,
  },
  {
    id: "signal",
    name: "Signal & Telecom (SMMS)",
    description: "Interlocking & comms faults",
    availability: 68,
  },
  {
    id: "traction",
    name: "Traction Distribution (TDMS)",
    description: "OHE & power feed defects",
    availability: 91,
  },
];

let ledger = [
  {
    id: 1,
    corridor: "Mumbai CST – Pune",
    department: "Engineering",
    windowStart: "02:10",
    windowEnd: "04:40",
    reason: "Rail fracture, Km 412",
    criticality: "High",
    status: "CLEARED",
  },
  {
    id: 2,
    corridor: "Vadodara – Surat",
    department: "Signal & Telecom",
    windowStart: "01:30",
    windowEnd: "03:00",
    reason: "Point machine overdue",
    criticality: "Medium",
    status: "IN REVIEW",
  },
  {
    id: 3,
    corridor: "Madgaon Yard",
    department: "Traction (TDMS)",
    windowStart: "04:00",
    windowEnd: "06:20",
    reason: "OHE insulator replacement",
    criticality: "High",
    status: "CONFLICT",
  },
  {
    id: 4,
    corridor: "Madgaon Yard",
    department: "Engineering",
    windowStart: "04:30",
    windowEnd: "06:00",
    reason: "Ballast renewal, Km 780",
    criticality: "Medium",
    status: "CONFLICT",
  },
  {
    id: 5,
    corridor: "Hubballi – Belagavi",
    department: "Signal & Telecom",
    windowStart: "23:45",
    windowEnd: "02:00",
    reason: "Cable fault, block hut 9",
    criticality: "Low",
    status: "CLEARED",
  },
  {
    id: 6,
    corridor: "Mysuru – Bengaluru",
    department: "Traction (TDMS)",
    windowStart: "03:00",
    windowEnd: "05:15",
    reason: "Feeder overdue inspection",
    criticality: "Medium",
    status: "CLEARED",
  },
];

let conflicts = [
  {
    id: 1,
    location: "Madgaon Yard",
    ledgerIds: [3, 4],
    description:
      "Engineering & Traction overlap on the same line.",
    suggestedFix:
      "Shift the Traction job 25 min earlier — both run in one 04:00–06:20 block.",
    resolved: false,
  },
];

let nextLedgerId = ledger.length + 1;

module.exports = {
  // stats
  getStats: () => ({ ...stats, unresolvedConflicts: conflicts.filter(c => !c.resolved).length }),
  updateTargetAvailability: (value) => {
    stats.targetAvailability = value;
    return stats;
  },

  // departments
  getDepartments: () => departments,
  getDepartment: (id) => departments.find((d) => d.id === id),

  // ledger
  getLedger: () => ledger,
  getLedgerEntry: (id) => ledger.find((e) => e.id === Number(id)),
  addLedgerEntry: (entry) => {
    const newEntry = { id: nextLedgerId++, status: "IN REVIEW", ...entry };
    ledger.push(newEntry);
    return newEntry;
  },
  updateLedgerStatus: (id, status) => {
    const entry = ledger.find((e) => e.id === Number(id));
    if (!entry) return null;
    entry.status = status;
    return entry;
  },

  // homepage stats
  getHomeStats: () => homeStats,

  // corridor network — merges static station metadata with live ledger status,
  // so the homepage map always reflects the same source of truth as the ledger
  getCorridorNetwork: () =>
    corridorStations.map((station) => {
      const entries = ledger.filter((e) => e.corridor === station.corridor);
      const worstStatus = entries.some((e) => e.status === "CONFLICT")
        ? "CONFLICT"
        : entries.some((e) => e.status === "IN REVIEW")
        ? "IN REVIEW"
        : "CLEARED";
      return {
        ...station,
        status: worstStatus,
        departments: [...new Set(entries.map((e) => e.department))],
        windows: entries.map((e) => ({
          department: e.department,
          windowStart: e.windowStart,
          windowEnd: e.windowEnd,
          status: e.status,
        })),
      };
    }),

  // conflicts
  getConflicts: () => conflicts,
  resolveConflict: (id) => {
    const conflict = conflicts.find((c) => c.id === Number(id));
    if (!conflict) return null;
    conflict.resolved = true;
    // reflect the resolution in the ledger too
    conflict.ledgerIds.forEach((ledgerId) => {
      const entry = ledger.find((e) => e.id === ledgerId);
      if (entry) entry.status = "CLEARED";
    });
    return conflict;
  },
};
