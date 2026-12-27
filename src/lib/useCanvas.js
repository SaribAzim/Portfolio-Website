import { useEffect, useRef } from 'react'
import useInView from './useInView'

/*
  HiDPI canvas with a draw loop that only runs while visible.
  draw(ctx, { w, h, t, dt }) is called every frame; w/h are CSS pixels.
*/
export default function useCanvas(draw, { animate = true } = {}) {
  const ref = useRef()
  const drawRef = useRef(draw)
  drawRef.current = draw
  const inView = useInView(ref, '100px')

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    const size = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    const ro = new ResizeObserver(() => {
      size()
      drawRef.current(ctx, { w, h, t: performance.now() / 1000, dt: 0 })
    })
    ro.observe(canvas)

    let raf
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      drawRef.current(ctx, { w, h, t: now / 1000, dt })
      if (animate && inView) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [inView, animate])

  return ref
}

export const INK = '#100C14'
export const GRAPHITE = '#5C5666'
export const RULE = '#DDDAE6'
export const BLUE = '#1B34FF'
export const BLUE_SOFT = '#DDE2FF'
export const HOT = '#DB3A0C'
export const MONO = '600 11px "Hanken Grotesk", system-ui, sans-serif'
