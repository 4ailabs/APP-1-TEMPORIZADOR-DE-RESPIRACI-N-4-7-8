import React, { useState, useEffect, useCallback, useRef } from 'react';
import BreathingCircle from './components/BreathingCircle';
import Controls from './components/Controls';
import { Phase, PHASE_CONFIG, TargetCycles, AppState } from './types';
import { playChime } from './utils/sound';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    status: 'idle',
    phase: Phase.IDLE,
    secondsLeft: 0,
    cyclesCompleted: 0,
    targetCycles: 3,
  });

  const timerRef = useRef<number | null>(null);

  // Helper to safely play sound
  const triggerSound = () => {
    // Only play sound if user has interacted (which they must have to start the app)
    playChime();
  };

  const resetCycle = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setState(prev => ({
      ...prev,
      status: 'idle',
      phase: Phase.IDLE,
      secondsLeft: 0,
      cyclesCompleted: 0
    }));
  };

  const finishSession = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    triggerSound();
    setState(prev => ({
      ...prev,
      status: 'finished',
      phase: Phase.FINISHED,
      secondsLeft: 0,
    }));
  };

  const startNextPhase = useCallback(() => {
    setState(prev => {
      let nextPhase: Phase = Phase.IDLE;
      let nextSeconds = 0;
      let nextCycles = prev.cyclesCompleted;

      switch (prev.phase) {
        case Phase.IDLE:
        case Phase.EXHALE:
          // Moving to Inhale (Start of new cycle or first cycle)
          if (prev.phase === Phase.EXHALE) {
             nextCycles += 1;
             // Check if target reached
             if (prev.targetCycles !== 'infinity' && nextCycles >= prev.targetCycles) {
               // We can't call finishSession here directly because we need to return state
               // We will handle the finish effect separately or return a finished state object
               return {
                 ...prev,
                 cyclesCompleted: nextCycles,
                 phase: Phase.FINISHED,
                 status: 'finished',
                 secondsLeft: 0
               };
             }
          }
          nextPhase = Phase.INHALE;
          nextSeconds = PHASE_CONFIG[Phase.INHALE].duration;
          break;

        case Phase.INHALE:
          nextPhase = Phase.HOLD;
          nextSeconds = PHASE_CONFIG[Phase.HOLD].duration;
          break;
        
        case Phase.HOLD:
          nextPhase = Phase.EXHALE;
          nextSeconds = PHASE_CONFIG[Phase.EXHALE].duration;
          break;
          
        default:
          return prev;
      }
      
      // Optional: Play sound on phase change if needed, but usually sound is only at end for relaxation.
      // Or maybe soft tick. For now, let's keep it silent except end or maybe inhale start.
      
      return {
        ...prev,
        phase: nextPhase,
        secondsLeft: nextSeconds,
        cyclesCompleted: nextCycles
      };
    });
  }, []);

  // Effect to play sound when finished
  useEffect(() => {
    if (state.phase === Phase.FINISHED) {
      triggerSound();
    }
  }, [state.phase]);

  const tick = useCallback(() => {
    setState(prev => {
      if (prev.status !== 'running') return prev;

      if (prev.secondsLeft > 1) {
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      } else {
        // Time is up for this phase, trigger next phase immediately
        // We need to invoke logic similar to startNextPhase but inside the tick to avoid race conditions
        // Actually, better to just let the effect handle the transition triggers?
        // No, precise timing is better handled here.
        
        let nextPhase: Phase = prev.phase;
        let nextSeconds = 0;
        let nextCycles = prev.cyclesCompleted;
        let shouldFinish = false;

        if (prev.phase === Phase.INHALE) {
          nextPhase = Phase.HOLD;
          nextSeconds = PHASE_CONFIG[Phase.HOLD].duration;
        } else if (prev.phase === Phase.HOLD) {
          nextPhase = Phase.EXHALE;
          nextSeconds = PHASE_CONFIG[Phase.EXHALE].duration;
        } else if (prev.phase === Phase.EXHALE) {
          nextCycles += 1;
          if (prev.targetCycles !== 'infinity' && nextCycles >= prev.targetCycles) {
            shouldFinish = true;
          } else {
            nextPhase = Phase.INHALE;
            nextSeconds = PHASE_CONFIG[Phase.INHALE].duration;
          }
        }

        if (shouldFinish) {
          return {
            ...prev,
            status: 'finished',
            phase: Phase.FINISHED,
            cyclesCompleted: nextCycles,
            secondsLeft: 0
          };
        }

        return {
          ...prev,
          phase: nextPhase,
          secondsLeft: nextSeconds,
          cyclesCompleted: nextCycles
        };
      }
    });
  }, []);

  // Timer loop
  useEffect(() => {
    if (state.status === 'running') {
      // If we just started (IDLE), jump to INHALE immediately
      if (state.phase === Phase.IDLE) {
        startNextPhase();
      }

      timerRef.current = window.setInterval(tick, 1000);
    } else {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.status, tick, startNextPhase, state.phase]);


  const togglePlay = () => {
    if (state.status === 'running') {
      setState(prev => ({ ...prev, status: 'paused' }));
    } else {
      setState(prev => ({ ...prev, status: 'running' }));
    }
  };

  const setTargetCycles = (target: TargetCycles) => {
    setState(prev => ({ ...prev, targetCycles: target }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a365d] to-[#2c5282] flex flex-col items-center justify-between py-12 px-4 overflow-hidden">
      
      {/* Header */}
      <header className="w-full text-center z-10">
        <h1 className="text-2xl md:text-3xl font-light tracking-[0.2em] text-blue-200">
          RESPIRACIÓN 4-7-8
        </h1>
        <p className="text-blue-300/80 text-sm mt-2">
          {state.targetCycles === 'infinity' 
            ? `Ciclo infinito • Completados: ${state.cyclesCompleted}`
            : `Objetivo: ${state.targetCycles} ciclos • Completados: ${state.cyclesCompleted}`
          }
        </p>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center w-full relative">
        <BreathingCircle 
          phase={state.phase} 
          secondsLeft={state.secondsLeft} 
          cyclesCompleted={state.cyclesCompleted}
          targetCycles={state.targetCycles}
        />
        
        {/* Helper text describing the technique if Idle */}
        {state.status === 'idle' && (
          <div className="absolute bottom-10 md:bottom-auto md:top-[85%] text-center max-w-sm text-blue-200/60 text-sm px-6 animate-pulse">
            Inhala por 4s, retén por 7s, exhala por 8s.
            Esta técnica ayuda a relajar el sistema nervioso.
          </div>
        )}
      </main>

      {/* Controls */}
      <footer className="w-full flex justify-center pb-8 z-10">
        <Controls 
          status={state.status}
          targetCycles={state.targetCycles}
          onTogglePlay={togglePlay}
          onReset={resetCycle}
          onSetTargetCycles={setTargetCycles}
        />
      </footer>
    </div>
  );
};

export default App;