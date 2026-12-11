import { useSettingsStore } from '../state/settingsStore'

type SfxKind = 'snap' | 'illegal' | 'win'

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
  }
  return ctx
}

/** Resume audio after a user gesture (required on iOS). */
export function unlockAudio(): void {
  const audio = getCtx()
  if (audio?.state === 'suspended') {
    void audio.resume()
  }
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gain = 0.08,
  slideTo?: number,
): void {
  if (!useSettingsStore.getState().sfx) return
  const audio = getCtx()
  if (!audio) return

  const now = audio.currentTime
  const osc = audio.createOscillator()
  const amp = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, now)
  if (slideTo != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + duration)
  }
  amp.gain.setValueAtTime(0.0001, now)
  amp.gain.exponentialRampToValueAtTime(gain, now + 0.02)
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(amp)
  amp.connect(audio.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/** Lightweight procedural SFX — no asset downloads, mute-aware. */
export function playSfx(kind: SfxKind): void {
  unlockAudio()
  switch (kind) {
    case 'snap':
      tone(520, 0.09, 'triangle', 0.07)
      tone(780, 0.07, 'sine', 0.04)
      break
    case 'illegal':
      tone(180, 0.14, 'sawtooth', 0.05, 90)
      break
    case 'win':
      tone(440, 0.12, 'triangle', 0.06)
      setTimeout(() => tone(554, 0.12, 'triangle', 0.06), 90)
      setTimeout(() => tone(659, 0.18, 'triangle', 0.07), 180)
      break
  }
}
