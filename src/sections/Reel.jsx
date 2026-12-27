import { useEffect, useRef } from 'react'
import { profile, reel } from '../data/content'
import { gsap, reducedMotion, scrollToId } from '../lib/motion'
import { state } from '../stage/chips'

// Sticky opening sequence. One scrubbed timeline drives the grounds, the chips and the copy.
export default function Reel({ intro }) {
  const root = useRef()

  useEffect(() => {
    const all = (q) => document.querySelectorAll(q) // grounds live outside this section
    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray('.scene')
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: reducedMotion ? true : 0.5 },
      })
      const enter = (el, at) =>
        tl
          .set(el, { visibility: 'visible' }, at)
          .fromTo(el.querySelector('.scene-big'), { '--wd': 50, yPercent: 105 }, { '--wd': 150, yPercent: 0, duration: 0.5, ease: 'expo.out' }, at)
          .fromTo(el.querySelector('.scene-copy'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, at + 0.15)
      const leave = (el, at) =>
        tl
          .to(el.querySelector('.scene-big'), { yPercent: -110, duration: 0.3, ease: 'power3.in' }, at)
          .to(el.querySelector('.scene-copy'), { y: -40, opacity: 0, duration: 0.2 }, at)
          .set(el, { visibility: 'hidden' }, at + 0.3)

      // hero -> streams
      tl.to(state, { exit: 1, duration: 0.7 }, 0.1)
        .to('.hero-foot', { yPercent: 60, opacity: 0, duration: 0.3 }, 0.1)
        .set('.hero-foot', { visibility: 'hidden' }, 0.4)
        .fromTo(all('.ground-blue'), { clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(125% at 50% 100%)', duration: 0.7, ease: 'power2.inOut' }, 0.3)
        .to(state, { phase: 1, duration: 0.9 }, 0.15)
      enter(scenes[0], 0.75)

      // streams -> loose block -> packed block
      leave(scenes[0], 1.7)
      tl.fromTo(all('.ground-pink i'), { scaleY: 0 }, { scaleY: 1, duration: 0.45, stagger: 0.05, ease: 'power3.inOut' }, 1.7).to(state, { phase: 2, duration: 0.8 }, 1.7)
      enter(scenes[1], 2.25)
      tl.to(state, { phase: 3, duration: 0.7, ease: 'power2.inOut' }, 2.65)

      // packed block -> coverage map
      leave(scenes[1], 3.55)
      tl.fromTo(
        all('.ground-sun'),
        { clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 140% 100%)' },
        { clipPath: 'polygon(-40% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 0.7, ease: 'power2.inOut' },
        3.55,
      ).to(state, { phase: 4, duration: 0.9 }, 3.55)
      enter(scenes[2], 4.1)
      tl.to({}, { duration: 0.5 }, 4.7)
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!intro) return
    if (reducedMotion) {
      state.reveal = 1
      return
    }
    const t = gsap.to(state, { reveal: 1, duration: 1.7, ease: 'power2.out' })
    const f = gsap.fromTo('.hero-foot > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, delay: 0.6, ease: 'expo.out' })
    return () => {
      t.kill()
      f.kill()
    }
  }, [intro])

  return (
    <section className="reel" id="top" ref={root}>
      <div className="reel-view">
        <h1 className="hero-name">
          <span>Syed</span> <span>Sarib</span> <span>Azim</span>
        </h1>
        <div className="hero-foot">
          <p>
            <strong>{profile.role}.</strong> I build machine learning systems, from training to deployment.
          </p>
          <div className="hero-actions">
            <button className="btn" onClick={() => scrollToId('work')}>
              See the work
            </button>
            <button className="btn btn-line" onClick={() => scrollToId('contact')}>
              Get in touch
            </button>
            <a className="btn btn-line" href={import.meta.env.BASE_URL + profile.resume} download>
              Download resume
            </a>
          </div>
        </div>
        {reel.map((s, i) => (
          <div className={`scene scene-${i}`} key={s.big}>
            <div className="scene-mask">
              <p className="scene-big">{s.big}</p>
            </div>
            <div className="scene-copy">
              <h2>{s.title}</h2>
              <p>{s.note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
