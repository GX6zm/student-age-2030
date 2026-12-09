export type SoundKind =
  | 'click'
  | 'page'
  | 'gain'
  | 'crit'
  | 'levelUp'
  | 'bell'
  | 'fail'
  | 'confess'

const SOUND_KEY = 'sa2030_muted'

class SoundEngine {
  private ctx: AudioContext | null = null
  private muted: boolean

  constructor() {
    this.muted = false
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        this.muted = window.localStorage.getItem(SOUND_KEY) === '1'
      }
    } catch {
      this.muted = false
    }
  }

  isMuted(): boolean {
    return this.muted
  }

  toggleMute(): boolean {
    this.muted = !this.muted
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SOUND_KEY, this.muted ? '1' : '0')
      }
    } catch {
      // ignore
    }
    return this.muted
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AC) return null
    if (!this.ctx) {
      this.ctx = new AC()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined)
    }
    return this.ctx
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.06,
    delay = 0
  ): void {
    const ctx = this.getCtx()
    if (!ctx) return
    try {
      const now = ctx.currentTime + delay
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, now)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + duration + 0.02)
    } catch {
      // ignore audio context failures in headless environments
    }
  }

  play(kind: SoundKind): void {
    if (this.muted) return
    switch (kind) {
      case 'click':
        this.tone(540, 0.045, 'triangle', 0.035)
        break
      case 'page':
        this.tone(420, 0.06, 'sine', 0.035)
        this.tone(560, 0.07, 'sine', 0.03, 0.035)
        break
      case 'gain':
        this.tone(523.25, 0.08, 'triangle', 0.045)
        this.tone(659.25, 0.1, 'triangle', 0.045, 0.055)
        break
      case 'crit':
        this.tone(523.25, 0.08, 'triangle', 0.055)
        this.tone(659.25, 0.09, 'triangle', 0.055, 0.05)
        this.tone(783.99, 0.14, 'sine', 0.06, 0.1)
        break
      case 'levelUp':
        this.tone(523.25, 0.09, 'triangle', 0.06)
        this.tone(659.25, 0.09, 'triangle', 0.06, 0.07)
        this.tone(783.99, 0.1, 'triangle', 0.06, 0.14)
        this.tone(1046.5, 0.22, 'sine', 0.07, 0.22)
        break
      case 'bell':
        this.tone(880, 0.32, 'sine', 0.06)
        this.tone(1318.5, 0.36, 'sine', 0.04, 0.04)
        break
      case 'fail':
        this.tone(330, 0.12, 'sawtooth', 0.03)
        this.tone(262, 0.18, 'sawtooth', 0.025, 0.1)
        break
      case 'confess':
        this.tone(587.33, 0.12, 'sine', 0.05)
        this.tone(739.99, 0.12, 'sine', 0.05, 0.11)
        this.tone(880, 0.28, 'sine', 0.06, 0.22)
        break
    }
  }
}

export const soundEngine = new SoundEngine()
