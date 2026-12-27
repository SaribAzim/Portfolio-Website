import { useEffect, useRef, useState } from 'react'
import useCanvas, { INK, GRAPHITE, RULE, BLUE, HOT, MONO } from '../lib/useCanvas'

/*
  Speech energy (bars) and a vocal-load estimate: each burst of phonation adds an
  impulse that decays, smoothed with an EMA, compared to a personal baseline.
  "Speak" simulates speech; "use mic" feeds the real microphone level.
*/
const BARS = 160

export default function VoiceWave() {
  const [speaking, setSpeaking] = useState(false)
  const [mic, setMic] = useState('off') // off | on | denied
  const speakRef = useRef(false)
  speakRef.current = speaking
  const st = useRef({ energy: Array(BARS).fill(0), load: Array(BARS).fill(0.18), ema: 0.18, acc: 0, phase: 0 })
  const audio = useRef(null)

  useEffect(() => () => stopMic(), [])

  function stopMic() {
    if (audio.current) {
      audio.current.stream.getTracks().forEach((t) => t.stop())
      audio.current.ctx.close()
      audio.current = null
    }
  }

  async function toggleMic() {
    if (mic === 'on') {
      stopMic()
      setMic('off')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const src = ctx.createMediaStreamSource(stream)
      const an = ctx.createAnalyser()
      an.fftSize = 512
      src.connect(an)
      audio.current = { stream, ctx, an, buf: new Float32Array(an.fftSize) }
      setMic('on')
    } catch {
      setMic('denied')
    }
  }

  const ref = useCanvas((ctx, { w, h, dt, t }) => {
    const s = st.current
    s.acc += dt
    while (s.acc > 0.05) {
      s.acc -= 0.05
      let e
      if (audio.current) {
        const a = audio.current
        a.an.getFloatTimeDomainData(a.buf)
        let sum = 0
        for (let i = 0; i < a.buf.length; i++) sum += a.buf[i] * a.buf[i]
        e = Math.min(1, Math.sqrt(sum / a.buf.length) * 6)
      } else if (speakRef.current) {
        s.phase += 0.05
        const syll = Math.abs(Math.sin(s.phase * 9.5)) * (0.55 + 0.45 * Math.sin(s.phase * 2.1 + Math.sin(s.phase * 5)))
        e = Math.max(0.05, syll * (0.7 + Math.random() * 0.35))
      } else e = 0.015 + Math.random() * 0.02
      s.energy.push(e)
      s.energy.shift()
      // impulse + decay, then EMA
      const impulse = e > 0.25 ? e * 0.012 : 0
      s.ema = s.ema * 0.985 + impulse + 0.18 * 0.015
      s.ema = Math.min(1, s.ema)
      s.load.push(s.ema)
      s.load.shift()
    }

    ctx.clearRect(0, 0, w, h)
    const mid = h * 0.42
    const bw = w / BARS
    // baseline + axis
    ctx.strokeStyle = RULE
    ctx.beginPath()
    ctx.moveTo(0, mid + 0.5)
    ctx.lineTo(w, mid + 0.5)
    ctx.stroke()
    // energy bars
    ctx.fillStyle = INK
    s.energy.forEach((e, i) => {
      const bh = Math.max(1, e * h * 0.36)
      ctx.fillRect(i * bw, mid - bh, Math.max(1, bw - 1.2), bh * 2)
    })
    // load curve
    const ly = (v) => h - 10 - v * (h * 0.5)
    const base = 0.3
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = GRAPHITE
    ctx.beginPath()
    ctx.moveTo(0, ly(base))
    ctx.lineTo(w, ly(base))
    ctx.stroke()
    ctx.setLineDash([])
    ctx.lineWidth = 2
    ctx.strokeStyle = s.ema > base ? HOT : BLUE
    ctx.beginPath()
    s.load.forEach((v, i) => ctx.lineTo(i * bw, ly(v)))
    ctx.stroke()
    ctx.lineWidth = 1
    ctx.font = MONO
    ctx.fillStyle = GRAPHITE
    ctx.fillText('personal baseline', 4, ly(base) - 5)
    ctx.fillStyle = s.ema > base ? HOT : BLUE
    ctx.fillText(`vocal load ${(s.ema * 100).toFixed(0)}`, w - 92, ly(s.load[BARS - 1]) - 8)
    void t
  })

  return (
    <div className="voice">
      <canvas ref={ref} className="voice-canvas" />
      <div className="voice-controls">
        <button
          className={`btn-chip ${speaking ? 'is-on' : ''}`}
          onPointerDown={() => setSpeaking(true)}
          onPointerUp={() => setSpeaking(false)}
          onPointerLeave={() => setSpeaking(false)}
          onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setSpeaking(true)}
          onKeyUp={() => setSpeaking(false)}
          data-cursor="hold"
        >
          {speaking ? '● speaking…' : 'hold to speak'}
        </button>
        <button className={`btn-chip ${mic === 'on' ? 'is-on' : ''}`} onClick={toggleMic}>
          {mic === 'on' ? 'mic on · stop' : mic === 'denied' ? 'mic blocked' : 'use real mic'}
        </button>
        <span className="mono muted voice-note">jitter · shimmer · HNR · CPPS run offline in the library</span>
      </div>
    </div>
  )
}
