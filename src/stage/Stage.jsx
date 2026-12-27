import { useEffect, useRef } from 'react'
import { createStage, state } from './chips'
import { gsap, reducedMotion } from '../lib/motion'

/*
  Fixed backdrop: coloured grounds that wipe over each other, with the chip canvas on top.
  Only the reel and contact sections are transparent; the loop sleeps when both are off screen.
*/
export default function Stage({ onReady }) {
  const canvas = useRef()
  const root = useRef()

  useEffect(() => {
    let stage
    let dead = false
    let clean = () => {}
    const visible = new Set()

    const boot = async () => {
      // the name is drawn into a texture, so the display face has to exist first
      await Promise.race([
        Promise.all([
          document.fonts?.load('900 extra-expanded 100px Anybody', 'SARIB'),
          document.fonts?.load('900 extra-condensed 100px Anybody', 'SARIB'),
        ]).catch(() => {}),
        new Promise((r) => setTimeout(r, 3000)),
      ])
      if (dead) return
      try {
        stage = createStage(canvas.current, { reduced: reducedMotion })
      } catch {
        document.documentElement.classList.add('no-gl') // the DOM heading takes over
        onReady()
        return
      }
      const nameRect = () => {
        const el = document.querySelector('.hero-name')
        return { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight }
      }
      stage.layout(nameRect())
      let lastW = innerWidth
      let timer
      const onResize = () => {
        // ignore the height-only resizes mobile browsers fire while scrolling
        if (innerWidth === lastW && matchMedia('(pointer: coarse)').matches) return
        lastW = innerWidth
        clearTimeout(timer)
        timer = setTimeout(() => stage.layout(nameRect()), 120)
      }
      addEventListener('resize', onResize)

      const io = new IntersectionObserver((es) => {
        es.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)))
        state.contact = visible.has('contact') && !visible.has('top')
        root.current?.classList.toggle('is-contact', state.contact)
      })
      ;['top', 'contact'].forEach((id) => io.observe(document.getElementById(id)))

      // ride along with whichever section is showing, so chips and copy leave together
      const reel = document.getElementById('top')
      const contact = document.getElementById('contact')
      const tick = (_, ms) => {
        if (!visible.size) return
        const y = state.contact ? contact.getBoundingClientRect().top : Math.min(0, reel.getBoundingClientRect().bottom - innerHeight)
        root.current.style.transform = `translate3d(0, ${y}px, 0)`
        stage.render(Math.min(0.05, ms / 1000))
      }
      gsap.ticker.add(tick)
      stage.render(0)
      onReady()
      clean = () => {
        gsap.ticker.remove(tick)
        removeEventListener('resize', onResize)
        clearTimeout(timer)
        io.disconnect()
        stage.dispose()
      }
    }
    boot()
    return () => {
      dead = true
      clean()
    }
  }, [onReady])

  return (
    <div className="stage" ref={root} aria-hidden="true">
      <div className="ground ground-blue" />
      <div className="ground ground-pink">
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="ground ground-sun" />
      <div className="ground ground-contact" />
      <canvas ref={canvas} />
    </div>
  )
}
