"""
FinPulse Period-End Close Service:
Orchestrates and monitors standard SAP RTR Month-End Close milestones.
Enables task toggling, progress tracking, and close readiness scoring.
"""

from typing import Dict, List, Any
from app.data.data_store import store

def get_close_status() -> Dict[str, Any]:
    tasks = store.close_tasks
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t["status"] == "COMPLETED")
    in_progress_tasks = sum(1 for t in tasks if t["status"] == "IN_PROGRESS")
    pending_tasks = sum(1 for t in tasks if t["status"] == "PENDING")
    
    overall_progress = round(sum(t["progress"] for t in tasks) / total_tasks, 1) if total_tasks > 0 else 0
    flagged_tasks = [t for t in tasks if t.get("variance_flag")]
    
    return {
        "period": "Period 09 - Fiscal Year 2026",
        "overall_progress_pct": overall_progress,
        "total_tasks": total_tasks,
        "completed": completed_tasks,
        "in_progress": in_progress_tasks,
        "pending": pending_tasks,
        "flagged_issues_count": len(flagged_tasks),
        "readiness_verdict": "BLOCKED" if len(flagged_tasks) > 0 else "READY_FOR_FSV",
        "tasks": tasks
    }

def update_task_status(task_id: str, new_status: str, progress: int, notes: str = None) -> Dict[str, Any]:
    valid_statuses = {"COMPLETED", "IN_PROGRESS", "PENDING", "BLOCKED"}
    if new_status not in valid_statuses:
        return {"error": f"Invalid status '{new_status}'. Must be one of: {', '.join(sorted(valid_statuses))}"}
    
    try:
        progress_int = int(progress)
    except (ValueError, TypeError):
        return {"error": "Progress must be a valid integer between 0 and 100"}
        
    if not (0 <= progress_int <= 100):
        return {"error": "Progress must be between 0 and 100"}

    for t in store.close_tasks:
        if t["id"] == task_id:
            t["status"] = new_status
            t["progress"] = progress_int
            if new_status == "COMPLETED":
                t["variance_flag"] = False
            if notes is not None:
                # Sanitize and bound notes length to prevent memory exhaustion
                t["notes"] = str(notes)[:500].strip()
            return t
    return {"error": f"Task ID '{task_id}' not found"}
