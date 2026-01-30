from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import uuid

router = APIRouter()

class RunResponse(BaseModel):
    run_id: str
    state: str
    stage: str

@router.post("/", response_model=RunResponse)
async def create_run(file: UploadFile = File(...)):
    # Phase A: Accept upload, store file, return run_id
    run_id = str(uuid.uuid4())
    return {
        "run_id": run_id,
        "state": "created",
        "stage": "ingest"
    }

@router.post("/{run_id}/execute")
async def execute_run(run_id: str):
    # Phase A: Enqueue run for worker
    return {"state": "queued"}

@router.get("/{run_id}")
async def get_run_status(run_id: str):
    # Phase A: Return contents of status.json
    return {"run_id": run_id, "state": "complete", "stage": "done"}
