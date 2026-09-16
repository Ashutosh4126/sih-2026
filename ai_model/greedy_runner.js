const fs = require("fs");
const { generateSchedule } = require("./greedyalgo");

let input = "";
process.stdin.on("data", chunk => input += chunk);
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const result = generateSchedule(
      payload.tasks,
      payload.blockWindows,
      payload.trainTimetable
    );
    process.stdout.write(JSON.stringify({ status: "success", ...result }));
  } catch (error) {
    process.stderr.write(error.stack || String(error));
    process.exit(1);
  }
});
