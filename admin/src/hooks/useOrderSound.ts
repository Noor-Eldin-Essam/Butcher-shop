import { useEffect, useState } from 'react'

const NOTES = [880, 1175, 880, 1175, 880, 1175]
const NOTE_SECONDS = 0.35

function ring(context: AudioContext) {
  // A phone that was locked pauses the sound
  void context.resume()
  for (const [index, frequency] of NOTES.entries()) {
    const start = context.currentTime + index * NOTE_SECONDS
    const volume = new GainNode(context, { gain: 0.6 })
    volume.gain.setValueAtTime(0.6, start)
    volume.gain.exponentialRampToValueAtTime(0.001, start + NOTE_SECONDS)
    const note = new OscillatorNode(context, { frequency, type: 'triangle' })
    note.connect(volume).connect(context.destination)
    note.start(start)
    note.stop(start + NOTE_SECONDS)
  }
}

/** The bell for new orders. Browsers allow sound only after a click, so somebody has to turn it on. */
export function useOrderSound() {
  const [context, setContext] = useState<AudioContext | null>(null)

  useEffect(() => {
    return () => void context?.close()
  }, [context])

  return {
    isOn: context !== null,
    /** Rings once, so it is clear that it works and how loud it is. */
    turnOn: () => {
      const started = new AudioContext()
      ring(started)
      setContext(started)
    },
    play: () => {
      if (context) ring(context)
    },
  }
}
