/**
 * Gentle Web Audio API chime + Browser Notifications helper.
 * Produces a calm, low-distraction acoustic tone without external sound assets.
 */
export function playGentleChime(type: 'complete' | 'alert' | 'breath' = 'complete'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      type === 'complete'
        ? [523.25, 659.25] // C5 -> E5 soft rising interval
        : type === 'alert'
          ? [440, 554.37, 659.25] // Calm A major triad
          : [392]; // Soft G4 grounding pulse

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);

      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.48);
    });
  } catch {
    // Audio playback may be blocked prior to user interaction
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return Notification.requestPermission();
}

export function sendAppNotification(title: string, body: string, playSound = true): boolean {
  if (playSound) {
    playGentleChime('alert');
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/pwa-192x192.png',
        dir: 'rtl',
        lang: 'ar',
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
