import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal } from 'lucide-react';

interface TerminalLogProps {
  logs: LogEntry[];
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-lg overflow-hidden font-mono text-sm shadow-xl">
      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center gap-2">
        <Terminal size={16} className="text-slate-400" />
        <span className="text-slate-400 font-bold">rpa-pipeline-v1.0.log</span>
      </div>
      <div 
        ref={scrollRef}
        className="h-48 overflow-y-auto p-4 space-y-1"
      >
        {logs.length === 0 && <span className="text-slate-600 italic">Waiting for input...</span>}
        {logs.map((log, idx) => (
          <div key={idx} className="flex gap-3">
            <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
            <span className={`shrink-0 font-bold ${
              log.level === 'INFO' ? 'text-blue-400' :
              log.level === 'WARN' ? 'text-yellow-400' :
              log.level === 'ERROR' ? 'text-red-500' :
              'text-purple-400'
            }`}>
              {log.level}
            </span>
            <span className="text-slate-300 break-all">{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};