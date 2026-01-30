from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from rpa_backend.api import routes_runs

app = FastAPI(title="Reaper Producer Agent API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes_runs.router, prefix="/runs", tags=["runs"])

@app.get("/")
async def root():
    return {"status": "online", "agent": "RPA-1"}
