import { useEffect, useRef } from 'react'
import { experience } from '../data/content'
import Stretch from '../components/Stretch'
import { gsap } from '../lib/motion'

// Full-width cards that stack: each new one slides over while the last shrinks back.
export default function Experience() {
  const root = useRef()
  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(min-width: 961px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.job')
      cards.slice(0, -1).forEach((c, i) =>
        gsap.to(c.firstChild, {
          scale: 0.9,
          rotate: i % 2 ? 2 : -2,
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 90px', scrub: true },
        }),
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="experience" id="experience" ref={root}>
      <Stretch lines={['Experience']} />
      <ol className="jobs">
        {experience.map((job, i) => (
          <li className="job" key={job.period + job.role}>
            <article className={`job-card job-${i}`}>
              <header>
                <p className="job-period">{job.period}</p>
                <h3>{job.role}</h3>
                <p className="job-org">{job.org}</p>
              </header>
              <div className="job-body">
                <p className="job-summary">{job.summary}</p>
                <ul>
                  {job.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <p className="stack">{job.stack.join(', ')}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}
