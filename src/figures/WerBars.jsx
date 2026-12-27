import { useEffect, useRef, useState } from 'react'
import useInView from '../lib/useInView'

const METRICS = [
  { k: 'WER', before: 50, after: 21 },
  { k: 'CER', before: 42, after: 21 },
]

// illustrative only: what a ~50% vs ~21% WER transcript feels like
const REF = 'the model scales out when consumer lag crosses the threshold'
const BEFORE = 'the muddle sails our win consumer lack crosses this read hold'
const AFTER = 'the model scales out when consumer lag crosses the threshold'

export default function WerBars() {
  const root = useRef()
  const inView = useInView(root)
  const [tuned, setTuned] = useState(true)
  const [typed, setTyped] = useState('')
  const target = tuned ? AFTER : BEFORE

  useEffect(() => {
    if (!inView) return
    setTyped('')
    let i = 0
    const id = setInterval(() => {
      i++
      setTyped(target.slice(0, i))
      if (i >= target.length) clearInterval(id)
    }, 28)
    return () => clearInterval(id)
  }, [target, inView])

  const refWords = REF.split(' ')
  return (
    <div className="wer" ref={root}>
      <div className="wer-bars">
        {METRICS.map((m) => (
          <div className="wer-row" key={m.k}>
            <span className="mono wer-k">{m.k}</span>
            <div className="wer-track">
              <span className={`wer-bar before ${inView ? 'in' : ''}`} style={{ '--w': m.before + '%' }}>
                <em className="mono">~{m.before}%</em>
              </span>
              <span className={`wer-bar after ${inView ? 'in' : ''}`} style={{ '--w': m.after + '%' }}>
                <em className="mono">{m.after}%</em>
              </span>
            </div>
          </div>
        ))}
        <div className="wer-legend mono muted">
          <span><i className="before" /> base Whisper</span>
          <span><i className="after" /> fine tuned</span>
        </div>
      </div>

      <div className="wer-transcript">
        <div className="wer-switch" role="tablist">
          <button role="tab" aria-selected={!tuned} className={!tuned ? 'is-on' : ''} onClick={() => setTuned(false)}>
            base
          </button>
          <button role="tab" aria-selected={tuned} className={tuned ? 'is-on' : ''} onClick={() => setTuned(true)}>
            fine tuned
          </button>
        </div>
        <p className="wer-text">
          {typed.split(' ').map((w, i, arr) => {
            const done = i < arr.length - 1 || typed.length === target.length
            const wrong = done && w !== refWords[i]
            return (
              <span key={i} className={wrong ? 'wrong' : ''}>
                {w}
                {i < arr.length - 1 ? ' ' : ''}
              </span>
            )
          })}
          <span className="caret" />
        </p>
        <p className="mono muted wer-note">illustrative transcript · errors struck through</p>
      </div>
    </div>
  )
}
