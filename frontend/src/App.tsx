import React, { useState, useCallback, useRef } from 'react';
import { Upload, Cpu } from 'lucide-react';
import { PipelineStage, LogEntry, Artifacts } from './types';
import { PipelineVisualizer } from './components/PipelineVisualizer';
import { TerminalLog } from './components/TerminalLog';
import { ResultsView } from './components/ResultsView';
import { ErrorBanner } from './components/ErrorBanner';
import { createArtifacts } from './services/mockData';

const STAGE_DELAYS = {
  [PipelineStage.SEPARATION]: 3000,
  [PipelineStage.ANALYSIS]: 2500,
  [PipelineStage.BLUEPRINT]: 1500,
  [PipelineStage.BUILD]: 4000,
  [PipelineStage.RENDER]: 3500,
  [PipelineStage.CRITIQUE]: 2000,
};

function App() {
  const [stage, setStage] = useState<PipelineStage>(PipelineStage.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [artifacts, setArtifacts] = useState<Artifacts | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (level: LogEntry['level'], message: string) => {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    setLogs(prev => [...prev, { timestamp, level, message }]);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
      setError(null); // Reset error on new file selection
      addLog('SYSTEM', `File staged: ${event.target.files[0].name}`);
    }
  };

  const resetPipeline = useCallback(() => {
    setStage(PipelineStage.IDLE);
    setFile(null);
    setLogs([]);
    setArtifacts(null);
    setError(null);
  }, []);

  const startPipeline = useCallback(async () => {
    if (!file) return;

    // Reset state for new run
    setError(null);
    setLogs([]);
    const runId = `run_${Math.floor(Math.random() * 99999)}`;
    
    try {
      setStage(PipelineStage.UPLOAD);
      addLog('SYSTEM', `Initializing RPA Pipeline for Job ID: ${runId}`);
      
      // Upload Simulation
      addLog('INFO', 'Uploading source audio...');
      await new Promise(r => setTimeout(r, 1000));
      
      // Simulation of error triggers based on filename for testing
      if (file.name.toLowerCase().includes('fail_upload')) throw new Error("Upload Interrupted: Socket connection timeout");

      // Separation
      setStage(PipelineStage.SEPARATION);
      addLog('SYSTEM', 'Stage 1: Separation started (Model: htdemucs)');
      addLog('INFO', 'Inference running on GPU 0...');
      await new Promise(r => setTimeout(r, STAGE_DELAYS[PipelineStage.SEPARATION]));
      
      if (file.name.toLowerCase().includes('fail_separation')) throw new Error("CUDA Out of Memory: Failed to allocate tensor buffer");
      
      addLog('INFO', 'Stems generated: drums, bass, other, vocals');

      // Analysis
      setStage(PipelineStage.ANALYSIS);
      addLog('SYSTEM', 'Stage 2: Analysis started');
      addLog('INFO', 'Calculating LUFS, BPM, and Spectral Balance...');
      await new Promise(r => setTimeout(r, STAGE_DELAYS[PipelineStage.ANALYSIS]));
      
      if (file.name.toLowerCase().includes('fail_analysis')) throw new Error("Analysis Failed: Could not converge on BPM detection");

      addLog('INFO', 'Detected BPM: 128 | Key: Cm');

      // Blueprint
      setStage(PipelineStage.BLUEPRINT);
      addLog('SYSTEM', 'Stage 3: Blueprint Generation');
      await new Promise(r => setTimeout(r, STAGE_DELAYS[PipelineStage.BLUEPRINT]));
      addLog('INFO', 'Blueprint JSON generated and validated against schema v1.');

      // Build
      setStage(PipelineStage.BUILD);
      addLog('SYSTEM', 'Stage 4: Headless Reaper Build');
      addLog('INFO', 'xvfb-run reaper -project session.rpp -script build_from_blueprint.py');
      await new Promise(r => setTimeout(r, STAGE_DELAYS[PipelineStage.BUILD]));
      
      if (file.name.toLowerCase().includes('fail_build')) throw new Error("Reaper Process Exit Code 1: Script execution error in 'build_from_blueprint.py'");

      addLog('INFO', 'Project saved: runs/' + runId + '/project/session.rpp');

      // Render
      setStage(PipelineStage.RENDER);
      addLog('SYSTEM', 'Stage 5: Rendering');
      await new Promise(r => setTimeout(r, STAGE_DELAYS[PipelineStage.RENDER]));
      addLog('INFO', 'Rendering main mix and post-fx stems...');

      // Critique
      setStage(PipelineStage.CRITIQUE);
      addLog('SYSTEM', 'Stage 6: Automated Critique');
      await new Promise(r => setTimeout(r, STAGE_DELAYS[PipelineStage.CRITIQUE]));
      addLog('INFO', 'Scorecard generated. Targets met.');

      // Complete
      setArtifacts(createArtifacts(runId));
      setStage(PipelineStage.COMPLETE);
      addLog('SYSTEM', 'Pipeline Complete. Artifacts ready.');

    } catch (err: any) {
      const errorMessage = err.message || "An unexpected error occurred during pipeline execution.";
      addLog('ERROR', errorMessage);
      setError(errorMessage);
      // We do NOT setStage to ERROR or IDLE here, we keep the failed stage active to show where it broke in the UI
    }

  }, [file]);

  return (
    <div className="min-h-screen flex flex-col font-sans">
      
      {/* Navbar */}
      <nav className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={resetPipeline}>
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded flex items-center justify-center">
            <Cpu size={20} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-100">
            Reaper Producer Agent <span className="text-xs font-mono text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded ml-2">MVP v1.0</span>
          </span>
        </div>
        <div className="text-xs font-mono text-slate-500 hidden sm:block">
          HEADLESS SERVER MODE // DETERMINISTIC
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        
        {/* Upload Hero (Only visible when IDLE) */}
        {stage === PipelineStage.IDLE && (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] animate-in fade-in duration-500">
            <div 
              className="w-full max-w-2xl p-12 border-2 border-dashed border-slate-700 rounded-2xl bg-slate-900/50 hover:bg-slate-900 hover:border-indigo-500/50 transition-all cursor-pointer group text-center"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept=".wav,.mp3"
              />
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Upload size={32} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
              </div>
              <h1 className="text-3xl font-bold text-slate-200 mb-2">Drop your Mix Here</h1>
              <p className="text-slate-400 mb-8">WAV or MP3, Max 10 mins. The Agent will handle the rest.</p>
              
              {file && (
                <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 px-4 py-2 rounded-lg mb-6 border border-indigo-500/30">
                  <span className="font-semibold">{file.name}</span>
                </div>
              )}

              <button 
                onClick={(e) => { e.stopPropagation(); startPipeline(); }}
                disabled={!file}
                className="block mx-auto w-full max-w-xs bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-900/20 transition-all active:scale-95"
              >
                {file ? 'Initialize Run' : 'Select File First'}
              </button>
            </div>
            
            <p className="mt-8 text-xs text-slate-600 font-mono">
              Debug Tip: Rename file to include "fail_separation" or "fail_build" to test error handling.
            </p>
          </div>
        )}

        {/* Pipeline & Logs (Visible during processing, error, or complete) */}
        {stage !== PipelineStage.IDLE && (
          <>
            <PipelineVisualizer currentStage={stage} error={!!error} />
            
            {/* Error Banner */}
            {error && <ErrorBanner message={error} onRetry={resetPipeline} />}

            <div className={`grid grid-cols-1 ${stage === PipelineStage.COMPLETE ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} gap-6 transition-all`}>
              {/* Terminal is always visible but moves to side when done */}
              <div className="lg:col-span-3">
                <TerminalLog logs={logs} />
              </div>
            </div>

            {/* Results View (Only when Complete) */}
            {stage === PipelineStage.COMPLETE && artifacts && (
              <ResultsView artifacts={artifacts} />
            )}
          </>
        )}

      </main>

      {/* Status Footer */}
      <footer className="h-8 bg-slate-950 border-t border-slate-800 flex items-center justify-between px-6 text-[10px] text-slate-600 uppercase font-mono tracking-wider">
        <div>System Status: <span className={error ? "text-red-500" : "text-emerald-500"}>{error ? "ERROR" : "ONLINE"}</span></div>
        <div>GPU Usage: {error ? "0%" : "4%"}</div>
      </footer>
    </div>
  );
}

export default App;