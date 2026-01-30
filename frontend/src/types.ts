export enum PipelineStage {
  IDLE = 'IDLE',
  UPLOAD = 'UPLOAD',
  SEPARATION = 'SEPARATION',
  ANALYSIS = 'ANALYSIS',
  BLUEPRINT = 'BLUEPRINT',
  BUILD = 'BUILD',
  RENDER = 'RENDER',
  CRITIQUE = 'CRITIQUE',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SYSTEM';
  message: string;
}

export interface MixTargets {
  lufs: number;
  true_peak: number;
  low_end_mono: boolean;
}

export interface TrackPlan {
  name: string;
  role: string;
  import_stem: string;
  fx_chain: string;
}

export interface Blueprint {
  project: {
    bpm: number;
    sample_rate: number;
  };
  sections: Array<{ bar: number; name: string }>;
  tracks: TrackPlan[];
  mix_targets: MixTargets;
}

export interface Scorecard {
  lufs: { value: number; passed: boolean; target: string };
  true_peak: { value: number; passed: boolean; target: string };
  mono_correlation: { value: number; passed: boolean; target: string };
  clipping: { detected: boolean; passed: boolean };
}

export interface Artifacts {
  runId: string;
  blueprint: Blueprint;
  scorecard: Scorecard;
  stems: string[];
  mixUrl: string;
}
