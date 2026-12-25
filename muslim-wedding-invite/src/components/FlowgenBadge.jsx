import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { ArrowUpRight, X } from 'lucide-react'
import './FlowgenBadge.css'

const SITE_URL = 'https://flowgen.labs'
const CONTACT_URL = 'https://project-9hh3t-ahamednawfal001-2955s-projects.vercel.app/contact'
const LOGO = { src: '/flowgen-logo.webp', width: 174, height: 56 }
const EASE = [0.22, 1, 0.36, 1]
const HOVER_CLOSE_DELAY = 220

/**
 * Floating "made by" badge with a small pop-up panel.
 * `showAfter`: how far (px) the guest has scrolled before the badge appears,
 * so it never sits on top of the opening card or its scroll hint.
 */
export default function FlowgenBadge({ showAfter = 160 }) {
  const { scrollY } = useScroll()
  const [visible, setVisible] = useState(() => scrollY.get() > showAfter)
  // false | 'peek' (hover or keyboard focus) | 'pinned' (click or tap)
  const [open, setOpen] = useState(false)
  const reducedMotion = useReducedMotion()
  const rootRef = useRef(null)
  const badgeRef = useRef(null)
  const closeTimer = useRef(0)
  const ignoreFocus = useRef(false)
  const id = useId()

  useMotionValueEvent(scrollY, 'change', (y) => {
    setVisible(y > showAfter)
    if (y <= showAfter) setOpen(false)
  })

  const peek = () => {
    window.clearTimeout(closeTimer.current)
    setOpen((now) => now || 'peek')
  }

  const close = () => {
    window.clearTimeout(closeTimer.current)
    // Hand focus back to the badge if it was inside the panel, without re-opening it.
    if (rootRef.current?.contains(document.activeElement)) {
      ignoreFocus.current = true
      badgeRef.current?.focus({ preventScroll: true })
      ignoreFocus.current = false
    }
    setOpen(false)
  }

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, x: 18 }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          ref={rootRef}
          className="flowgen"
          aria-label="Website creator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onPointerEnter={(event) => event.pointerType === 'mouse' && peek()}
          onPointerLeave={(event) => {
            if (event.pointerType !== 'mouse') return
            window.clearTimeout(closeTimer.current)
            closeTimer.current = window.setTimeout(
              () => setOpen((now) => (now === 'peek' ? false : now)),
              HOVER_CLOSE_DELAY,
            )
          }}
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
          }}
        >
          <button
            ref={badgeRef}
            type="button"
            className="flowgen-badge"
            aria-label="flowgen.labs: about the creator of this invitation"
            aria-haspopup="dialog"
            aria-expanded={Boolean(open)}
            aria-controls={open ? id : undefined}
            onFocus={(event) => {
              if (!ignoreFocus.current && event.currentTarget.matches(':focus-visible')) peek()
            }}
            onClick={() => setOpen((now) => (now === 'pinned' ? false : 'pinned'))}
          >
            <img {...LOGO} alt="" />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                id={id}
                className="flowgen-panel"
                role="dialog"
                aria-labelledby={`${id}-title`}
                aria-describedby={`${id}-text`}
                initial={hidden}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ ...hidden, transition: { duration: 0.2 } }}
                transition={{ duration: 0.42, ease: EASE }}
              >
                <a
                  className="flowgen-logo"
                  href={SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="flowgen.labs website (opens in a new tab)"
                >
                  <img {...LOGO} alt="" />
                </a>
                <button type="button" className="flowgen-close" aria-label="Close" onClick={close}>
                  <X size={15} aria-hidden="true" />
                </button>
                <strong className="flowgen-title" id={`${id}-title`}>Made with flowgen.labs</strong>
                <p className="flowgen-text" id={`${id}-text`}>
                  We create beautiful digital invitations, websites and intelligent digital experiences.
                </p>
                <a
                  className="flowgen-cta"
                  href={CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Create Your Invitation (opens in a new tab)"
                >
                  Create Your Invitation <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
