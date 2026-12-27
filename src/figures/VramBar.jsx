import { useMemo, useRef, useState } from 'react'
import useCanvas from '../lib/useCanvas'

// Memory budget for Llama 3.1 8B at different weight precisions, against an 8 GB card.
const MODES = [
  { id: 'fp16', label: 'fp16', bits: 16, weights: 16.1, levels: 0 },
  { id: 'int8', label: 'int8', bits: 8, weights: 8.5, levels: 256 },
  { id: 'gptq4', label: 'GPTQ 4 bit · packed', bits: 4, weights: 4.7, levels: 16 },
]
const KV = 1.0
const RUNTIME = 0.8
const CARD = 8
const SCALE = 18

export default function VramBar() {
  const [mode, setMode] = useState(2)
  const m = MODES[mode]
  const total = m.weights + KV + RUNTIME
  const fits = total <= CARD

  // a 24x12 patch of "weights" drawn at the current quantisation
  const weights = useMemo(() => {
    let s = 3
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: 24 * 12 }, (_, i) => {
      const x = i % 24
      const y = Math.floor(i / 24)
      return 0.5 + 0.32 * Math.sin(x * 0.45 + y * 0.2) * Math.cos(y * 0.5) + (r() - 0.5) * 0.3
    })
  }, [])
  const shown = useRef(weights.map((v) => v))

  const ref = useCanvas((ctx, { w, h, dt }) => {
    ctx.clearRect(0, 0, w, h)
    const cols = 24
    const rows = 12
    const cw = w / cols
    const ch = h / rows
    weights.forEach((v, i) => {
      const lv = m.levels ? Math.round(Math.min(1, Math.max(0, v)) * (m.levels - 1)) / (m.levels - 1) : v
      shown.current[i] += (lv - shown.current[i]) * Math.min(1, dt * 8 || 1)
      const t = Math.min(1, Math.max(0, shown.current[i]))
      // pale -> blue -> ink ramp
      const c = t < 0.5 ? mix([236, 238, 255], [27, 52, 255], t * 2) : mix([27, 52, 255], [16, 12, 20], (t - 0.5) * 2)
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`
      ctx.fillRect((i % cols) * cw, Math.floor(i / cols) * ch, cw - 1, ch - 1)
    })
  })

  return (
    <div className="vram">
      <div className="vram-modes" role="tablist" aria-label="Weight precision">
        {MODES.map((mm, i) => (
          <button key={mm.id} role="tab" aria-selected={i === mode} className={i === mode ? 'is-on' : ''} onClick={() => setMode(i)}>
            {mm.label}
          </button>
        ))}
      </div>

      <div className="vram-bar" aria-label={`Total ${total.toFixed(1)} GB of ${CARD} GB`}>
        <span className="vram-seg vram-w" style={{ width: (m.weights / SCALE) * 100 + '%' }}>
          <em className="mono">weights {m.weights.toFixed(1)}</em>
        </span>
        <span className="vram-seg vram-kv" style={{ width: (KV / SCALE) * 100 + '%' }} />
        <span className="vram-seg vram-rt" style={{ width: (RUNTIME / SCALE) * 100 + '%' }} />
        <span className="vram-limit" style={{ left: (CARD / SCALE) * 100 + '%' }}>
          <em className="mono">8 GB card</em>
        </span>
      </div>
      <div className="vram-legend mono muted">
        <span><i className="vram-w" /> weights</span>
        <span><i className="vram-kv" /> KV cache</span>
        <span><i className="vram-rt" /> runtime</span>
        <span className={`vram-verdict ${fits ? 'ok' : 'no'}`}>
          {total.toFixed(1)} GB · {fits ? 'fits on device' : 'out of memory'}
        </span>
      </div>

      <div className="vram-weights">
        <canvas ref={ref} />
        <p className="mono muted">
          a patch of weights at {m.bits} bits{m.levels ? ` · ${m.levels} levels` : ' · continuous'}
        </p>
      </div>
    </div>
  )
}

function mix(a, b, t) {
  return [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * t))
}
