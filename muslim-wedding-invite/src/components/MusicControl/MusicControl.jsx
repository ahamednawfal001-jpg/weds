import { useEffect, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Music } from 'lucide-react'
import { isMusicPlaying, pauseMusic, playMusic, preloadMusic, subscribeToMusic } from './weddingMusic'
import './MusicControl.css'

const EASE = [0.22, 1, 0.36, 1]

/** Floating play / pause button for the background music. */
export default function MusicControl({ visible }) {
  const playing = useSyncExternalStore(subscribeToMusic, isMusicPlaying)
  const reducedMotion = useReducedMotion()
  const turned = reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -35 }

  useEffect(preloadMusic, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          className={`music-control${playing ? ' is-playing' : ''}`}
          aria-label={playing ? 'Pause background music' : 'Play background music'}
          onClick={playing ? pauseMusic : playMusic}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
        >
          <span className="music-disc">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={playing ? 'on' : 'off'}
                className="music-icon"
                initial={turned}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={turned}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <Music size={19} strokeWidth={1.5} aria-hidden="true" />
                {!playing && <i className="music-slash" />}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
