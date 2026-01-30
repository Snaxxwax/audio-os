import React from 'react';
import { Artifacts } from '../types';
import { AnalysisCharts } from './AnalysisCharts';
import { Download, Music, FileAudio, FileCode, Check } from 'lucide-react';

interface ResultsViewProps {
  artifacts: Artifacts;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ artifacts }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/50 p-6 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Processing Complete</h2>
          <p className="text-slate-400 text-sm">Run ID: <span className="font-mono text-emerald-400">{artifacts.runId}</span></p>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-bold transition-colors shadow-lg shadow-emerald-900/20">
          <Download size={20} />
          Download Artifact Bundle (.zip)
        </button>
      </div>

      {/* Analysis & Critique Section */}
      <AnalysisCharts scorecard={artifacts.scorecard} blueprint={artifacts.blueprint} />

      {/* Artifact Explorer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Track Blueprint Plan */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <FileCode size={18} className="text-purple-400" />
              <span>Blueprint Execution Plan</span>
            </div>
            <span className="text-xs text-emerald-400 flex items-center gap-1"><Check size={12}/> Validated</span>
          </div>
          <div className="p-0">
             <table className="w-full text-sm text-left">
               <thead className="text-xs text-slate-500 uppercase bg-slate-950/50">
                 <tr>
                   <th className="px-4 py-3">Track</th>
                   <th className="px-4 py-3">Role</th>
                   <th className="px-4 py-3">FX Chain</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-800">
                 {artifacts.blueprint.tracks.map((track, i) => (
                   <tr key={i} className="hover:bg-slate-800/50 transition-colors">
                     <td className="px-4 py-3 font-mono text-slate-300">{track.name}</td>
                     <td className="px-4 py-3 text-slate-400">{track.role}</td>
                     <td className="px-4 py-3 text-blue-400 font-mono text-xs">{track.fx_chain}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </div>

        {/* Generated Files */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-950">
              <div className="flex items-center gap-2 text-slate-200 font-semibold">
                <FileAudio size={18} className="text-orange-400" />
                <span>Generated Audio Assets</span>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-800/40 rounded border border-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Music size={16} />
                    </div>
                    <div>
                      <div className="text-slate-200 font-medium">improved_mix.wav</div>
                      <div className="text-xs text-slate-500">Master Output • 24bit/48kHz</div>
                    </div>
                  </div>
                  <button className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded border border-slate-700 transition-colors">
                    Preview
                  </button>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 ml-1">Stems</p>
                {artifacts.stems.map((stem, i) => (
                   <div key={i} className="flex items-center justify-between p-2 pl-3 hover:bg-slate-800/30 rounded transition-colors group">
                      <span className="text-slate-400 text-sm flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-blue-400 transition-colors"></span>
                        {stem}
                      </span>
                      <Download size={14} className="text-slate-600 hover:text-slate-300 cursor-pointer" />
                   </div>
                ))}
              </div>
            </div>
        </div>

      </div>
    </div>
  );
};