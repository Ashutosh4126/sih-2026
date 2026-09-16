from pathlib import Path
import json
import subprocess
from typing import Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from ai_service import predict_task, METRICS

BASE_DIR = Path(__file__).resolve().parent
RUNNER = Path(__file__).resolve().parent / "greedy_runner.js"

app = FastAPI(title="RailRakshak AI Optimization API")

class OptimizeRequest(BaseModel):
    tasks: list[dict[str, Any]]
    blockWindows: list[dict[str, Any]]
    trainTimetable: list[dict[str, Any]] = []

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/metrics")
def metrics():
    return METRICS

@app.post("/api/optimize")
def optimize(request: OptimizeRequest):
    if not request.tasks:
        raise HTTPException(status_code=400, detail="tasks cannot be empty")

    try:
        ai_results = [predict_task(task) for task in request.tasks]
    except Exception as exc:
        raise HTTPException(status_code=500, detail={"stage": "ai", "message": str(exc)})

    # Convert the model's priority into the risk_score expected by greedyalgo.js.
    # This is a deterministic mapping, not a fabricated prediction.
    priority_score = {"Low": 1, "Medium": 2, "High": 3, "Critical": 4}
    enriched_tasks = []
    for original, ai in zip(request.tasks, ai_results):
        task = dict(original)
        task["ai_priority"] = ai["priority"]
        task["ai_confidence"] = ai["confidence"]
        task["risk_score"] = priority_score.get(ai["priority"], 0)
        enriched_tasks.append(task)

    # greedyalgo.js requires descending risk_score order.
    enriched_tasks.sort(key=lambda item: item["risk_score"], reverse=True)

    payload = {
        "tasks": enriched_tasks,
        "blockWindows": request.blockWindows,
        "trainTimetable": request.trainTimetable,
    }

    try:
        completed = subprocess.run(
            ["node", str(RUNNER)],
            input=json.dumps(payload),
            text=True,
            capture_output=True,
            cwd=str(BASE_DIR),
            timeout=60,
        )
        if completed.returncode != 0:
            raise RuntimeError(completed.stderr.strip() or "Node process failed")
        optimization = json.loads(completed.stdout)
    except Exception as exc:
        raise HTTPException(status_code=500, detail={"stage": "optimization", "message": str(exc)})

    return {
        "status": "success",
        "ai_results": ai_results,
        "optimized_plan": optimization.get("finalPlan", []),
        "unscheduled_tasks": optimization.get("unscheduledTasks", []),
    }
