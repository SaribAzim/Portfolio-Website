import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis = null

export function startSmoothScroll() {
  if (reducedMotion || lenis) return lenis
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3.2), smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function scrollToId(id) {
  const el = id === 'top' ? 0 : document.getElementById(id)
  if (el === null) return
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 })
  else if (el === 0) window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  else el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
}

export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 })
  else window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' })
}

export function lockScroll(on) {
  if (!lenis) {
    document.documentElement.style.overflow = on ? 'hidden' : ''
    return
  }
  on ? lenis.stop() : lenis.start()
}

export { gsap, ScrollTrigger }
