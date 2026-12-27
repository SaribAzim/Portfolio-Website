import { useRef, useState } from 'react'
import useCanvas, { GRAPHITE, RULE, BLUE, HOT, MONO } from '../lib/useCanvas'

/*
  Toy model of the pipeline: producer -> Kafka topic -> KEDA-scaled consumers.
  Each pod scores ~2.3k events/s. KEDA scales on lag + rate with a stabilisation
  window on the way down (the fix for the oscillation problem).
*/
const CAP = 2300
const MAX_PODS = 10
const HIST = 240

export default function AutoscaleSim() {
  const [rate, setRate] = useState(6000)
  const rateRef = useRef(rate)
  rateRef.current = rate
  const sim = useRef({ lag: 0, pods: 1, cool: 0, hist: [], acc: 0, p95: 0.12 })
  const [hud, setHud] = useState({ pods: 1, lag: 0, p95: 0.12, thr: 0 })
  const hudTick = useRef(0)

  const ref = useCanvas((ctx, { w, h, dt }) => {
    const s = sim.current
    const r = rateRef.current
    // step simulation
    const capacity = s.pods * CAP
    s.lag = Math.max(0, s.lag + (r - capacity) * dt)
    const desired = Math.min(MAX_PODS, Math.max(1, Math.ceil(r / (CAP * 0.9) + s.lag / 15000)))
    s.cool -= dt
    if (desired > s.pods && s.cool <= 0) {
      s.pods += 1
      s.cool = 0.45
    } else if (desired < s.pods && s.cool <= -2.5) {
      s.pods -= 1
      s.cool = 0.45
    }
    const util = Math.min(1.4, r / capacity)
    const targetP95 = 0.11 + 0.1 * util * util + s.lag / (capacity * 1.6)
    s.p95 += (targetP95 - s.p95) * Math.min(1, dt * 3)
    s.acc += dt
    if (s.acc > 0.08) {
      s.acc = 0
      s.hist.push({ lag: s.lag, pods: s.pods })
      if (s.hist.length > HIST) s.hist.shift()
    }
    hudTick.current += dt
    if (hudTick.current > 0.12) {
      hudTick.current = 0
      setHud({ pods: s.pods, lag: s.lag, p95: s.p95, thr: Math.min(capacity, r) })
    }

    // draw sparkline: lag (area) + pods (step)
    ctx.clearRect(0, 0, w, h)
    const pad = { l: 4, r: 30, t: 8, b: 14 }
    const iw = w - pad.l - pad.r
    const ih = h - pad.t - pad.b
    ctx.strokeStyle = RULE
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(pad.l, pad.t + ih + 0.5)
    ctx.lineTo(w - pad.r, pad.t + ih + 0.5)
    ctx.stroke()
    const maxLag = Math.max(20000, ...s.hist.map((d) => d.lag))
    const X = (i) => pad.l + (i / (HIST - 1)) * iw
    const off = HIST - s.hist.length
    ctx.fillStyle = 'rgba(224,58,14,.16)'
    ctx.strokeStyle = HOT
    ctx.beginPath()
    ctx.moveTo(X(off), pad.t + ih)
    s.hist.forEach((d, i) => ctx.lineTo(X(off + i), pad.t + ih - (d.lag / maxLag) * ih))
    ctx.lineTo(X(off + s.hist.length - 1), pad.t + ih)
    ctx.fill()
    ctx.beginPath()
    s.hist.forEach((d, i) => ctx.lineTo(X(off + i), pad.t + ih - (d.lag / maxLag) * ih))
    ctx.stroke()

    ctx.strokeStyle = BLUE
    ctx.lineWidth = 1.6
    ctx.beginPath()
    s.hist.forEach((d, i) => {
      const y = pad.t + ih - (d.pods / MAX_PODS) * ih
      if (i === 0) ctx.moveTo(X(off + i), y)
      else {
        ctx.lineTo(X(off + i), pad.t + ih - (s.hist[i - 1].pods / MAX_PODS) * ih)
        ctx.lineTo(X(off + i), y)
      }
    })
    ctx.stroke()
    ctx.font = MONO
    ctx.fillStyle = BLUE
    ctx.fillText('pods', w - pad.r + 4, pad.t + 8)
    ctx.fillStyle = HOT
    ctx.fillText('lag', w - pad.r + 4, pad.t + 20)
    ctx.fillStyle = GRAPHITE
    ctx.fillText('last 20 s', pad.l, h - 2)
  })

  const flowSpeed = Math.max(0.35, 2.2 - rate / 15000)

  return (
    <div className="autoscale">
      <div className="as-pipe">
        <div className="as-node">
          <span className="mono muted">producer</span>
          <b className="">{(rate / 1000).toFixed(1)}k</b>
          <span className="mono muted">events / s</span>
        </div>
        <div className="as-flow" style={{ '--flow': flowSpeed + 's' }} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="as-node as-kafka">
          <span className="mono muted">kafka · transactions</span>
          <div className="as-partitions">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i}>
                <i style={{ transform: `scaleY(${Math.min(1, hud.lag / 30000 + 0.04 + ((i * 7) % 5) * 0.01)})` }} />
              </span>
            ))}
          </div>
          <span className="mono muted">lag {Math.round(hud.lag).toLocaleString()}</span>
        </div>
        <div className="as-flow" style={{ '--flow': flowSpeed + 's' }} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="as-node">
          <span className="mono muted">KEDA → scorer pods</span>
          <div className="as-pods">
            {Array.from({ length: MAX_PODS }).map((_, i) => (
              <span key={i} className={i < hud.pods ? 'on' : ''} />
            ))}
          </div>
          <span className="mono muted">
            {hud.pods} / {MAX_PODS} running
          </span>
        </div>
      </div>

      <canvas ref={ref} className="as-spark" />

      <div className="as-controls">
        <label className="mono" htmlFor="rate">
          producer rate
        </label>
        <input
          id="rate"
          type="range"
          min="500"
          max="26000"
          step="500"
          value={rate}
          onChange={(e) => setRate(+e.target.value)}
          data-cursor="drag"
        />
        <div className="as-readout mono">
          <span>
            p95 <b className={hud.p95 > 0.35 ? "hot" : ''}>{hud.p95.toFixed(2)} s</b>
          </span>
          <span>
            scored <b>{(hud.thr / 1000).toFixed(1)}k/s</b>
          </span>
        </div>
      </div>
    </div>
  )
}
