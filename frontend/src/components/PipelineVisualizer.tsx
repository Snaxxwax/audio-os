import React from 'react';
import { PipelineStage } from '../types';
import { Layers, Activity, FileJson, Hammer, Music, CheckCircle, Disc, AlertCircle } from 'lucide-react';

interface PipelineVisualizerProps {
  currentStage: PipelineStage;
  error?: boolean;
}

const stages = [
  { id: PipelineStage.SEPARATION, label: 'Separation', icon: Layers, description: 'Demucs Stem Splitting' },
  { id: PipelineStage.ANALYSIS, label: 'Analysis', icon: Activity, description: 'BPM & Spectral Extraction' },
  { id: PipelineStage.BLUEPRINT, label: 'Blueprint', icon: FileJson, description: 'Reaper Session Planning' },
  { id: PipelineStage.BUILD, label: 'Build', icon: Hammer, description: 'Headless Reaper Construction' },
  { id: PipelineStage.RENDER, label: 'Render', icon: Disc, description: 'Mix & Stem Rendering' },
  { id: PipelineStage.CRITIQUE, label: 'Critique', icon: CheckCircle, description: 'Automated QC & Scoring' },
];

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({ currentStage, error }) => {
  const getStatusColor = (stageId: PipelineStage, index: number) => {
    const currentIndex = stages.findIndex(s => s.id === currentStage);
    
    // Error State
    if (error && index === currentIndex) {
      return 'text-red-400 border-red-500 bg-red-500/10';
    }

    if (currentStage === PipelineStage.COMPLETE) return 'text-emerald-400 border-emerald-500 bg-emerald-500/10';
    if (index < currentIndex) return 'text-emerald-400 border-emerald-500 bg-emerald-500/10';
    if (index === currentIndex) return 'text-blue-400 border-blue-500 bg-blue-500/10 animate-pulse';
    return 'text-slate-600 border-slate-700 bg-slate-800/50';
  };

  const getLineColor = (index: number) => {
    const currentIndex = stages.findIndex(s => s.id === currentStage);
    
    // If error, the line to the current (failed) stage should be red or just stopped? 
    // Let's keep it simple: processed lines are emerald, future are slate.
    // If error at index 2, line 0 and 1 are emerald.
    
    if (currentStage === PipelineStage.COMPLETE) return 'bg-emerald-500';
    if (index < currentIndex) return 'bg-emerald-500';
    return 'bg-slate-700';
  };

  return (
    <div className="w-full py-8">
      <div className="flex justify-between relative">
        {/* Connection Lines */}
        <div className="absolute top-1/2 left-0 w-full h-1 -translate-y-1/2 -z-10 px-12">
            <div className="w-full h-full flex">
                {stages.slice(0, -1).map((_, i) => (
                    <div key={i} className={`h-full flex-1 transition-colors duration-500 ${getLineColor(i)}`} />
                ))}
            </div>
        </div>

        {stages.map((stage, index) => {
          const statusClass = getStatusColor(stage.id, index);
          // If error at this stage, use AlertCircle, otherwise use stage icon
          const isErrorStage = error && stage.id === currentStage;
          const Icon = isErrorStage ? AlertCircle : stage.icon;
          
          return (
            <div key={stage.id} className="flex flex-col items-center gap-2 relative group">
              <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all duration-300 z-10 ${statusClass}`}>
                <Icon size={24} />
              </div>
              <div className="absolute top-16 text-center w-32">
                <p className={`font-bold text-sm ${index <= stages.findIndex(s => s.id === currentStage) || currentStage === PipelineStage.COMPLETE ? 'text-slate-200' : 'text-slate-600'} ${isErrorStage ? 'text-red-400' : ''}`}>
                  {stage.label}
                </p>
                <p className={`text-xs hidden md:block ${isErrorStage ? 'text-red-400/70' : 'text-slate-500'}`}>
                  {isErrorStage ? 'Failed' : stage.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};