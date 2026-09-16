/**
 * GREEDY CONSTRAINT-BASED SCHEDULING ENGINE
 * ------------------------------------------
 * Combines the "Constraint Engine" (feasibility check) and
 * "Optimization Engine" (slot selection) into one greedy pass,
 * as discussed: for each ranked task, assign the earliest
 * available block window that doesn't conflict with the train
 * timetable or an already-booked block.
 *
 * Departments (dept_id):
 *   1 = Civil Engineering   (covers Track + Bridges as asset_type)
 *   2 = Signal & Telecommunication
 *   3 = Mechanical          (covers Rolling Stock)
 */

// ---------- INPUT DATA SHAPES (match your MySQL schema) ----------

// Example: rankedTasks = output of your AI risk-scoring model,
// already sorted by risk_score descending (highest priority first)
const rankedTasks = [
  {
    task_id: 1001,
    dept_id: 1,
    dept_name: "Civil Engineering",
    asset_type_id: 3,          // e.g. Steel_Bridge
    asset_id: "AST-10021",
    zone_code: "NR",
    section: "SEC-A1",         // which track section this task needs
    days_overdue: 75,
    traffic_gmt: 22.5,
    capacity_util_pct: 118.3,
    past_failure_count: 2,
    risk_score: 92,
    estimated_duration_min: 180   // how long the maintenance work takes
  },
  {
    task_id: 1002,
    dept_id: 3,
    dept_name: "Mechanical",
    asset_type_id: 7,          // e.g. Diesel_Loco
    asset_id: "AST-10022",
    zone_code: "WR",
    section: "SEC-B2",
    days_overdue: 40,
    traffic_gmt: 15.0,
    capacity_util_pct: 90.0,
    past_failure_count: 1,
    risk_score: 78,
    estimated_duration_min: 240
  },
  {
    task_id: 1003,
    dept_id: 2,
    dept_name: "Signal & Telecommunication",
    asset_type_id: 5,          // e.g. Track_Relay
    asset_id: "AST-10023",
    zone_code: "NR",
    section: "SEC-A1",         // SAME section as task 1001 -> may conflict
    days_overdue: 5,
    traffic_gmt: 22.5,
    capacity_util_pct: 118.3,
    past_failure_count: 0,
    risk_score: 60,
    estimated_duration_min: 60
  }
];

// Available maintenance block windows (from Operating dept / Traffic dept)
const blockWindows = [
  { block_id: "B01", section: "SEC-A1", start: "2026-09-20T00:00", end: "2026-09-20T04:00" },
  { block_id: "B02", section: "SEC-A1", start: "2026-09-21T00:00", end: "2026-09-21T04:00" },
  { block_id: "B03", section: "SEC-B2", start: "2026-09-20T01:00", end: "2026-09-20T05:00" },
  { block_id: "B04", section: "SEC-A1", start: "2026-09-20T04:30", end: "2026-09-20T07:00" }
];

// Train timetable — used to double check no train runs through
// the section during the chosen block window (hard constraint)
const trainTimetable = [
  { train_id: "12951", section: "SEC-A1", start: "2026-09-20T05:00", end: "2026-09-20T05:30" },
  { train_id: "16031", section: "SEC-B2", start: "2026-09-20T02:00", end: "2026-09-20T02:15" }
];

// ---------- HELPER FUNCTIONS ----------

function toMinutes(dateStr) {
  return new Date(dateStr).getTime();
}

function windowDurationMinutes(block) {
  return (toMinutes(block.end) - toMinutes(block.start)) / 60000;
}

// Check 1: does this block have enough free time left for the task?
function hasEnoughDuration(block, task, alreadyUsedMinutes) {
  const totalAvailable = windowDurationMinutes(block);
  return (totalAvailable - alreadyUsedMinutes) >= task.estimated_duration_min;
}

// Check 2: does any train run through this section during this block window?
function conflictsWithTrainTimetable(block) {
  return trainTimetable.some(train =>
    train.section === block.section &&
    toMinutes(train.start) < toMinutes(block.end) &&
    toMinutes(train.end) > toMinutes(block.start)
  );
}

// Check 3: is the block in the same section the task actually needs?
function matchesSection(block, task) {
  return block.section === task.section;
}

// ---------- GREEDY SCHEDULING ALGORITHM ----------

 function generateSchedule(tasks, blocks, timetable = trainTimetable) {
  const finalPlan = [];
  const unscheduledTasks = [];

  // Track how many minutes of each block have already been used
  // (allows multiple compatible tasks to share one block window)
  const blockUsage = {};
  blocks.forEach(b => { blockUsage[b.block_id] = 0; });

  // Tasks must already be sorted by risk_score DESC before this point
  // (that ranking comes from the AI model, not from this function)
  for (const task of tasks) {

    let assigned = false;

    for (const block of blocks) {

      const sectionOk   = matchesSection(block, task);
      const durationOk  = hasEnoughDuration(block, task, blockUsage[block.block_id]);
      const noTrainConf = !conflictsWithTrainTimetable(block, timetable);

      // ALL hard constraints must pass -> this is the "Constraint Engine" step
      if (sectionOk && durationOk && noTrainConf) {

        // First valid block found (blocks are in earliest-first order)
        // -> this is the "Optimization Engine" step (greedy: earliest wins)
        finalPlan.push({
          task_id: task.task_id,
          dept_name: task.dept_name,
          asset_id: task.asset_id,
          risk_score: task.risk_score,
          block_id: block.block_id,
          section: block.section,
          scheduled_start: block.start,
          scheduled_duration_min: task.estimated_duration_min,
          reason: `Highest available priority (${task.risk_score}) matched to earliest ` +
                  `conflict-free block ${block.block_id} in section ${block.section}`
        });

        blockUsage[block.block_id] += task.estimated_duration_min;
        assigned = true;
        break; // move to next task, this one is done
      }
    }

    if (!assigned) {
      unscheduledTasks.push({
        task_id: task.task_id,
        reason: "No available block window satisfied section, duration, " +
                "and timetable constraints simultaneously"
      });
    }
  }

  return { finalPlan, unscheduledTasks };
}

// ---------- RUN ----------

//const result = generateSchedule(rankedTasks, blockWindows);

//console.log("=== FINAL MAINTENANCE PLAN ===");
//console.table(result.finalPlan);

//console.log("=== UNSCHEDULED TASKS (flag to planner) ===");
//console.table(result.unscheduledTasks);

module.exports = { generateSchedule };