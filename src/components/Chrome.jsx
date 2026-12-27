import { useEffect, useRef, useState } from 'react'
import { sections } from '../data/content'
import { scrollToId } from '../lib/motion'

const NAV = sections.filter((s) => ['about', 'experience', 'work', 'contact'].includes(s.id))
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

// Floating bar: name, section links, command menu. Its lower edge is the scroll progress.
export default function Chrome({ onOpenPalette }) {
  const bar = useRef()
  const [active, setActive] = useState('top')

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), {
      rootMargin: '-45% 0px -50% 0px',
    })
    sections.forEach((s) => io.observe(document.getElementById(s.id)))
    return () => {
      removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  return (
    <header className="bar">
      <button className="bar-brand" onClick={() => scrollToId('top')}>
        Sarib Azim
      </button>
      <nav aria-label="Sections">
        {NAV.map((s) => (
          <button key={s.id} className={active === s.id ? 'is-on' : ''} aria-current={active === s.id || undefined} onClick={() => scrollToId(s.id)}>
            {s.label}
          </button>
        ))}
      </nav>
      <button className="bar-menu" onClick={onOpenPalette} aria-label="Open command menu">
        Menu <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>
      <span className="bar-progress" ref={bar} aria-hidden="true" />
    </header>
  )
}
