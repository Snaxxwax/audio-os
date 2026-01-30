import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onRetry }) => {
  return (
    <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 shadow-lg shadow-red-900/10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 shrink-0">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h3 className="text-red-400 font-bold text-lg">Pipeline Execution Failed</h3>
          <p className="text-red-300/70 text-sm font-mono mt-1">{message}</p>
        </div>
      </div>
      <button 
        onClick={onRetry}
        className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition-colors shadow-lg shadow-red-900/20 whitespace-nowrap"
      >
        <RotateCcw size={18} />
        Reset Pipeline
      </button>
    </div>
  );
};