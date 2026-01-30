PRODUCT REQUIREMENTS DOCUMENT

Project: Reaper Producer Agent (RPA)

Version: MVP v1.0

Mode: Headless Server – Deterministic Improvement Pipeline

    Objective

Given a user-supplied .wav file, the system must automatically:

    Separate the mix into stems

    Analyze musical and mix properties

    Generate a structured production blueprint

    Build a Reaper project from the blueprint

    Apply standardized improvement processing

    Render an improved version

    Return deliverable artifacts

No manual DAW interaction permitted.
No GUI dependency exposed to the user.

    MVP Definition

Input

Single audio file: .wav or .mp3

Duration: ≤ 10 minutes

Sample rate: any (normalized internally)

Output Bundle

run_<id>.zip
├── improved_mix.wav
├── stems/
│ ├── drums.wav
│ ├── bass.wav
│ ├── other.wav
│ └── vocals.wav
├── project/
│ └── session.rpp
├── analysis/
│ ├── stem_features.json
│ ├── mix_report.json
│ └── sections.json
├── plans/
│ └── blueprint.json
├── critique/
│ └── scorecard.json
└── logs/
└── pipeline.log

    Pipeline Stages

Stage 1 — Separation

Tool: Demucs htdemucs

Output: 4 stems

Acceptance:

All four stem files exist

Each stem duration matches input ± 50ms

Stage 2 — Analysis

Extract:

Feature Method

BPM Beat tracking
Loudness (LUFS) EBU R128
Spectral balance FFT band energy
Section boundaries Energy segmentation
Stem embeddings CLAP
Instrument class tags AST

Acceptance:

analysis/stem_features.json valid

analysis/sections.json valid

analysis/mix_report.json valid

Stage 3 — Blueprint Generation

Build a deterministic plan describing how Reaper must construct the project.

Acceptance:

plans/blueprint.json exists

Blueprint passes JSON schema validation

BPM, section map, and track roles present

Stage 4 — Reaper Build

Reaper runs headlessly and executes ReaScript to:

Create tracks

Import stems

Apply routing

Insert role-based FX chains

Add section markers

Save project

Acceptance:

project/session.rpp created

Track count equals blueprint track count

Markers equal blueprint markers

Stage 5 — Render

Reaper renders:

Full improved mix

Post-FX stems (optional but recommended)

Acceptance:

improved_mix.wav exists

Loudness target met (±1 LUFS)

Stage 6 — Critique

System evaluates:

Metric Target

LUFS -9 ±1
True peak ≤ -1 dBTP
Low-end mono correlation ≥ 0.9
CLAP similarity vs input ≥ threshold
No clipping detected Required

Outputs critique/scorecard.json

Acceptance:

Scorecard exists

All mandatory metrics computed

    Non-Negotiable Constraints

Entire pipeline runs unattended

Reaper runs headless (Xvfb or equivalent)

No external network calls after model download

All outputs reproducible from run directory

Blueprint is sole authority for Reaper build

Stock Reaper FX only (v1 portability rule)

    Success Criteria

A user uploads a .wav and receives:

An audibly improved mix

A Reaper .rpp session

Stem set

Analysis and blueprint artifacts

Without touching Reaper manually.

REPOSITORY FILE TREE (MVP LOCKED)

reaper-producer-agent/
├── README.md
├── pyproject.toml
├── requirements.txt
├── config/
│ ├── system.yaml
│ ├── models.yaml
│ ├── reaper.yaml
│ └── fx_chains.yaml
├── runs/
│ └── .gitkeep
├── input/
│ └── .gitkeep
├── src/
│ ├── cli/
│ │ └── rpa.py
│ ├── core/
│ │ ├── config.py
│ │ ├── paths.py
│ │ ├── logging.py
│ │ └── utils.py
│ ├── services/
│ │ ├── separate_demucs.py
│ │ ├── analyze_audio.py
│ │ ├── section_detect.py
│ │ ├── blueprint_generator.py
│ │ ├── reaper_job.py
│ │ ├── render_job.py
│ │ └── critic.py
│ └── reaper_scripts/
│ ├── build_from_blueprint.py
│ ├── apply_fx.py
│ ├── place_markers.py
│ ├── import_stems.py
│ ├── route_buses.py
│ └── render_project.py
├── docs/
│ ├── blueprint_schema.md
│ ├── run_artifacts.md
│ └── headless_reaper.md
└── logs/
└── .gitkeep

RUN ARTIFACT SPECIFICATION

Each run lives in:

runs/<run_id>/

Contents:

runs/<id>/
├── input.wav
├── stems/
├── analysis/
│ ├── stem_features.json
│ ├── mix_report.json
│ └── sections.json
├── plans/
│ └── blueprint.json
├── project/
│ └── session.rpp
├── renders/
│ ├── improved_mix.wav
│ └── stems_postfx/
├── critique/
│ └── scorecard.json
└── logs/
└── pipeline.log

All stages read/write only inside the run directory.
No global state allowed except model caches.

BLUEPRINT JSON SCHEMA (v1)

{
"project": {
"bpm": 150,
"sample_rate": 48000
},
"sections": [
{"bar":1, "name":"Intro"},
{"bar":17, "name":"Build"},
{"bar":33, "name":"Drop"},
{"bar":65, "name":"Break"},
{"bar":81, "name":"Drop2"},
{"bar":113, "name":"Outro"}
],
"tracks": [
{
"name": "DRUMS",
"role": "drums",
"import_stem": "drums.wav",
"fx_chain": "drum_standard"
},
{
"name": "BASS",
"role": "bass",
"import_stem": "bass.wav",
"fx_chain": "bass_standard"
},
{
"name": "MUSIC",
"role": "music",
"import_stem": "other.wav",
"fx_chain": "music_standard"
},
{
"name": "VOCALS",
"role": "vocal",
"import_stem": "vocals.wav",
"fx_chain": "vocal_standard"
},
{
"name": "MASTER",
"role": "master",
"fx_chain": "master_standard"
}
],
"routing": [
{"from":"DRUMS","to":"MASTER"},
{"from":"BASS","to":"MASTER"},
{"from":"MUSIC","to":"MASTER"},
{"from":"VOCALS","to":"MASTER"}
],
"mix_targets": {
"lufs": -9,
"true_peak": -1.0,
"low_end_mono": true
}
}

Schema validation is mandatory before Reaper runs.

SYSTEM CONFIG FILES

config/system.yaml

runs_root: "./runs"
reaper_binary: "/usr/bin/reaper"
use_xvfb: true
max_critic_iterations: 3

config/models.yaml

demucs_model: "htdemucs"
clap_model: "laion/clap-htsat-unfused"
ast_model: "MIT/ast-finetuned-audioset-10-10-0.4593"

config/fx_chains.yaml

drum_standard:

    "ReaEQ (Cockos)"

    "ReaComp (Cockos)"

    "JS: Transient Controller"
    bass_standard:

    "ReaEQ (Cockos)"

    "JS: Saturation"

    "ReaComp (Cockos)"
    music_standard:

    "ReaEQ (Cockos)"

    "JS: Chorus"
    vocal_standard:

    "ReaEQ (Cockos)"

    "ReaComp (Cockos)"

    "JS: De-esser"
    master_standard:

    "ReaEQ (Cockos)"

    "JS: Limiter"

Stock-only rule satisfied.

HEADLESS REAPER EXECUTION CONTRACT

Build stage

xvfb-run -a reaper
-project runs/<id>/project/session.rpp
-script build_from_blueprint.py
-save

Render stage

xvfb-run -a reaper
-project runs/<id>/project/session.rpp
-script render_project.py
-nosplash -quit

(Exact flags tested once per environment and locked.)

MVP ACCEPTANCE TEST (Single Sentence)

    If I upload a WAV, the system must return a ZIP containing an improved_mix.wav, separated stems, and a valid Reaper project file that opens and plays correctly.
