import React from 'react';
import { Phase, PHASE_CONFIG } from '../types';

interface BreathingCircleProps {
  phase: Phase;
  secondsLeft: number;
  cyclesCompleted: number;
  targetCycles: number | 'infinity';
}

const BreathingCircle: React.FC<BreathingCircleProps> = ({ 
  phase, 
  secondsLeft, 
  cyclesCompleted, 
  targetCycles 
}) => {
  // Determine scale and color based on phase
  let scaleClass = 'scale-100';
  let durationClass = 'duration-1000';
  
  // Visual state logic
  switch (phase) {
    case Phase.INHALE:
      scaleClass = 'scale-150'; // Grow
      durationClass = 'duration-[4000ms]'; // 4 seconds
      break;
    case Phase.HOLD:
      scaleClass = 'scale-150'; // Stay large
      durationClass = 'duration-[0ms]'; // No movement
      break;
    case Phase.EXHALE:
      scaleClass = 'scale-100'; // Shrink
      durationClass = 'duration-[8000ms]'; // 8 seconds
      break;
    case Phase.IDLE:
    case Phase.FINISHED:
      scaleClass = 'scale-100';
      durationClass = 'duration-1000';
      break;
  }

  const currentConfig = PHASE_CONFIG[phase];
  const isFinished = phase === Phase.FINISHED;

  return (
    <div className="relative flex items-center justify-center w-80 h-80 sm:w-96 sm:h-96">
      {/* Outer Glow / Ripple effect hints */}
      <div className={`absolute inset-0 rounded-full bg-white opacity-5 transition-transform ease-linear ${scaleClass} ${durationClass} delay-75`} />
      
      {/* Main Breathing Circle */}
      <div 
        className={`
          absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full shadow-2xl
          flex flex-col items-center justify-center text-center
          transition-all ease-in-out
          ${scaleClass}
          ${durationClass}
          ${currentConfig.color}
          bg-opacity-20 backdrop-blur-sm border border-white/20
        `}
      >
        <div className={`transition-all duration-500 ${phase === Phase.INHALE || phase === Phase.EXHALE ? 'opacity-100' : 'opacity-90'}`}>
          {/* Inner Circle Content - Countersact scale to keep text readable if needed, or let it grow */}
          {/* We actually want the text to scale with the bubble for effect, or maybe stay constant size? 
              Let's keep it scaling with the bubble naturally, but clean up the text size. */}
        </div>
      </div>

      {/* Text Overlay (Positioned absolutely centered but NOT scaled with the bubble to remain readable) */}
      <div className="z-10 flex flex-col items-center justify-center pointer-events-none drop-shadow-md">
        <h2 className="text-3xl sm:text-4xl font-light tracking-widest mb-2 text-white">
          {currentConfig.label}
        </h2>
        
        {!isFinished && phase !== Phase.IDLE && (
          <span className="text-6xl sm:text-7xl font-bold font-mono text-white">
            {secondsLeft}
          </span>
        )}

        {isFinished && (
           <span className="text-xl mt-2 text-white/90 px-4 text-center">
             Completaste {cyclesCompleted} ciclos
           </span>
        )}
      </div>
    </div>
  );
};

export default BreathingCircle;