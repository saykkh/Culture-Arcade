import { getArcadePreferences } from './preferences'

export type ArcadeSfxName =
  | 'select'
  | 'start'
  | 'score'
  | 'clear'
  | 'wrong'
  | 'boost'
  | 'slip'
  | 'jump'
  | 'stun'
  | 'shield'
  | 'countdown'
  | 'go'

export type ArcadeBgmTrack =
  | 'none'
  | 'landing'
  | 'lobby'
  | 'typing'
  | 'snake'
  | 'shooter'
  | 'runner'

interface TrackPattern {
  bpm: number
  leadWave: OscillatorType
  bassWave: OscillatorType
  leadGain: number
  bassGain: number
  // Eight bars of eighth notes; 0 is a rest. Each bar has a matching major triad.
  leadNotes: readonly number[]
  chords: readonly (readonly [number, number, number])[]
}

const C: readonly [number, number, number] = [60, 64, 67]
const F: readonly [number, number, number] = [65, 69, 72]
const G: readonly [number, number, number] = [67, 71, 74]
const D: readonly [number, number, number] = [62, 66, 69]
const A: readonly [number, number, number] = [69, 73, 76]

const TRACK_PATTERNS: Record<Exclude<ArcadeBgmTrack, 'none'>, TrackPattern> = {
  // Original major-key melodies with a question/answer phrase and a tonic ending.
  landing: {
    bpm: 136,
    leadWave: 'square',
    bassWave: 'triangle',
    leadGain: 0.024,
    bassGain: 0.04,
    chords: [C, F, G, C, F, C, G, C],
    leadNotes: [
      76, 0, 79, 79, 84, 79, 76, 0,
      77, 0, 81, 81, 84, 81, 77, 0,
      79, 83, 86, 0, 86, 84, 83, 79,
      84, 0, 79, 76, 74, 76, 72, 0,
      81, 84, 89, 0, 88, 86, 84, 81,
      79, 84, 88, 0, 86, 84, 79, 76,
      79, 0, 83, 86, 84, 83, 81, 79,
      76, 79, 84, 0, 84, 0, 72, 0,
    ],
  },
  // Easygoing, sunny lobby bounce with room between phrases.
  lobby: {
    bpm: 132,
    leadWave: 'triangle',
    bassWave: 'triangle',
    leadGain: 0.042,
    bassGain: 0.038,
    chords: [C, F, C, G, F, G, C, C],
    leadNotes: [
      76, 0, 79, 0, 81, 79, 76, 0,
      77, 81, 84, 0, 81, 0, 77, 0,
      76, 79, 84, 0, 79, 76, 74, 72,
      74, 0, 79, 83, 86, 0, 83, 79,
      81, 0, 84, 81, 77, 0, 81, 84,
      83, 0, 86, 83, 79, 81, 83, 79,
      84, 0, 79, 76, 79, 0, 76, 74,
      72, 76, 79, 0, 84, 0, 0, 0,
    ],
  },
  // Bell-like C-major call and response keeps typing light and rhythmic.
  typing: {
    bpm: 140,
    leadWave: 'triangle',
    bassWave: 'triangle',
    leadGain: 0.04,
    bassGain: 0.036,
    chords: [C, G, F, C, F, C, G, C],
    leadNotes: [
      84, 79, 76, 79, 84, 0, 76, 0,
      83, 79, 74, 79, 86, 0, 83, 0,
      81, 77, 72, 77, 84, 0, 81, 0,
      79, 76, 72, 76, 84, 79, 76, 0,
      77, 81, 84, 89, 88, 86, 84, 81,
      76, 79, 84, 88, 86, 84, 79, 76,
      74, 79, 83, 86, 84, 83, 81, 79,
      76, 79, 84, 0, 79, 76, 72, 0,
    ],
  },
  // Playful bouncy chiptune hop for Word Snake
  snake: {
    bpm: 144,
    leadWave: 'square',
    bassWave: 'triangle',
    leadGain: 0.022,
    bassGain: 0.038,
    chords: [C, F, C, G, F, G, C, C],
    leadNotes: [
      72, 0, 76, 79, 76, 0, 79, 0,
      77, 0, 81, 84, 81, 0, 84, 0,
      79, 0, 84, 79, 76, 79, 72, 0,
      74, 0, 79, 83, 81, 79, 74, 0,
      81, 84, 81, 77, 84, 0, 81, 0,
      83, 86, 83, 79, 86, 0, 83, 0,
      84, 79, 76, 0, 79, 76, 72, 0,
      76, 79, 84, 79, 72, 0, 0, 0,
    ],
  },
  // G-major fanfare; soft pulse replaces the former minor sawtooth drone.
  shooter: {
    bpm: 148,
    leadWave: 'square',
    bassWave: 'triangle',
    leadGain: 0.021,
    bassGain: 0.038,
    chords: [G, C, D, G, C, G, D, G],
    leadNotes: [
      79, 0, 83, 86, 83, 79, 86, 0,
      84, 0, 88, 84, 79, 76, 79, 0,
      81, 0, 86, 90, 88, 86, 81, 0,
      83, 86, 91, 0, 86, 83, 79, 0,
      84, 88, 91, 88, 84, 79, 76, 0,
      83, 86, 91, 86, 83, 81, 79, 0,
      81, 86, 90, 86, 88, 86, 81, 78,
      79, 83, 86, 0, 91, 0, 79, 0,
    ],
  },
  // D-major racing theme, with an ascending answer and a cheerful home cadence.
  runner: {
    bpm: 156,
    leadWave: 'square',
    bassWave: 'triangle',
    leadGain: 0.023,
    bassGain: 0.04,
    chords: [D, G, A, D, G, D, A, D],
    leadNotes: [
      78, 81, 86, 0, 86, 81, 78, 0,
      79, 83, 86, 91, 90, 86, 83, 0,
      81, 85, 88, 0, 90, 88, 85, 81,
      86, 81, 78, 81, 86, 0, 78, 0,
      83, 86, 91, 0, 90, 88, 86, 83,
      81, 86, 90, 0, 88, 86, 81, 78,
      81, 85, 88, 85, 90, 88, 85, 81,
      78, 81, 86, 90, 86, 0, 74, 0,
    ],
  },
}

let audioCtx: AudioContext | null = null
let userInteracted = false
let desiredBgmTrack: ArcadeBgmTrack = 'none'
let bgmTimerId: number | null = null
let bgmStepIndex = 0
let noiseBuffer: AudioBuffer | null = null

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    audioCtx = new Ctor()
  }
  return audioCtx
}

function ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer
  const length = Math.floor(ctx.sampleRate * 0.05)
  const buf = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  noiseBuffer = buf
  return buf
}

function stopBgmTimer(): void {
  if (bgmTimerId !== null && typeof window !== 'undefined') {
    window.clearInterval(bgmTimerId)
    bgmTimerId = null
  }
}

function scheduleBgmStep(): void {
  if (desiredBgmTrack === 'none') {
    stopBgmTimer()
    return
  }
  const prefs = getArcadePreferences()
  if (prefs.muted || prefs.bgmMuted || (typeof document !== 'undefined' && document.hidden)) {
    return
  }
  if (!userInteracted) return

  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const pat = TRACK_PATTERNS[desiredBgmTrack]
  const stepSec = 60 / pat.bpm / 2 // Eighth notes leave room for the melody to sing.
  const idx = bgmStepIndex % pat.leadNotes.length
  bgmStepIndex = (bgmStepIndex + 1) % pat.leadNotes.length
  const beat = idx % 8
  const chord = pat.chords[Math.floor(idx / 8)]!

  const leadMidi = pat.leadNotes[idx] ?? 0
  if (leadMidi > 0) {
    playTone(ctx, midiToFreq(leadMidi), 0, stepSec * 0.82, pat.leadWave, pat.leadGain)
    // A quiet upper partial gives the softer triangle leads a toy-bell sparkle.
    if (pat.leadWave === 'triangle') {
      playTone(ctx, midiToFreq(leadMidi + 12), 0, stepSec * 0.45, 'sine', 0.006)
    }
  }

  const root = chord[0] - 12
  const fifth = chord[2] - 12
  const bassMidi = [root, 0, fifth, root + 12, root, 0, fifth, 0][beat]!
  if (bassMidi > 0) {
    playTone(ctx, midiToFreq(bassMidi), 0, stepSec * 0.65, pat.bassWave, pat.bassGain)
  }

  // Short offbeat major chords and a light backbeat give every game a playful bounce.
  if (beat % 2 === 1) {
    for (const note of chord) {
      playTone(ctx, midiToFreq(note), 0, stepSec * 0.55, 'triangle', 0.009)
    }
  }
  if (beat === 0 || beat === 4) playBgmKick(ctx)
  if (beat === 2 || beat === 6) {
    playBgmNoise(ctx, 1800, 0.014, 0.045)
    playTone(ctx, 185, 0, 0.045, 'triangle', 0.012)
  }
  playBgmNoise(ctx, 7200, beat % 2 === 0 ? 0.005 : 0.008, 0.025)
}

function playBgmNoise(ctx: AudioContext, frequency: number, peak: number, duration: number): void {
  const src = ctx.createBufferSource()
  src.buffer = ensureNoiseBuffer(ctx)
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.setValueAtTime(frequency, ctx.currentTime)
  const gain = ctx.createGain()
  gain.gain.value = 0
  gain.gain.setValueAtTime(peak, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  src.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  src.start(ctx.currentTime)
  src.stop(ctx.currentTime + duration)
}

function playBgmKick(ctx: AudioContext): void {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  gain.gain.value = 0
  osc.frequency.setValueAtTime(150, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.075)
  gain.gain.setValueAtTime(0.045, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.11)
}

function restartBgmLoop(): void {
  stopBgmTimer()
  if (typeof window === 'undefined' || desiredBgmTrack === 'none') return
  const pat = TRACK_PATTERNS[desiredBgmTrack]
  const stepMs = Math.round((60 / pat.bpm / 2) * 1000)
  bgmStepIndex = 0
  bgmTimerId = window.setInterval(scheduleBgmStep, stepMs)
}

export function setArcadeBgmTrack(track: ArcadeBgmTrack): void {
  if (desiredBgmTrack === track && bgmTimerId !== null) return
  desiredBgmTrack = track
  if (track === 'none') {
    stopBgmTimer()
    return
  }
  // Attempt eager start if browser already allows audio
  const ctx = getAudioContext()
  if (ctx && ctx.state === 'running') {
    userInteracted = true
  }
  restartBgmLoop()
}

export function refreshArcadeAudioState(): void {
  const prefs = getArcadePreferences()
  if (prefs.muted || prefs.bgmMuted || desiredBgmTrack === 'none') {
    return
  }
  if (bgmTimerId === null) {
    restartBgmLoop()
  }
}

if (typeof window !== 'undefined') {
  const unlock = () => {
    userInteracted = true
    const ctx = getAudioContext()
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (desiredBgmTrack !== 'none' && bgmTimerId === null) {
          restartBgmLoop()
        }
      })
    } else if (desiredBgmTrack !== 'none' && bgmTimerId === null) {
      restartBgmLoop()
    }
  }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock, { passive: true })
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  gainPeak: number = 0.08,
): void {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  gain.gain.value = 0
  osc.type = type
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffsetSec)
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffsetSec)
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffsetSec + 0.01)
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + startOffsetSec + durationSec,
  )
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(ctx.currentTime + startOffsetSec)
  osc.stop(ctx.currentTime + startOffsetSec + durationSec + 0.012)
}

export function playArcadeSfx(name: ArcadeSfxName): void {
  if (getArcadePreferences().muted) return
  if (!userInteracted) return
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }

  switch (name) {
    case 'select':
      playTone(ctx, 560, 0, 0.055, 'sine', 0.055)
      break
    case 'start':
      playTone(ctx, 440, 0, 0.07, 'triangle', 0.085)
      playTone(ctx, 660, 0.065, 0.11, 'triangle', 0.095)
      break
    case 'score':
      playTone(ctx, 740, 0, 0.055, 'triangle', 0.085)
      playTone(ctx, 987.77, 0.05, 0.085, 'triangle', 0.085)
      break
    case 'clear':
      playTone(ctx, 523.25, 0, 0.08, 'triangle', 0.095)
      playTone(ctx, 659.25, 0.08, 0.08, 'triangle', 0.095)
      playTone(ctx, 783.99, 0.16, 0.09, 'triangle', 0.095)
      playTone(ctx, 1046.5, 0.25, 0.22, 'triangle', 0.105)
      break
    case 'wrong':
      playTone(ctx, 210, 0, 0.12, 'sawtooth', 0.05)
      break
    case 'boost':
      playTone(ctx, 587.33, 0, 0.06, 'square', 0.075)
      playTone(ctx, 880, 0.05, 0.07, 'square', 0.08)
      playTone(ctx, 1174.66, 0.1, 0.12, 'triangle', 0.09)
      break
    case 'slip':
      playTone(ctx, 420, 0, 0.06, 'sawtooth', 0.06)
      playTone(ctx, 290, 0.055, 0.07, 'sawtooth', 0.06)
      playTone(ctx, 185, 0.11, 0.11, 'sawtooth', 0.06)
      break
    case 'jump':
      playTone(ctx, 360, 0, 0.05, 'triangle', 0.07)
      playTone(ctx, 560, 0.04, 0.08, 'triangle', 0.075)
      break
    case 'stun':
      playTone(ctx, 165, 0, 0.09, 'square', 0.075)
      playTone(ctx, 120, 0.08, 0.14, 'sawtooth', 0.075)
      break
    case 'shield':
      playTone(ctx, 660, 0, 0.06, 'sine', 0.08)
      playTone(ctx, 990, 0.05, 0.1, 'triangle', 0.085)
      break
    case 'countdown':
      playTone(ctx, 523.25, 0, 0.09, 'square', 0.065)
      break
    case 'go':
      playTone(ctx, 783.99, 0, 0.07, 'square', 0.08)
      playTone(ctx, 1046.5, 0.06, 0.16, 'triangle', 0.095)
      break
  }
}
