import musicUrl from '../../assets/wedding-music.mp3'

/*
 * The invitation's one and only music player. It lives outside React, so re-renders and
 * remounts can neither restart the track nor start a second copy.
 *
 * Web Audio is used instead of an <audio> element because iPhones ignore an element's volume.
 * Suspending the context freezes the track in place, which is what remembers the position.
 */
const VOLUME = 0.35
const LOOP_SECONDS = 35
const OPENING_SILENCE = 1.7 // the recording starts with a pause; skip it on the first play
const FADE = 0.18 // time constant, in seconds
const FADE_OUT_MS = 800

let context = null
let gain = null
let file = null
let track = null
let trackReady = false
let wanted = false // what the guest asked for, whether or not the browser allows it yet
let playing = false
let suspendTimer = 0
const listeners = new Set()

function publish() {
  const next = wanted && trackReady && context?.state === 'running'
  if (next === playing) return
  playing = next
  listeners.forEach((listener) => listener())
}

function warn(error) {
  console.warn('Background music is unavailable:', error)
}

function loadFile() {
  file ??= fetch(musicUrl, { priority: 'low' })
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.arrayBuffer()
    })
    .catch((error) => {
      file = null // let the next tap try again
      throw error
    })
  return file
}

function createContext() {
  context = new AudioContext()
  gain = context.createGain()
  gain.gain.value = 0
  gain.connect(context.destination)
  context.addEventListener('statechange', publish)
  document.addEventListener('visibilitychange', sync)
}

function startTrack() {
  track ??= loadFile()
    // decodeAudioData empties the buffer it is given, so hand it a copy
    .then((data) => context.decodeAudioData(data.slice(0)))
    .then((buffer) => {
      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopEnd = Math.min(LOOP_SECONDS, buffer.duration)
      source.connect(gain)
      source.start(0, OPENING_SILENCE)
      trackReady = true
      publish()
    })
    .catch((error) => {
      track = null
      throw error
    })
  return track
}

// Matches the sound to what the guest wants. Also quiet while the tab or phone screen is hidden.
function sync() {
  window.clearTimeout(suspendTimer)
  const audible = wanted && !document.hidden
  gain.gain.setTargetAtTime(audible ? VOLUME : 0, context.currentTime, FADE)
  if (audible) {
    // If the browser blocks sound this stays pending or rejects; the button then shows "off"
    context.resume().catch(warn)
  } else {
    suspendTimer = window.setTimeout(() => context.suspend().catch(warn), FADE_OUT_MS)
  }
  publish()
}

/** Downloads the track without making a sound, so it is ready when the invitation opens. */
export function preloadMusic() {
  loadFile().catch(() => {}) // playMusic() tries again and reports the problem
}

/** Call directly from a click or tap: browsers only allow sound that a guest has asked for. */
export function playMusic() {
  wanted = true
  try {
    if (!context) createContext()
    sync()
    startTrack().catch(warn)
  } catch (error) {
    warn(error)
  }
}

export function pauseMusic() {
  wanted = false
  if (context) sync()
}

export function subscribeToMusic(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const isMusicPlaying = () => playing

// Development only: editing this file must not leave the old copy playing
import.meta.hot?.dispose(() => {
  window.clearTimeout(suspendTimer)
  document.removeEventListener('visibilitychange', sync)
  context?.close()
})
