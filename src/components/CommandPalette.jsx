import { useEffect, useMemo, useRef, useState } from 'react'
import { sections, profile, projects } from '../data/content'
import { scrollToId, lockScroll } from '../lib/motion'

export default function CommandPalette({ open, setOpen, toast }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef()

  const commands = useMemo(
    () => [
      ...sections.map((s) => ({ group: 'Go to', label: s.label, hint: '', run: () => scrollToId(s.id) })),
      ...projects.map((p) => ({
        group: 'Work',
        label: p.title,
        hint: p.kicker.split('·')[0].trim(),
        run: () => {
          scrollToId('work')
          setTimeout(() => window.dispatchEvent(new CustomEvent('focus-project', { detail: p.id })), 900)
        },
      })),
      {
        group: 'Actions',
        label: 'Copy email address',
        hint: profile.email,
        run: () => navigator.clipboard?.writeText(profile.email).then(() => toast('Email copied to clipboard')),
      },
      {
        group: 'Actions',
        label: 'Download resume',
        hint: 'PDF',
        run: () => Object.assign(document.createElement('a'), { href: import.meta.env.BASE_URL + profile.resume, download: '' }).click(),
      },
      { group: 'Actions', label: 'Open GitHub', hint: 'SaribAzim', run: () => window.open(profile.github, '_blank', 'noopener') },
      { group: 'Actions', label: 'Open LinkedIn', hint: 'in/sarib-azim', run: () => window.open(profile.linkedin, '_blank', 'noopener') },
    ],
    [toast],
  )

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return commands
    return commands.filter((c) => (c.label + ' ' + c.hint + ' ' + c.group).toLowerCase().includes(s))
  }, [q, commands])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  useEffect(() => {
    lockScroll(open)
    if (open) {
      setQ('')
      setI(0)
      requestAnimationFrame(() => input.current?.focus())
    }
  }, [open])

  useEffect(() => setI(0), [q])

  const run = (c) => {
    setOpen(false)
    setTimeout(c.run, 60)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setI((v) => Math.min(list.length - 1, v + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setI((v) => Math.max(0, v - 1))
    } else if (e.key === 'Enter' && list[i]) run(list[i])
  }

  if (!open) return null
  let lastGroup = ''
  return (
    <div className="palette-backdrop" onMouseDown={() => setOpen(false)}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <span className="muted">›</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section, a project, or copy my email…"
            aria-label="Search commands"
          />
          <kbd >esc</kbd>
        </div>
        <ul className="palette-list" role="listbox">
          {list.length === 0 && <li className="palette-empty">no match — try “kafka” or “email”</li>}
          {list.map((c, idx) => {
            const head = c.group !== lastGroup ? (lastGroup = c.group) : null
            return (
              <li key={c.group + c.label}>
                {head && <div className="palette-group">{head}</div>}
                <button
                  className={`palette-item ${idx === i ? 'is-active' : ''}`}
                  onMouseEnter={() => setI(idx)}
                  onClick={() => run(c)}
                  role="option"
                  aria-selected={idx === i}
                >
                  <span>{c.label}</span>
                  <span className="muted">{c.hint}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="palette-foot muted">
          <span>↑↓ move</span>
          <span>↵ run</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  )
}
