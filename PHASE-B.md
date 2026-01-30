0) Phase B Success Definition (Locked)

A user can:

Upload .wav

Run the pipeline

Watch live stage progress + logs (SSE preferred)

Receive multiple revisions (rev0…revN) and the system selects best_rev

Download:

renders/rev<best>/improved_mix.wav (best)

project/session.rpp

renders/run_bundle.zip (includes all revisions + analysis + critique)

Phase B adds:

Bounded critic loop (1–3 iterations)

Patchlist application via ReaScript

Stronger analysis (sub, drop, sections)

Persistent queue + cancellation

Concurrency = 2 (configurable)

1) System Overview (Phase B Behavior)

Authoritative stage order:

Ingest

Separate

Analyze (Listener + Sub + Drop)

Plan (Blueprint)

Build (Reaper session)

Render rev0

Critique rev0

Iterate: apply patchlist → render rev1 → critique rev1 → …

Finalize: choose best_rev, zip, complete

2) Repo Changes (Phase B)

Starting from Phase A repo.

2.1 Backend additions
backend/
├── config/
│   ├── optimizer.yaml              # iteration bounds + weights
│   ├── target_profiles.yaml
│   ├── patch_rules.yaml            # deterministic mapping metrics→patchlist
│   ├── plugin_maps.yaml            # FX name resolution + fallbacks
│   └── reaper.yaml
├── rpa_backend/
│   ├── api/
│   │   ├── routes_events.py        # SSE events
│   │   ├── routes_control.py       # cancel/retry
│   │   └── routes_admin.py         # optional: list runs
│   ├── core/
│   │   ├── queue.py                # sqlite queue
│   │   ├── locks.py                # per-run lock + display lock
│   │   ├── retention.py            # cleanup policy
│   │   └── schemas/                # json schemas for validation
│   ├── agents/
│   │   ├── dubstep_critic.py        # emits patchlists
│   │   └── iteration_controller.py  # real loop logic
│   └── reaper_scripts/
│       ├── apply_patchlist.py       # Phase B critical
│       └── export_project_state.py  # optional diagnostics

3) Run Directory Contract (Phase B)

Extend Phase A with revisions + manifest + patchlists.

runs/<run_id>/
├── input.wav
├── status.json
├── manifest.json
├── logs/
│   ├── pipeline.log
│   └── events.ndjson            # SSE source
├── stems/...
├── analysis/...
├── plans/
│   ├── blueprint.json
│   └── arrangement_directives.json
├── project/
│   └── session.rpp
├── renders/
│   ├── rev0/improved_mix.wav
│   ├── rev1/improved_mix.wav
│   └── revN/...
└── critique/
    ├── scorecard_rev0.json
    ├── patchlist_rev0.json
    ├── scorecard_rev1.json
    ├── patchlist_rev1.json
    └── ...

3.1 status.json (Phase B)

Add rev + cancellation fields:

{
  "run_id":"...",
  "state":"created|queued|running|failed|cancelled|complete",
  "stage":"ingest|separate|analyze|plan|build|render|critique|iterate|finalize|done",
  "rev": 0,
  "progress": 0.0,
  "error": null,
  "is_cancel_requested": false
}

3.2 manifest.json (Phase B)
{
  "run_id": "...",
  "revisions": [
    { "rev": 0, "mix": "renders/rev0/improved_mix.wav", "score": 72.4 },
    { "rev": 1, "mix": "renders/rev1/improved_mix.wav", "score": 78.1 }
  ],
  "best_rev": 1,
  "artifacts": {
    "best_mix": "renders/rev1/improved_mix.wav",
    "project_rpp": "project/session.rpp",
    "bundle_zip": "renders/run_bundle.zip"
  }
}

4) Phase B Agent Upgrades (6 Agents)
Agent 1 — Dubstep Orchestrator (Phase B)

Enforces stage order

Enforces dubstep safety locks

Owns transitions into/out of iteration

Writes authoritative status updates and stage events

Agent 2 — Sub-Bass Analyzer (Phase B)

Upgrade required metrics:

mono corr 20–120

fundamental estimate + stability

tail length vs BPM fraction

kick/sub overlap ms

phase risk (approx)

Writes analysis/sub_report.json with deterministic issue flags.

Agent 3 — Drop Structure Agent (Phase B)

Upgrade:

better drop detection (energy + novelty curve)

emits:

drop_map.json

arrangement_directives.json (pre-drop silence + micro gaps + call/response)

Agent 4 — Blueprint Planner (Phase B)

Upgrade:

embeds selected profile

includes explicit FX params

uses plugin resolver mapping

must be schema-validatable

Agent 5 — Dubstep Critic (Phase B)

Upgrade:

computes full scorecard

generates deterministic patchlist (using patch_rules.yaml)

emits decision: improve|accept|abort

adds CLAP similarity guardrail (optional in Phase B; recommended)

Agent 6 — Iteration Controller (Phase B)

Upgrade:

validates patchlist bounds

applies patchlist via ReaScript

triggers re-render and critique

stops by rules (max_iterations, min_delta, safety)

selects best_rev and updates manifest

5) Deterministic Patch System (Phase B Core)
5.1 Config files required

optimizer.yaml: bounds and stop rules

patch_rules.yaml: metric → patch instructions

plugin_maps.yaml: FX name normalization + fallback mapping

5.2 Patchlist schema (required)
{
  "rev": 0,
  "changes": [
    { "target":"MASTER", "fx":"JS: Limiter", "param":"Input Gain", "op":"delta", "value":0.5, "reason":"LUFS low" }
  ],
  "reason": "Bring LUFS into target window"
}

5.3 Patch validation rules (fatal if violated)

target track exists

FX resolves (or fallback allowed)

param exists and writable

deltas within bounds

forbidden params never touched (SUB pitch/polarity, master HPF)

6) Reaper Automation (Phase B Critical)
6.1 Headless Reaper requirements (Linux)

xvfb-run -a wrapper

unique DISPLAY per concurrent job

stdout/stderr captured to pipeline.log

6.2 ReaScripts required

build_from_blueprint.py

render_project.py

apply_patchlist.py (new, mandatory)

apply_patchlist.py responsibilities:

locate track by name

locate FX by name (with normalized matching)

set or delta parameters deterministically

save project

write project/patch_apply_report_revN.json

7) Pipeline Stages (Phase B)
Stage: ingest (same as Phase A)

progress 0.05

Stage: separate (same)

progress 0.20

Stage: analyze (upgraded)

generate sub_report.json + drop_map.json + improved sections
progress 0.40

Stage: plan (upgraded)

generate schema-validated blueprint
progress 0.55

Stage: build

build session.rpp from blueprint
progress 0.70

Stage: render rev0

output renders/rev0/improved_mix.wav
progress 0.80

Stage: critique rev0

output scorecard + patchlist + decision
progress 0.85

Stage: iterate (new)

Loop:

if decision=improve and rev < max_iterations:

apply patchlist (revN → revN+1)

render revN+1

critique revN+1

update manifest
Stop when:

decision=accept or abort

max_iterations reached

improvement < min_delta
progress 0.85→0.97

Stage: finalize

select best_rev (max safe score)

zip bundle

mark complete
progress 1.0

8) Backend Execution Model (Phase B)
8.1 Persistent Queue (SQLite recommended)

Requirements:

enqueue(run_id)

dequeue()

mark running/complete/failed/cancelled

cancel(run_id)

8.2 Concurrency

config max_concurrency default 2

enforce per-run lock

enforce per-Reaper-display lock (avoid collisions)

8.3 Cancellation

API sets is_cancel_requested=true

worker checks at:

stage boundaries

between iteration steps

on cancel:

mark state="cancelled"

keep partial artifacts

9) API Contract (Phase B)
POST /runs

(same)

POST /runs/{id}/execute

Add optional parameters:

{
  "genre": "heavy_sub_dubstep",
  "max_iterations": 3,
  "profile": "bass_music_generic"
}

GET /runs/{id}

Return status.json plus current manifest snapshot (optional but recommended).

GET /runs/{id}/logs

(last N lines)

GET /runs/{id}/events (SSE)

Streams NDJSON events:

stage changes

log lines

rev updates

progress updates

POST /runs/{id}/cancel

Sets cancel flag.

POST /runs/{id}/retry

Retries from last safe checkpoint:

if failed in render, retry render

if failed in critique, retry critique
(Keep simple: Phase B can start by retrying from build.)

Artifacts endpoints

best_mix

session.rpp

bundle.zip

optionally: list revisions

10) Frontend Updates (Phase B)

Replace polling with SSE (preferred)

Show revision list + scores

Highlight best_rev

Downloads:

best mix

session.rpp

bundle.zip

(optional) download each rev mix

11) Acceptance Criteria (Phase B)
AC-B1: Bounded iteration

Given a dubstep sample:

rev0 rendered

rev1 rendered after patch

stops at rev <= 3

best_rev chosen by score

AC-B2: Safety

Final best_rev must satisfy:

true peak <= -1.0

clipping count == 0

mono corr 20–120 >= threshold

AC-B3: Cancellation

Cancel mid-run:

transitions to cancelled

partial artifacts preserved

queue slot freed

AC-B4: Determinism

Same input + same config:

identical scorecards

identical patchlists

identical best_rev selection (within numerical tolerance)

AC-B5: UI visibility

SSE shows stage transitions and log lines in near real-time

revision updates visible without refresh

12) Implementation Order (Strict)

Add manifest + rev foldering + schema validation

Implement patch_rules.yaml + patchlist generator in Critic

Implement apply_patchlist.py ReaScript

Implement Iteration Controller loop (bounded)

Add persistent sqlite queue

Add cancellation endpoint + checks

Add SSE events stream

Enable concurrency=2 safely (xvfb display isolation)

Frontend SSE wiring + revision UI

13) Explicit Non-Goals (Phase B)

No generative “rebuild from scratch”

No third-party plugins

No multi-tenant auth

No cloud autoscaling
