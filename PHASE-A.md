# Phase A (Updated) Build Plan — Heavy Sub-Bass Dubstep RPA (MVP)

## 0) Phase A Success Definition (Locked)

A user can:

1. Upload a `.wav`
2. Click **Run**
3. See stage progress + logs (polling is fine)
4. Download:

* `renders/rev0/improved_mix.wav`
* `project/session.rpp`
* `renders/run_bundle.zip`

**Important:** Phase A produces **rev0 only** (no iteration loop yet).
The system still runs the **6 agents**, but Agents 5–6 operate in **single-pass** mode.

---

## 1) System Overview (Phase A Behavior)

Pipeline stages (authoritative order):

1. **Ingest**
2. **Separate (Demucs)**
3. **Analyze (Listener + Sub + Drop)**
4. **Plan (Blueprint Planner)**
5. **Build (Reaper project)**
6. **Render (rev0)**
7. **Critique (score rev0 only)**
8. **Finalize (manifest + zip)**

No patchlists applied in Phase A.
No retries/iteration beyond rev0.

---

## 2) Repo Structure (Phase A)

Mono-repo layout:

```
rpa/
├── backend/
└── frontend/
```

### 2.1 Backend Structure

```
backend/
├── pyproject.toml (or requirements.txt)
├── README.md
├── config/
│   ├── system.yaml
│   ├── target_profiles.yaml
│   ├── fx_chains.yaml
│   └── reaper.yaml
├── rpa_backend/
│   ├── main.py
│   ├── api/
│   │   ├── routes_runs.py
│   │   ├── routes_logs.py
│   │   └── routes_artifacts.py
│   ├── core/
│   │   ├── config.py
│   │   ├── paths.py
│   │   ├── models.py
│   │   ├── run_state.py
│   │   └── log_writer.py
│   ├── agents/
│   │   ├── orchestrator.py            # Agent 1
│   │   ├── sub_bass_analyzer.py       # Agent 2
│   │   ├── drop_structure.py          # Agent 3
│   │   ├── blueprint_planner.py       # Agent 4
│   │   ├── dubstep_critic.py          # Agent 5
│   │   └── iteration_controller.py    # Agent 6 (Phase A: no-op accept)
│   ├── pipeline/
│   │   ├── executor.py                # runs stages in order
│   │   ├── stage_ingest.py
│   │   ├── stage_separate.py
│   │   ├── stage_analyze.py
│   │   ├── stage_plan.py
│   │   ├── stage_build.py
│   │   ├── stage_render.py
│   │   ├── stage_critique.py
│   │   └── stage_finalize.py
│   └── reaper_scripts/
│       ├── build_from_blueprint.py
│       └── render_project.py
└── runs/ (gitignored)
```

### 2.2 Frontend

Use the existing console (Vite/React). Wire it to backend API.

---

## 3) Run Directory Contract (Phase A)

Each run lives in:

```
backend/runs/<run_id>/
```

Artifacts:

```
runs/<run_id>/
├── input.wav
├── status.json
├── manifest.json
├── logs/pipeline.log
├── stems/
│   ├── drums.wav
│   ├── bass.wav
│   ├── other.wav
│   └── vocals.wav
├── analysis/
│   ├── mix_report.json
│   ├── stem_features.json
│   ├── sections.json
│   ├── sub_report.json
│   └── drop_map.json
├── plans/
│   ├── arrangement_directives.json
│   └── blueprint.json
├── project/
│   └── session.rpp
├── renders/
│   └── rev0/
│       └── improved_mix.wav
└── critique/
    └── scorecard_rev0.json
```

### 3.1 status.json (Phase A)

```json
{
  "run_id": "20260130_ab12cd34",
  "state": "created|queued|running|failed|complete",
  "stage": "ingest|separate|analyze|plan|build|render|critique|finalize|done",
  "progress": 0.0,
  "error": null
}
```

### 3.2 manifest.json (Phase A)

```json
{
  "run_id": "20260130_ab12cd34",
  "revisions": [{ "rev": 0, "mix": "renders/rev0/improved_mix.wav", "score": null }],
  "best_rev": 0,
  "artifacts": {
    "best_mix": "renders/rev0/improved_mix.wav",
    "project_rpp": "project/session.rpp",
    "bundle_zip": "renders/run_bundle.zip"
  }
}
```

---

## 4) Config Requirements (Phase A)

### 4.1 system.yaml

```yaml
runs_root: "./runs"
reaper_binary: "/usr/bin/reaper"
use_xvfb: true
genre_default: "heavy_sub_dubstep"
profile_default: "bass_music_generic"
```

### 4.2 target_profiles.yaml

Use the version already defined (bass_music_generic etc.). Phase A uses only `bass_music_generic` unless user overrides.

### 4.3 fx_chains.yaml (stock-only)

Define at least: SUB, MASTER, DRUMS, MUSIC.

---

## 5) Phase A Agent Behavior (How the 6 agents operate)

### Agent 1 — Orchestrator (Phase A)

* Enforces stage order
* Selects profile = `bass_music_generic`
* Writes status/progress updates
* No iteration permission (rev0 only)

**Deliverable:** `status.json` updates, `manifest.json` skeleton

### Agent 2 — Sub-Bass Analyzer (Phase A)

* Computes minimal required low-end metrics (20–120 Hz):

  * mono correlation
  * fundamental estimate
  * tail length estimate
  * sub vs master RMS delta (approx)
* Writes `analysis/sub_report.json`

### Agent 3 — Drop Structure (Phase A)

* Detect drops via energy increase + sub onset (simple)
* Emits:

  * `analysis/drop_map.json`
  * `plans/arrangement_directives.json` (pre-drop silence + micro-gaps defaults)

### Agent 4 — Blueprint Planner (Phase A)

* Writes `plans/blueprint.json` including:

  * track roles (KICK/SUB/DRUMS_TOP/BASS_MID/FX/MASTER) OR simplified track set if you prefer
  * routing
  * stock FX chains + baseline params
  * markers from sections/drop map
  * render intent

### Agent 5 — Dubstep Critic (Phase A)

* Scores rev0 only:

  * LUFS integrated
  * true peak
  * mono corr (from analysis or recomputed)
  * basic spectral deviations (optional)
* Writes `critique/scorecard_rev0.json`
* **No patchlist required in Phase A** (can omit or write empty)

### Agent 6 — Iteration Controller (Phase A)

* **No-op:** sets `best_rev = 0`, finalizes manifest.

---

## 6) Backend API Contract (Phase A)

### POST /runs

* multipart `file`
* returns:

```json
{ "run_id": "...", "state": "created", "stage": "ingest" }
```

### POST /runs/{run_id}/execute

* body optional:

```json
{ "genre": "heavy_sub_dubstep" }
```

* returns:

```json
{ "state": "queued" }
```

### GET /runs/{run_id}

* returns `status.json` + (optionally) artifact readiness booleans.

### GET /runs/{run_id}/logs

* returns last N lines from `logs/pipeline.log`

### GET /runs/{run_id}/artifacts/best_mix.wav

* serves `renders/rev0/improved_mix.wav`

### GET /runs/{run_id}/artifacts/session.rpp

* serves `project/session.rpp`

### GET /runs/{run_id}/artifacts/bundle.zip

* serves `renders/run_bundle.zip`

---

## 7) Execution Model (Phase A)

### Worker

* Single-process, single-job execution.
* FIFO in-memory queue OK.

### Failure handling

On failure:

* `status.json.state = "failed"`
* set `error`
* append full traceback to `pipeline.log`

---

## 8) Stage Implementations (Phase A)

### Stage: ingest

* Convert input to WAV 48k stereo
* Save `input.wav`
* Initialize `status.json`, `manifest.json`
* progress: 0.05

### Stage: separate

* Run Demucs → stems
* Normalize file names
* Validate durations
* progress: 0.25

### Stage: analyze

* Run Listener analyzer → `mix_report`, `sections`, `stem_features`
* Run Sub analyzer → `sub_report`
* Run Drop structure → `drop_map` + `arrangement_directives`
* progress: 0.45

### Stage: plan

* Generate `blueprint.json`
* Validate schema (basic)
* progress: 0.60

### Stage: build

* Headless Reaper build project from blueprint
* Output `project/session.rpp`
* progress: 0.75

### Stage: render

* Headless Reaper render rev0
* Output `renders/rev0/improved_mix.wav`
* progress: 0.90

### Stage: critique

* Score rev0 → `scorecard_rev0.json`
* progress: 0.95

### Stage: finalize

* Write `manifest.json` with best_rev=0 and artifact paths
* Zip run directory to `renders/run_bundle.zip`
* status done
* progress: 1.0

---

## 9) Frontend Wiring (Phase A)

Frontend must:

* Upload → `/runs`
* Execute → `/runs/{id}/execute`
* Poll `/runs/{id}` every 1–2s
* Poll `/runs/{id}/logs` every 1–2s
* When `complete`, show download links for:

  * best mix
  * session.rpp
  * bundle.zip

---

## 10) Acceptance Tests (Phase A)

### Automated integration test (required)

Given `fixtures/dubstep_sample.wav`:

1. Create run
2. Execute run
3. Poll until complete (timeout e.g. 20m)
4. Assert existence:

* `renders/rev0/improved_mix.wav`
* `project/session.rpp`
* `renders/run_bundle.zip`
* `analysis/sub_report.json`
* `analysis/drop_map.json`
* `plans/blueprint.json`
* `critique/scorecard_rev0.json`

### Manual test (required)

* Open `project/session.rpp` in desktop Reaper
* Press play: tracks audible, markers present
* Rendered mix is non-silent

---

## 11) Explicit Non-Goals (Phase A)

* No iteration / patch application (Phase B)
* No SSE/WS (polling only)
* No concurrency > 1
* No cancellation/retry endpoints
* No third-party plugins
* No generative “rebuild from scratch”

---

## 12) Implementation Order (Strict)

1. Run dir + status/manifest + logging
2. Upload/ingest normalize
3. Demucs separation
4. Listener analyzer + Sub analyzer + Drop structure
5. Blueprint planner
6. Reaper build script
7. Reaper render script
8. Critic scoring (rev0)
9. Finalize + zip
10. Frontend wiring
