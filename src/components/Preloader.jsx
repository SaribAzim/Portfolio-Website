import { useEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/motion'

const WORDS = ['Train', 'Deploy', 'Scale']

// Three words punch through on coloured cards, then the last card splits open.
export default function Preloader({ ready, onDone }) {
  const root = useRef()
  const [gone, setGone] = useState(reducedMotion)
  const [played, setPlayed] = useState(reducedMotion)

  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => setPlayed(true) })
      gsap.utils.toArray('.pre-card').forEach((card, i) => {
        const at = i * 0.42
        if (i) tl.fromTo(card, { yPercent: 100 }, { yPercent: 0, duration: 0.42, ease: 'expo.inOut' }, at - 0.1)
        tl.fromTo(
          card.firstChild,
          { '--wd': 50, scale: 0.7 },
          { '--wd': 150, scale: 1, duration: 0.6, ease: 'expo.out' },
          at + 0.08,
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!ready || !played) return
    if (reducedMotion) {
      onDone()
      return
    }
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: () => setGone(true) })
        .set('.pre-card', { autoAlpha: 0 })
        .set('.pre-doors', { autoAlpha: 1 })
        .add(onDone, 0.1)
        .to('.pre-doors i', { scaleY: 0, duration: 0.75, ease: 'expo.inOut', stagger: { each: 0.05, from: 'center' } }, 0)
    }, root)
    return () => ctx.kill()
  }, [ready, played, onDone])

  if (gone) return null
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="pre-doors">
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      {WORDS.map((w) => (
        <div className="pre-card" key={w}>
          <span>{w}</span>
        </div>
      ))}
    </div>
  )
}
