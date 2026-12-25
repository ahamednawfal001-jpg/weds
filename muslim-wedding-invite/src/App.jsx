import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import weddingMark from './assets/WhatsApp Image 2026-12-22 at 8.43.14 AM.jpeg'
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Moon,
} from 'lucide-react'
import { wedding } from './weddingData'
import OpeningInvitation from './components/OpeningInvitation/OpeningInvitation'
import FlowgenBadge from './components/FlowgenBadge'
import MusicControl from './components/MusicControl/MusicControl'
import { playMusic } from './components/MusicControl/weddingMusic'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

const HERO_IMAGE = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2200&q=90'
const INITIALS = `${wedding.couple.groom[0]} & ${wedding.couple.bride[0]}`

function Countdown() {
  const [remaining, setRemaining] = useState(() => getRemaining())
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getRemaining()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="countdown" aria-label="Time remaining until the wedding">
      {Object.entries(remaining).map(([label, value]) => (
        <div className="countdown-unit" key={label}>
          <motion.span
            className="countdown-value"
            key={`${label}-${value}`}
            initial={reducedMotion ? false : { opacity: 0.55, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            aria-live="off"
          >
            {String(value).padStart(2, '0')}
          </motion.span>
          <span className="countdown-label">{label}</span>
        </div>
      ))}
    </div>
  )
}

function getRemaining() {
  const difference = Math.max(0, new Date(wedding.date.iso).getTime() - Date.now())
  const days = Math.floor(difference / 86_400_000)
  const hours = Math.floor((difference % 86_400_000) / 3_600_000)
  const minutes = Math.floor((difference % 3_600_000) / 60_000)
  const seconds = Math.floor((difference % 60_000) / 1000)
  return { days, hours, minutes, seconds }
}

function SectionHeading({ eyebrow, title, arabic, align = 'center' }) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      className={`section-heading align-${align}`}
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {arabic && <span className="heading-arabic" lang="ar" dir="rtl">{arabic}</span>}
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <span className="heading-ornament" aria-hidden="true"><i />✦<i /></span>
    </motion.div>
  )
}

function EventCard({ event, index }) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.article
      className="event-card"
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reducedMotion ? 0 : 0.7, delay: reducedMotion ? 0 : index * 0.13, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="event-index">0{index + 1}</span>
      <span className="event-symbol" aria-hidden="true"><Moon size={21} strokeWidth={1} /></span>
      <span className="event-arabic" lang="ar" dir="rtl">{event.arabic}</span>
      <h3>{event.name}</h3>
      <span className="event-divider" />
      <div className="event-details">
        <p><CalendarDays size={15} />{event.date}</p>
        <p><Clock3 size={15} />{event.time}</p>
        <p><MapPin size={15} />{event.venue}</p>
      </div>
      <a
        className="event-directions"
        href={event.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`}
        target="_blank"
        rel="noreferrer"
      >View location <ArrowUpRight size={14} /></a>
    </motion.article>
  )
}

function App() {
  const [isOpened, setIsOpened] = useState(false)
  const [isAnimationComplete, setIsAnimationComplete] = useState(false)
  const mainRef = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!isAnimationComplete || reducedMotion || window.matchMedia('(max-width: 680px)').matches) return undefined

    const context = gsap.context(() => {
      gsap.utils.toArray('[data-parallax]').forEach((element) => {
        gsap.fromTo(element, { yPercent: -7 }, {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })
      })
    }, mainRef)

    return () => context.revert()
  }, [isAnimationComplete, reducedMotion])

  useEffect(() => {
    document.title = `${wedding.couple.groom} & ${wedding.couple.bride} | A Wedding Invitation`
    const description = `${wedding.couple.groom} and ${wedding.couple.bride} invite you to celebrate their wedding at ${wedding.venue.name}.`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
  }, [])

  // Fetch the hero photo while the cover is on screen, so the site is ready when it opens
  useEffect(() => {
    new Image().src = HERO_IMAGE
  }, [])

  // A reload starts again at the closed cover, so don't let the browser jump to an old position
  useEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  return (
    <>
      <OpeningInvitation
        initials={INITIALS}
        names={`${wedding.couple.groom} & ${wedding.couple.bride}`}
        introduction={wedding.invitationLine}
        date={`${wedding.date.label} · ${new Date(wedding.date.iso).getFullYear()}`}
        isOpened={isOpened}
        isAnimationComplete={isAnimationComplete}
        onOpen={() => {
          playMusic()
          setIsOpened(true)
        }}
        onAnimationComplete={() => setIsAnimationComplete(true)}
      />

      {/* Added below the open card once it is at rest. Only the guest's own scrolling goes there. */}
      <AnimatePresence>
        {isAnimationComplete && (
          <motion.div
            className="invitation-site min-h-screen"
            key="invitation"
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: reducedMotion ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <main ref={mainRef}>
              <section className="hero-section" id="home">
                <div className="hero-image-wrap">
                  <img
                    className="hero-image"
                    data-parallax
                    src={HERO_IMAGE}
                    alt="A candlelit garden wedding reception beneath the evening sky"
                    fetchPriority="high"
                  />
                </div>
                <div className="hero-shade" />
                <div className="gold-particles" aria-hidden="true">
                  {Array.from({ length: 14 }, (_, index) => (
                    <i
                      key={index}
                      style={{
                        left: `${(index * 37) % 94}%`,
                        top: `${(index * 53) % 88}%`,
                        animationDelay: `${(index % 6) * -0.8}s`,
                        '--particle-size': `${(index % 3) + 2}px`,
                      }}
                    />
                  ))}
                </div>
                <div className="hero-arch" aria-hidden="true"><div /></div>
                <div className="hero-content">
                  <motion.span
                    className="hero-bismillah"
                    lang="ar"
                    dir="rtl"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: reducedMotion ? 0 : 0.35, duration: 0.8 }}
                  >بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</motion.span>
                  <span className="hero-overline">{wedding.invitationLine}</span>
                  <motion.h1
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: reducedMotion ? 0 : 0.55, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {wedding.couple.groom}<span className="ampersand">&</span>{wedding.couple.bride}
                  </motion.h1>
                  <span className="hero-date">{wedding.date.label}<span>·</span>{wedding.date.year}</span>
                  <a className="hero-scroll" href="#introduction"><span>Discover our day</span><ArrowDown size={16} /></a>
                </div>
                <span className="hero-side-note">IN THE NAME OF LOVE & MERCY</span>
                <span className="hero-photo-caption">A NEW CHAPTER, WRITTEN TOGETHER</span>
              </section>

              <section className="intro-section" id="introduction">
                <div className="intro-pattern" aria-hidden="true" />
                <div className="intro-spark intro-spark-one" aria-hidden="true">✧</div>
                <div className="intro-spark intro-spark-two" aria-hidden="true">✦</div>
                <motion.div
                  className="intro-content"
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: reducedMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="intro-arabic" lang="ar" dir="rtl">وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا</span>
                  <span className="intro-translation">“And among His signs is that He created for you spouses from among yourselves.”</span>
                  <span className="intro-reference">QURAN · SURAH AR-RUM 30:21</span>
                  <div className="intro-rule"><i />✦<i /></div>
                  <p>{wedding.invitationLine}. With grateful hearts, our families invite you to witness the beginning of our life together.</p>
                  <strong>{wedding.couple.groom} & {wedding.couple.bride}</strong>
                </motion.div>
              </section>

              <section className="events-section" id="events">
                <div className="section-shell">
                  <SectionHeading eyebrow="A day in two chapters" title="The celebration" arabic="أفراحنا" />
                  <div className={`event-grid ${wedding.events.length === 1 ? 'single-event' : ''}`}>
                    {wedding.events.map((event, index) => <EventCard key={event.name} event={event} index={index} />)}
                  </div>
                  <motion.div
                    className="countdown-block"
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    initial={reducedMotion ? false : { opacity: 0, y: 22 }}
                    transition={{ duration: reducedMotion ? 0 : 0.7 }}
                  >
                    <span className="eyebrow">UNTIL WE SAY “I DO”</span>
                    <Countdown />
                  </motion.div>
                </div>
              </section>

              <motion.footer
                className="site-footer"
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: reducedMotion ? 0 : 0.7 }}
              >
                <span className="footer-bismillah" lang="ar" dir="rtl">الْحَمْدُ لِلَّهِ</span>
                <span className="footer-blessing">May Allah bless this union with love, patience, and a lifetime of barakah.</span>
                <span className="footer-thanks">Thank you for being part of our story.</span>
                <span className="footer-monogram">
                  <img src={weddingMark} alt={`${wedding.couple.groom} and ${wedding.couple.bride} wedding emblem`} />
                </span>
                <span className="footer-date">{wedding.date.label} · {wedding.date.year}</span>
                <span className="footer-copyright">MADE WITH LOVE & GRATITUDE</span>
              </motion.footer>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {isAnimationComplete && <FlowgenBadge />}
      <MusicControl visible={isOpened} />
    </>
  )
}

export default App