import { useEffect, useRef } from 'react'
import useInView from '../lib/useInView'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/motion'

// Endless strip of words. Scrolling the page speeds it up and leans the type into the motion.
export default function Tape({ items, dir = 1, className = '' }) {
  const root = useRef()
  const track = useRef()
  const inView = useInView(root)
  useEffect(() => {
    if (reducedMotion || !inView) return
    const half = track.current.scrollWidth / 2
    let x = dir > 0 ? 0 : -half
    let v = 0
    const probe = ScrollTrigger.create({})
    const tick = (_, ms) => {
      v += (gsap.utils.clamp(-2500, 2500, probe.getVelocity()) - v) * 0.08
      x -= dir * (70 + Math.abs(v) * 0.35) * Math.min(0.05, ms / 1000)
      x = gsap.utils.wrap(-half, 0, x)
      track.current.style.transform = `translate3d(${x}px,0,0) skewX(${v * -0.006 * dir}deg)`
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      probe.kill()
    }
  }, [inView, dir])
  return (
    <div className={`tape ${className}`} ref={root} aria-hidden="true">
      <div className="tape-track" ref={track}>
        {[0, 1].map((k) => items.map((t) => <span key={k + t}>{t}</span>))}
      </div>
    </div>
  )
}
