export const playChime = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Sine wave for a soft tone
    osc.type = 'sine';
    // 440Hz is A4, let's use a softer frequency, maybe 523.25 (C5) or similar pentatonic
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); 
    
    // Smooth attack and release (envelope)
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.1); // Attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5); // Decay

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 2.5);
  } catch (e) {
    console.error("Audio play failed", e);
  }
};