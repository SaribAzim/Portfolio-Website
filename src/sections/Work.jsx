import { useEffect, useRef } from 'react'
import { projects } from '../data/content'
import Stretch from '../components/Stretch'
import { gsap, scrollToY } from '../lib/motion'
import MeterFigure from '../figures/MeterFigure'
import AutoscaleSim from '../figures/AutoscaleSim'
import VramBar from '../figures/VramBar'
import VoiceWave from '../figures/VoiceWave'
import FusionDiagram from '../figures/FusionDiagram'
import WerBars from '../figures/WerBars'

const FIGS = { MeterFigure, AutoscaleSim, VramBar, VoiceWave, FusionDiagram, WerBars }
const N = projects.length
const TOTAL = N - 1 + 0.35

// How each project arrives: [closed, open] clip-paths with matching point counts.
const WIPES = [
  null,
  ['circle(0% at 78% 50%)', 'circle(120% at 78% 50%)'],
  ['polygon(0% 100%, 100% 100%, 100% 100%, 0% 130%)', 'polygon(0% -30%, 100% 0%, 100% 100%, 0% 130%)'],
  ['inset(50% 0% 50% 0%)', 'inset(0% 0% 0% 0%)'],
  ['polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)', 'polygon(50% -60%, 160% 50%, 50% 160%, -60% 50%)'],
  ['polygon(100% 0%, 100% 0%, 100% 100%, 140% 100%)', 'polygon(-40% 0%, 100% 0%, 100% 100%, 0% 100%)'],
]

export default function Work() {
  const root = useRef()
  const view = useRef()

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(min-width: 961px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
      const el = view.current
      const panels = gsap.utils.toArray('.proj')
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      })
      panels.forEach((p, i) => {
        if (!i) return
        const at = i - 0.55
        tl.fromTo(p, { clipPath: WIPES[i][0] }, { clipPath: WIPES[i][1], duration: 0.5, ease: 'power2.inOut' }, at)
          .fromTo(p.querySelector('.proj-title'), { '--wd': 50 }, { '--wd': 125, duration: 0.45, ease: 'power3.out' }, at + 0.1)
          .fromTo(p.querySelector('.proj-fig'), { y: 160, rotate: 7 }, { y: 0, rotate: 0, duration: 0.45, ease: 'power3.out' }, at + 0.1)
          .to(panels[i - 1].firstChild, { scale: 0.92, duration: 0.5 }, at)
      })
      tl.to({}, { duration: 0.35 }, N - 1)

      const go = (i) => {
        const top = el.getBoundingClientRect().top + scrollY
        scrollToY(top + (i / TOTAL) * (el.offsetHeight - innerHeight))
      }
      const onFocusProject = (e) => go(projects.findIndex((p) => p.id === e.detail))
      // tabbing into a covered panel brings that panel forward
      const onFocusIn = (e) => {
        const i = panels.findIndex((p) => p.contains(e.target))
        if (i >= 0 && e.target.matches(':focus-visible') && Math.abs(tl.time() - i) > 0.4) go(i)
      }
      addEventListener('focus-project', onFocusProject)
      el.addEventListener('focusin', onFocusIn)
      return () => {
        removeEventListener('focus-project', onFocusProject)
        el.removeEventListener('focusin', onFocusIn)
      }
    })
    mm.add('(max-width: 960px), (max-height: 599px), (prefers-reduced-motion: reduce)', () => {
      const f = (e) => document.getElementById('proj-' + e.detail)?.scrollIntoView({ behavior: 'smooth' })
      addEventListener('focus-project', f)
      return () => removeEventListener('focus-project', f)
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="work" id="work" ref={root}>
      <div className="work-head">
        <Stretch lines={['Selected', 'work']} />
        <p>Six systems. Every figure is live, so poke at them.</p>
      </div>
      <div className="work-run" ref={view} style={{ '--run': TOTAL }}>
        <div className="work-view">
          {projects.map((p, i) => {
            const Fig = FIGS[p.fig]
            return (
              <article className={`proj proj-${i}`} id={'proj-' + p.id} key={p.id}>
                <div className="proj-in">
                  <div className="proj-text">
                    <h3 className="proj-title" style={{ '--len': Math.max(...p.title.split(' ').map((w) => w.length)) }}>{p.title}</h3>
                    <p className="proj-kicker">{p.kicker}</p>
                    <p className="proj-blurb">{p.blurb}</p>
                    <ul className="proj-points">
                      {p.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <p className="stack">{p.stack.join(', ')}</p>
                    {p.isPrivate && <p className="proj-private">Private client project</p>}
                    {p.link && (
                      <a className="btn proj-link" href={p.link} target="_blank" rel="noreferrer">
                        View the code
                      </a>
                    )}
                  </div>
                  <figure className="proj-fig">
                    <div className="fig-frame">
                      <Fig />
                    </div>
                    <figcaption>{p.caption}</figcaption>
                  </figure>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
