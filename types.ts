export enum Phase {
  IDLE = 'IDLE',
  INHALE = 'INHALE',
  HOLD = 'HOLD',
  EXHALE = 'EXHALE',
  FINISHED = 'FINISHED'
}

export type TargetCycles = 3 | 5 | 10 | 'infinity';

export interface AppState {
  status: 'idle' | 'running' | 'paused' | 'finished';
  phase: Phase;
  secondsLeft: number;
  cyclesCompleted: number;
  targetCycles: TargetCycles;
}

export const PHASE_CONFIG = {
  [Phase.INHALE]: { duration: 4, label: 'INHALA', color: 'bg-blue-300' },
  [Phase.HOLD]: { duration: 7, label: 'RETÉN', color: 'bg-blue-400' },
  [Phase.EXHALE]: { duration: 8, label: 'EXHALA', color: 'bg-blue-500' },
  [Phase.IDLE]: { duration: 0, label: 'LISTO', color: 'bg-blue-200' },
  [Phase.FINISHED]: { duration: 0, label: '¡BIEN HECHO!', color: 'bg-green-300' },
};