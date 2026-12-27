import { useMemo, useRef, useState } from 'react'
import useCanvas, { INK, GRAPHITE, RULE, BLUE, BLUE_SOFT, HOT, MONO } from '../lib/useCanvas'

// Synthetic smart-meter day: household vs peer band, with a bypass that starts at CP.
const N = 288 // 5-minute buckets over a day (display resolution)
const CP = 178

function makeSeries() {
  let s = 11
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const peer = []
  const house = []
  for (let i = 0; i < N; i++) {
    const hr = (i / N) * 24
    const daily =
      0.35 +
      0.55 * Math.exp(-((hr - 8) ** 2) / 3) +
      0.95 * Math.exp(-((hr - 20) ** 2) / 5) +
      0.25 * Math.exp(-((hr - 14) ** 2) / 8)
    peer.push(daily)
    let v = daily * (1.05 + (r() - 0.5) * 0.28) + (r() > 0.97 ? r() * 0.6 : 0)
    if (i >= CP) v *= 0.46 + (r() - 0.5) * 0.08
    house.push(Math.max(0.05, v))
  }
  return { peer, house }
}

const SHAP_BEFORE = [
  ['residual vs TCN baseline', -0.08],
  ['peer ratio (30 min)', -0.05],
  ['change point recency', 0.01],
  ['night floor drift', -0.02],
]
const SHAP_AFTER = [
  ['residual vs TCN baseline', 0.31],
  ['peer ratio (30 min)', 0.22],
  ['change point recency', 0.17],
  ['night floor drift', 0.06],
]

export default function MeterFigure() {
  const data = useMemo(makeSeries, [])
  const hover = useRef(-1)
  const [hi, setHi] = useState(-1)
  const reveal = useRef(0)

  const ref = useCanvas((ctx, { w, h, dt }) => {
    reveal.current = Math.min(1, reveal.current + dt * 0.55)
    const pad = { l: 34, r: 12, t: 16, b: 26 }
    const iw = w - pad.l - pad.r
    const ih = h - pad.t - pad.b
    const max = 2.1
    const X = (i) => pad.l + (i / (N - 1)) * iw
    const Y = (v) => pad.t + ih - (v / max) * ih
    ctx.clearRect(0, 0, w, h)

    // grid
    ctx.font = MONO
    ctx.fillStyle = GRAPHITE
    ctx.strokeStyle = RULE
    ctx.lineWidth = 1
    for (let k = 0; k <= 4; k++) {
      const y = pad.t + (ih * k) / 4
      ctx.beginPath()
      ctx.moveTo(pad.l, y + 0.5)
      ctx.lineTo(w - pad.r, y + 0.5)
      ctx.stroke()
      ctx.fillText(((max * (4 - k)) / 4).toFixed(1), 2, y + 3)
    }
    ;[0, 6, 12, 18, 24].forEach((hr) => {
      const x = pad.l + (hr / 24) * iw
      ctx.fillText(String(hr).padStart(2, '0') + ':00', Math.min(x - 14, w - pad.r - 34), h - 8)
    })

    const end = Math.floor(reveal.current * (N - 1))

    // peer band
    ctx.fillStyle = BLUE_SOFT
    ctx.beginPath()
    for (let i = 0; i <= end; i++) ctx.lineTo(X(i), Y(data.peer[i] * 1.22))
    for (let i = end; i >= 0; i--) ctx.lineTo(X(i), Y(data.peer[i] * 0.8))
    ctx.closePath()
    ctx.fill()

    // household trace
    ctx.lineWidth = 1.4
    ctx.lineJoin = 'round'
    ctx.strokeStyle = INK
    ctx.beginPath()
    for (let i = 0; i <= Math.min(end, CP); i++) ctx.lineTo(X(i), Y(data.house[i]))
    ctx.stroke()
    if (end > CP) {
      ctx.strokeStyle = HOT
      ctx.beginPath()
      for (let i = CP; i <= end; i++) ctx.lineTo(X(i), Y(data.house[i]))
      ctx.stroke()
    }

    // change point
    if (end >= CP) {
      const x = X(CP) + 0.5
      ctx.setLineDash([3, 3])
      ctx.strokeStyle = HOT
      ctx.beginPath()
      ctx.moveTo(x, pad.t)
      ctx.lineTo(x, pad.t + ih)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = HOT
      ctx.fillText('PELT change point', x + 6, pad.t + 10)
    }

    // hover crosshair
    const i = hover.current
    if (i >= 0) {
      const x = X(i)
      ctx.strokeStyle = INK
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x + 0.5, pad.t)
      ctx.lineTo(x + 0.5, pad.t + ih)
      ctx.stroke()
      ctx.fillStyle = i >= CP ? HOT : INK
      ctx.beginPath()
      ctx.arc(x, Y(data.house[i]), 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = BLUE
      ctx.beginPath()
      ctx.arc(x, Y(data.peer[i]), 2.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // legend (top-left, clear of the change-point label)
    ctx.fillStyle = INK
    ctx.fillRect(pad.l + 8, pad.t + 3, 10, 2)
    ctx.fillText('household', pad.l + 22, pad.t + 7)
    ctx.fillStyle = BLUE_SOFT
    ctx.fillRect(pad.l + 92, pad.t, 10, 8)
    ctx.fillStyle = GRAPHITE
    ctx.fillText('peer band', pad.l + 106, pad.t + 7)
  })

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - r.left
    const i = Math.round(((x - 34) / (r.width - 46)) * (N - 1))
    const v = i >= 0 && i < N ? i : -1
    hover.current = v
    setHi(v)
  }
  const onLeave = () => {
    hover.current = -1
    setHi(-1)
  }

  const after = hi >= CP
  const shap = hi < 0 ? null : after ? SHAP_AFTER : SHAP_BEFORE
  const t = hi < 0 ? '' : `${String(Math.floor((hi / N) * 24)).padStart(2, '0')}:${String(Math.floor(((hi / N) * 24 * 60) % 60)).padStart(2, '0')}`

  return (
    <div className="meter">
      <canvas ref={ref} className="meter-canvas" onPointerMove={onMove} onPointerLeave={onLeave} data-cursor="inspect" />
      <div className="meter-side">
        {!shap ? (
          <p className="mono muted meter-hint">hover the trace to see why the model flags this meter →</p>
        ) : (
          <>
            <div className="meter-read mono">
              <span>{t}</span>
              <span>
                {data.house[hi].toFixed(2)} kW <span className="muted">vs peers {data.peer[hi].toFixed(2)}</span>
              </span>
            </div>
            <div className="shap">
              {shap.map(([k, v]) => (
                <div className="shap-row" key={k}>
                  <span className="shap-k">{k}</span>
                  <span className="shap-bar">
                    <i
                      style={{
                        width: Math.abs(v) * 150 + '%',
                        left: v >= 0 ? '50%' : 50 - Math.abs(v) * 150 + '%',
                        background: v >= 0 ? 'var(--hot)' : 'var(--blue)',
                      }}
                    />
                  </span>
                  <span className="mono shap-v">{(v >= 0 ? '+' : '') + v.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className={`meter-verdict mono ${after ? 'is-flag' : ''}`}>
              {after ? 'flag · p = 0.87 · likely mechanism: meter bypass' : hi > CP - 20 ? 'abstain · conformal set = {normal, bypass}' : 'normal · conformal set = {normal}'}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
