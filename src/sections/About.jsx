import { useEffect, useRef } from 'react'
import { about, profile } from '../data/content'
import { gsap, reducedMotion } from '../lib/motion'

// phrases in the lede that get a highlighter swipe
const MARKS = { 'the model': 'hot', 'the pipeline': 'blue', 'the infrastructure': 'pink' }
const parts = about.lede.split(new RegExp(`(${Object.keys(MARKS).join('|')})`))

export default function About() {
  const root = useRef()
  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.lede-word',
        { opacity: 0.18 },
        { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.lede', start: 'top 80%', end: 'bottom 55%', scrub: true } },
      )
      gsap.utils.toArray('.mark').forEach((m) =>
        gsap.fromTo(m, { '--sweep': 0 }, { '--sweep': 1, duration: 0.7, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 62%', toggleActions: 'play none none reverse' } }),
      )
    }, root)
    return () => ctx.revert()
  }, [])

  const words = (t, k) =>
    t.split(/(\s+)/).map((w, i) => (w.trim() ? <span className="lede-word" key={k + '-' + i}>{w}</span> : w))

  return (
    <section className="about" id="about" ref={root}>
      <h2 className="sr-only">About</h2>
      <p className="lede">
        {parts.map((p, i) => (MARKS[p] ? <span className={`mark mark-${MARKS[p]}`} key={i}>{words(p, i)}</span> : words(p, i)))}
      </p>
      <div className="about-body">
        {about.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="about-place">Based in {profile.location}.</p>
      </div>
    </section>
  )
}
