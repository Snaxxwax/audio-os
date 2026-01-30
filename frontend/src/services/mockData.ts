import { Blueprint, Scorecard, Artifacts } from '../types';

export const mockBlueprint: Blueprint = {
  project: {
    bpm: 128,
    sample_rate: 48000
  },
  sections: [
    { bar: 1, name: "Intro" },
    { bar: 17, name: "Build" },
    { bar: 33, name: "Drop" },
    { bar: 65, name: "Break" },
    { bar: 81, name: "Drop2" },
    { bar: 113, name: "Outro" }
  ],
  tracks: [
    {
      name: "DRUMS",
      role: "drums",
      import_stem: "drums.wav",
      fx_chain: "drum_standard"
    },
    {
      name: "BASS",
      role: "bass",
      import_stem: "bass.wav",
      fx_chain: "bass_standard"
    },
    {
      name: "MUSIC",
      role: "music",
      import_stem: "other.wav",
      fx_chain: "music_standard"
    },
    {
      name: "VOCALS",
      role: "vocal",
      import_stem: "vocals.wav",
      fx_chain: "vocal_standard"
    },
    {
      name: "MASTER",
      role: "master",
      import_stem: "",
      fx_chain: "master_standard"
    }
  ],
  mix_targets: {
    lufs: -9,
    true_peak: -1.0,
    low_end_mono: true
  }
};

export const mockScorecard: Scorecard = {
  lufs: { value: -9.2, passed: true, target: "-9 ±1" },
  true_peak: { value: -1.1, passed: true, target: "≤ -1.0" },
  mono_correlation: { value: 0.95, passed: true, target: "≥ 0.9" },
  clipping: { detected: false, passed: true }
};

export const createArtifacts = (id: string): Artifacts => ({
  runId: id,
  blueprint: mockBlueprint,
  scorecard: mockScorecard,
  stems: ['drums.wav', 'bass.wav', 'other.wav', 'vocals.wav'],
  mixUrl: 'improved_mix.wav'
});
