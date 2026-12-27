import { useEffect, useRef } from 'react'
import { gsap, reducedMotion } from '../lib/motion'

/*
  Section heading that starts condensed and stretches to full width as it scrolls in,
  using the typeface's real width axis. Each line is sized to fill its container.
*/
export default function Stretch({ lines, as: Tag = 'h2', className = '' }) {
  const root = useRef()
  useEffect(() => {
    const el = root.current
    const rows = [...el.children]
    const fit = () => {
      const w = el.clientWidth
      rows.forEach((r) => {
        r.style.setProperty('--wd', 150)
        r.style.fontSize = '100px'
        const cap = innerWidth < 700 ? 0.24 : 0.2
        r.style.fontSize = Math.min((w / r.firstChild.offsetWidth) * 99, innerWidth * cap) + 'px'
      })
    }
    fit()
    let tweens = []
    let last = innerWidth
    const build = () => {
      if (reducedMotion) return
      tweens.forEach((t) => (t.scrollTrigger?.kill(), t.kill()))
      tweens = rows.map((r, i) =>
        gsap.fromTo(
          r,
          { '--wd': 50 },
          { '--wd': 150, ease: 'power2.out', scrollTrigger: { trigger: el, start: `top ${95 - i * 8}%`, end: `top ${40 - i * 8}%`, scrub: 0.4 } },
        ),
      )
    }
    build()
    const refit = () => {
      fit()
      build()
    }
    document.fonts?.ready.then(refit)
    const onResize = () => {
      if (innerWidth === last) return
      last = innerWidth
      refit()
    }
    addEventListener('resize', onResize)
    return () => {
      removeEventListener('resize', onResize)
      tweens.forEach((t) => (t.scrollTrigger?.kill(), t.kill()))
    }
  }, [])
  return (
    <Tag className={`stretch ${className}`} ref={root} aria-label={lines.join(' ')}>
      {lines.map((l) => (
        <span className="stretch-row" key={l} aria-hidden="true">
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  )
}
