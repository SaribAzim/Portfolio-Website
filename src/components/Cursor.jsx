import { useEffect, useRef } from 'react'

// The native pointer stays. A label tags along only over things that do something special.
export default function Cursor() {
  const el = useRef()
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const pos = { x: 0, y: 0 }
    const lag = { x: 0, y: 0 }
    let raf = 0
    const tick = () => {
      lag.x += (pos.x - lag.x) * 0.2
      lag.y += (pos.y - lag.y) * 0.2
      const tilt = Math.max(-18, Math.min(18, (pos.x - lag.x) * 0.25))
      el.current.style.transform = `translate3d(${lag.x + 16}px, ${lag.y + 16}px, 0) rotate(${tilt}deg)`
      raf = el.current.dataset.on ? requestAnimationFrame(tick) : 0
    }
    const move = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      const word = e.target.closest?.('[data-cursor]')?.getAttribute('data-cursor')
      if (word) {
        el.current.firstChild.textContent = word
        if (!el.current.dataset.on) {
          lag.x = pos.x
          lag.y = pos.y
        }
        el.current.dataset.on = '1'
        if (!raf) raf = requestAnimationFrame(tick)
      } else delete el.current.dataset.on
    }
    const hide = () => delete el.current?.dataset.on
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', hide, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      removeEventListener('scroll', hide)
    }
  }, [])
  return (
    <div className="cursor" ref={el} aria-hidden="true">
      <span />
    </div>
  )
}
