import React from 'react';
import { TargetCycles } from '../types';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface ControlsProps {
  status: 'idle' | 'running' | 'paused' | 'finished';
  targetCycles: TargetCycles;
  onTogglePlay: () => void;
  onReset: () => void;
  onSetTargetCycles: (target: TargetCycles) => void;
}

const Controls: React.FC<ControlsProps> = ({
  status,
  targetCycles,
  onTogglePlay,
  onReset,
  onSetTargetCycles
}) => {
  return (
    <div className="flex flex-col items-center space-y-8 w-full max-w-md px-4">
      
      {/* Cycle Selector - Only show if not running/paused (or allow changing during pause?) Let's allow change when Idle or Finished */}
      {(status === 'idle' || status === 'finished') && (
        <div className="flex flex-col items-center space-y-2 animate-fade-in">
          <span className="text-blue-200 text-sm uppercase tracking-wide">Ciclos a completar</span>
          <div className="flex bg-blue-900/40 p-1 rounded-lg backdrop-blur-sm border border-blue-700/30">
            {([3, 5, 10, 'infinity'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => onSetTargetCycles(opt)}
                className={`
                  px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
                  ${targetCycles === opt 
                    ? 'bg-blue-500 text-white shadow-md' 
                    : 'text-blue-300 hover:text-white hover:bg-blue-800/50'}
                `}
              >
                {opt === 'infinity' ? '∞' : opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Buttons */}
      <div className="flex items-center space-x-6">
        {status !== 'finished' && (
          <button
            onClick={onTogglePlay}
            className="group relative flex items-center justify-center w-20 h-20 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md border border-white/20 transition-all duration-300 active:scale-95 shadow-lg"
            aria-label={status === 'running' ? "Pausar" : "Iniciar"}
          >
            {status === 'running' ? (
              <Pause className="w-8 h-8 text-white fill-current" />
            ) : (
              <Play className="w-8 h-8 text-white fill-current ml-1" />
            )}
            {/* Ping effect when idle to encourage click */}
            {status === 'idle' && (
               <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-10 animate-ping"></span>
            )}
          </button>
        )}

        {(status === 'paused' || status === 'finished' || (status === 'running')) && (
          <button
            onClick={onReset}
            className="flex items-center justify-center w-14 h-14 bg-blue-800/40 hover:bg-red-500/20 rounded-full backdrop-blur-md border border-white/10 transition-colors duration-300 text-blue-200 hover:text-white"
            aria-label="Reiniciar"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
};

export default Controls;