config/target_profiles.yaml (Phase B – Locked v1)

This file defines objective targets the critic optimizes against. Start with three profiles; you can add more later without refactors.

# Target mix profiles used by the planner + critic
# All values are intentionally conservative and bounded

profiles:
  bass_music_generic:
    description: "Electronic bass-forward music (dubstep, trap, bass house)"
    lufs_target: -9.0
    lufs_tolerance: 1.0
    true_peak_ceiling: -1.0
    mono_low_end_hz: 120
    mono_low_end_min_corr: 0.90

    spectral_targets:
      # target deviation in dB relative to reference curve
      bands:
        "20-60":   { max:  2.5, min: -4.0 }
        "60-120":  { max:  3.0, min: -3.0 }
        "120-250": { max:  1.5, min: -2.5 }
        "250-500": { max:  1.0, min: -2.0 }
        "500-2k":  { max:  1.0, min: -2.0 }
        "2k-6k":   { max:  1.5, min: -1.5 }
        "6k-10k":  { max:  1.0, min: -2.0 }
        "10k-20k": { max:  1.5, min: -3.0 }

    clap_similarity_min: 0.75

  vocal_music_generic:
    description: "Vocal-forward music (pop, rap, melodic electronic)"
    lufs_target: -10.0
    lufs_tolerance: 1.0
    true_peak_ceiling: -1.0
    mono_low_end_hz: 100
    mono_low_end_min_corr: 0.92

    spectral_targets:
      bands:
        "20-60":   { max:  2.0, min: -4.0 }
        "60-120":  { max:  2.5, min: -3.0 }
        "120-250": { max:  1.0, min: -2.0 }
        "250-500": { max:  0.5, min: -1.5 }
        "500-2k":  { max:  1.5, min: -1.0 }
        "2k-6k":   { max:  2.0, min: -1.0 }
        "6k-10k":  { max:  1.5, min: -2.0 }
        "10k-20k": { max:  1.0, min: -3.0 }

    clap_similarity_min: 0.78

  instrumental_clean:
    description: "Instrumental / cinematic / minimal"
    lufs_target: -12.0
    lufs_tolerance: 1.5
    true_peak_ceiling: -1.0
    mono_low_end_hz: 80
    mono_low_end_min_corr: 0.95

    spectral_targets:
      bands:
        "20-60":   { max:  1.5, min: -4.5 }
        "60-120":  { max:  2.0, min: -3.5 }
        "120-250": { max:  0.5, min: -2.0 }
        "250-500": { max:  0.5, min: -2.0 }
        "500-2k":  { max:  1.0, min: -1.5 }
        "2k-6k":   { max:  1.0, min: -2.0 }
        "6k-10k":  { max:  0.5, min: -2.5 }
        "10k-20k": { max:  0.5, min: -3.5 }

    clap_similarity_min: 0.80


Planner behavior (Phase B):

If user specifies a profile → use it

Else if AST tags include vocals → vocal_music_generic

Else → bass_music_generic

B) Deterministic Patch Ruleset (Phase B Core)

This is the exact mapping from critic metrics → Reaper FX parameter changes.
It is bounded, repeatable, and safe.

B.1 Safety Rules (always evaluated first)
Condition	Action
True peak > ceiling	Reduce master limiter ceiling
Clipping detected	Reduce master output gain
LUFS overshoot > tolerance	Reduce limiter gain
CLAP similarity < min	Abort iteration (stop loop)
B.2 Loudness Control Rules

Target: profile.lufs_target ± tolerance

Rule: LUFS too quiet
if: lufs_integrated < (target - tolerance)
then:
  - target: MASTER
    fx: "JS: Limiter"
    param: "Input Gain"
    op: delta
    value: +0.5
  limit:
    max_iterations: 3
    max_delta_total: +2.0

Rule: LUFS too loud
if: lufs_integrated > (target + tolerance)
then:
  - target: MASTER
    fx: "JS: Limiter"
    param: "Input Gain"
    op: delta
    value: -0.5

B.3 True Peak Control
if: true_peak_max > true_peak_ceiling
then:
  - target: MASTER
    fx: "JS: Limiter"
    param: "Ceiling"
    op: set
    value: true_peak_ceiling

B.4 Low-End Mono Compatibility
if: low_end_mono_corr < mono_low_end_min_corr
then:
  - target: MUSIC
    fx: "JS: Stereo Width"
    param: "Low Band Width"
    op: set
    value: 0.0config/target_profiles.yaml (Phase B – Locked v1)

This file defines objective targets the critic optimizes against. Start with three profiles; you can add more later without refactors.

# Target mix profiles used by the planner + critic
# All values are intentionally conservative and bounded

profiles:
  bass_music_generic:
    description: "Electronic bass-forward music (dubstep, trap, bass house)"
    lufs_target: -9.0
    lufs_tolerance: 1.0
    true_peak_ceiling: -1.0
    mono_low_end_hz: 120
    mono_low_end_min_corr: 0.90

    spectral_targets:
      # target deviation in dB relative to reference curve
      bands:
        "20-60":   { max:  2.5, min: -4.0 }
        "60-120":  { max:  3.0, min: -3.0 }
        "120-250": { max:  1.5, min: -2.5 }
        "250-500": { max:  1.0, min: -2.0 }
        "500-2k":  { max:  1.0, min: -2.0 }
        "2k-6k":   { max:  1.5, min: -1.5 }
        "6k-10k":  { max:  1.0, min: -2.0 }
        "10k-20k": { max:  1.5, min: -3.0 }

    clap_similarity_min: 0.75

  vocal_music_generic:
    description: "Vocal-forward music (pop, rap, melodic electronic)"
    lufs_target: -10.0
    lufs_tolerance: 1.0
    true_peak_ceiling: -1.0
    mono_low_end_hz: 100
    mono_low_end_min_corr: 0.92

    spectral_targets:
      bands:
        "20-60":   { max:  2.0, min: -4.0 }
        "60-120":  { max:  2.5, min: -3.0 }
        "120-250": { max:  1.0, min: -2.0 }
        "250-500": { max:  0.5, min: -1.5 }
        "500-2k":  { max:  1.5, min: -1.0 }
        "2k-6k":   { max:  2.0, min: -1.0 }
        "6k-10k":  { max:  1.5, min: -2.0 }
        "10k-20k": { max:  1.0, min: -3.0 }

    clap_similarity_min: 0.78

  instrumental_clean:
    description: "Instrumental / cinematic / minimal"
    lufs_target: -12.0
    lufs_tolerance: 1.5
    true_peak_ceiling: -1.0
    mono_low_end_hz: 80
    mono_low_end_min_corr: 0.95

    spectral_targets:
      bands:
        "20-60":   { max:  1.5, min: -4.5 }
        "60-120":  { max:  2.0, min: -3.5 }
        "120-250": { max:  0.5, min: -2.0 }
        "250-500": { max:  0.5, min: -2.0 }
        "500-2k":  { max:  1.0, min: -1.5 }
        "2k-6k":   { max:  1.0, min: -2.0 }
        "6k-10k":  { max:  0.5, min: -2.5 }
        "10k-20k": { max:  0.5, min: -3.5 }

    clap_similarity_min: 0.80

Planner behavior (Phase B):

    If user specifies a profile → use it

    Else if AST tags include vocals → vocal_music_generic

    Else → bass_music_generic

B) Deterministic Patch Ruleset (Phase B Core)

This is the exact mapping from critic metrics → Reaper FX parameter changes.
It is bounded, repeatable, and safe.
B.1 Safety Rules (always evaluated first)
Condition	Action
True peak > ceiling	Reduce master limiter ceiling
Clipping detected	Reduce master output gain
LUFS overshoot > tolerance	Reduce limiter gain
CLAP similarity < min	Abort iteration (stop loop)
B.2 Loudness Control Rules

Target: profile.lufs_target ± tolerance
Rule: LUFS too quiet

if: lufs_integrated < (target - tolerance)
then:
  - target: MASTER
    fx: "JS: Limiter"
    param: "Input Gain"
    op: delta
    value: +0.5
  limit:
    max_iterations: 3
    max_delta_total: +2.0

Rule: LUFS too loud

if: lufs_integrated > (target + tolerance)
then:
  - target: MASTER
    fx: "JS: Limiter"
    param: "Input Gain"
    op: delta
    value: -0.5

B.3 True Peak Control

if: true_peak_max > true_peak_ceiling
then:
  - target: MASTER
    fx: "JS: Limiter"
    param: "Ceiling"
    op: set
    value: true_peak_ceiling

B.4 Low-End Mono Compatibility

if: low_end_mono_corr < mono_low_end_min_corr
then:
  - target: MUSIC
    fx: "JS: Stereo Width"
    param: "Low Band Width"
    op: set
    value: 0.0

(If Stereo Width FX not present, insert it as fallback and log.)
B.5 Spectral Balance Rules (Band-Based)
200–350 Hz Mud

if: band["120-250"] > band.max
then:
  - target: MUSIC
    fx: "ReaEQ (Cockos)"
    param: "Band3 Gain"
    op: delta
    value: -1.0
  limit:
    min_gain: -4.0

Harsh High-Mids (6–10 kHz)

if: band["6k-10k"] > band.max
then:
  - target: MASTER
    fx: "ReaEQ (Cockos)"
    param: "High Shelf Gain"
    op: delta
    value: -0.5

Dull Mix (2–6 kHz too low)

if: band["2k-6k"] < band.min
then:
  - target: MUSIC
    fx: "ReaEQ (Cockos)"
    param: "Band5 Gain"
    op: delta
    value: +0.5

B.6 Stopping Conditions (Iteration Controller)

Stop iteration immediately if any are true:

    Iteration count ≥ max_iterations

    Composite score improvement < min_delta (default 0.5)

    CLAP similarity < profile minimum

    Any safety rule triggered twice in a row

B.7 Composite Score (for best_rev selection)

score =
  + loudness_score (30%)
  + spectral_score (30%)
  + low_end_score (20%)
  + safety_score (20%)

Safety score = 0 if clipping or TP violation occurs.


(If Stereo Width FX not present, insert it as fallback and log.)

B.5 Spectral Balance Rules (Band-Based)
200–350 Hz Mud
if: band["120-250"] > band.max
then:
  - target: MUSIC
    fx: "ReaEQ (Cockos)"
    param: "Band3 Gain"
    op: delta
    value: -1.0
  limit:
    min_gain: -4.0

Harsh High-Mids (6–10 kHz)
if: band["6k-10k"] > band.max
then:
  - target: MASTER
    fx: "ReaEQ (Cockos)"
    param: "High Shelf Gain"
    op: delta
    value: -0.5

Dull Mix (2–6 kHz too low)
if: band["2k-6k"] < band.min
then:
  - target: MUSIC
    fx: "ReaEQ (Cockos)"
    param: "Band5 Gain"
    op: delta
    value: +0.5

B.6 Stopping Conditions (Iteration Controller)

Stop iteration immediately if any are true:

Iteration count ≥ max_iterations

Composite score improvement < min_delta (default 0.5)

CLAP similarity < profile minimum

Any safety rule triggered twice in a row

B.7 Composite Score (for best_rev selection)
score =
  + loudness_score (30%)
  + spectral_score (30%)
  + low_end_score (20%)
  + safety_score (20%)


Safety score = 0 if clipping or TP violation occurs.

---

1) Orchestrator / Run Manager

Job: Own the run state machine and enforce stage boundaries.
Inputs: user WAV, config
Outputs: run status updates, stage transitions, revision manifest
Why it matters: prevents spaghetti logic and makes headless reliable.

Artifacts:

status.json

manifest.json

2) Ingestion & Normalization Agent

Job: sanitize input for the pipeline (sample rate, channels, headroom, trimming, silence handling).
Inputs: uploaded WAV
Outputs: normalized input.wav + ingest report
Why it matters: most failures and bad results start at messy audio.

Artifacts:

analysis/ingest_report.json (SR, peak, duration, silence segments)

3) Separation Agent (Demucs Controller)

Job: run Demucs, validate stems, post-process stems (phase alignment checks, trimming, naming).
Inputs: normalized input.wav
Outputs: stems + separation report
Why it matters: deterministic stems are the foundation of everything.

Artifacts:

stems/*.wav

analysis/separation_report.json

4) Listener / Analyzer Agent

Job: compute the measurable stuff: BPM/sections, loudness, spectral balance, CLAP similarity baselines, vocal presence, etc.
Inputs: input.wav + stems
Outputs: analysis JSON and section map
Why it matters: gives the rest of the system objective handles instead of vibes.

Artifacts:

analysis/stem_features.json

analysis/mix_report.json

analysis/sections.json

analysis/tags.json (AST)

5) Planner / Blueprint Agent

Job: choose a target profile + generate the Reaper blueprint (tracks, routing, FX chains, initial params, render settings).
Inputs: analysis artifacts + config profiles
Outputs: plans/blueprint.json
Why it matters: blueprint is the contract the Reaper agent executes.

Artifacts:

plans/blueprint.json

6) Critic / Scoring Agent

Job: judge each rendered revision and produce patchlists (bounded, deterministic).
Inputs: rendered mix + target profile + baseline embedding
Outputs: critique/scorecard.json + critique/patchlist_revN.json
Why it matters: this is what makes it “autonomous improvement” instead of fixed processing.

7) Iteration Controller Agent

Job: apply patchlists, request new renders, enforce stop conditions, pick best_rev.
Inputs: patchlists + scorecards + stopping rules
Outputs: manifest updates, best selection
Why it matters: prevents infinite loops and guarantees deliverables.

---


