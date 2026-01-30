import React from 'react';
import { Scorecard, Blueprint } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend 
} from 'recharts';

interface AnalysisChartsProps {
  scorecard: Scorecard;
  blueprint: Blueprint;
}

export const AnalysisCharts: React.FC<AnalysisChartsProps> = ({ scorecard, blueprint }) => {
  
  // Transform scorecard for Radar Chart
  const critiqueData = [
    { subject: 'LUFS Target', A: 100, fullMark: 100 }, 
    { subject: 'True Peak', A: scorecard.true_peak.passed ? 100 : 60, fullMark: 100 },
    { subject: 'Mono Corr', A: scorecard.mono_correlation.passed ? 95 : 40, fullMark: 100 },
    { subject: 'Dyn Range', A: 85, fullMark: 100 },
    { subject: 'Stereo Width', A: 90, fullMark: 100 },
  ];

  // Mock frequency data for visualization
  const frequencyData = [
    { name: 'Sub', value: 40 },
    { name: 'Bass', value: 65 },
    { name: 'Low Mid', value: 55 },
    { name: 'Mid', value: 70 },
    { name: 'High Mid', value: 60 },
    { name: 'Pres', value: 50 },
    { name: 'Brill', value: 30 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Mix Scorecard Radar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <h3 className="text-slate-300 font-bold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Mix Critique Scorecard
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={critiqueData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="Mix Score"
                dataKey="A"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-slate-400">
           <div className="flex justify-between border-b border-slate-800 pb-1">
             <span>LUFS</span>
             <span className={scorecard.lufs.passed ? 'text-emerald-400' : 'text-red-400'}>
               {scorecard.lufs.value} (Target: {scorecard.lufs.target})
             </span>
           </div>
           <div className="flex justify-between border-b border-slate-800 pb-1">
             <span>True Peak</span>
             <span className={scorecard.true_peak.passed ? 'text-emerald-400' : 'text-red-400'}>
               {scorecard.true_peak.value}dB (Limit: {scorecard.true_peak.target})
             </span>
           </div>
        </div>
      </div>

      {/* Spectral Balance Mockup */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <h3 className="text-slate-300 font-bold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Spectral Energy Distribution
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frequencyData}>
              <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip 
                cursor={{fill: '#1e293b'}}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
              />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between items-center mt-2 px-2">
            <div className="text-xs text-slate-500">BPM Detected: <span className="text-slate-200 font-mono">{blueprint.project.bpm}</span></div>
            <div className="text-xs text-slate-500">Key: <span className="text-slate-200 font-mono">Cm</span></div>
        </div>
      </div>

    </div>
  );
};