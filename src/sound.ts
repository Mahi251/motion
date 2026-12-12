let context: AudioContext | undefined

export async function playArrival() {
  if (!window.AudioContext) return false
  try {
    context ??= new AudioContext()
    await context.resume()
    const now = context.currentTime
    const tone = context.createOscillator()
    const filter = context.createBiquadFilter()
    const envelope = context.createGain()
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(46, now)
    tone.frequency.exponentialRampToValueAtTime(108, now + 0.32)
    tone.frequency.exponentialRampToValueAtTime(51, now + 1.05)
    filter.type = 'lowpass'
    filter.frequency.value = 280
    envelope.gain.setValueAtTime(0.001, now)
    envelope.gain.exponentialRampToValueAtTime(0.13, now + 0.15)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 1.05)
    tone.connect(filter).connect(envelope).connect(context.destination)
    tone.start(now)
    tone.stop(now + 1.06)
    return true
  } catch {
    return false
  }
}

export function muteSound() {
  void context?.suspend().catch(() => {})
}
