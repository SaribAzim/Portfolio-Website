import { useCallback, useEffect, useRef, useState } from 'react'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Chrome from './components/Chrome'
import CommandPalette from './components/CommandPalette'
import Toast from './components/Toast'
import Stage from './stage/Stage'
import Reel from './sections/Reel'
import About from './sections/About'
import Experience from './sections/Experience'
import Work from './sections/Work'
import Toolkit from './sections/Toolkit'
import Recognition from './sections/Recognition'
import Contact from './sections/Contact'
import { startSmoothScroll, reducedMotion, ScrollTrigger } from './lib/motion'

if (reducedMotion) document.documentElement.classList.add('reduced')

export default function App() {
  const [ready, setReady] = useState(false)
  const [intro, setIntro] = useState(false)
  const [palette, setPalette] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const toastTimer = useRef()

  useEffect(() => {
    startSmoothScroll()
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  const toast = useCallback((m) => {
    setToastMsg(m)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(''), 2200)
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const onIntro = useCallback(() => setIntro(true), [])

  return (
    <>
      <Preloader ready={ready} onDone={onIntro} />
      <Stage onReady={onReady} />
      <Cursor />
      <Chrome onOpenPalette={() => setPalette(true)} />
      <main>
        <Reel intro={intro} />
        <About />
        <Experience />
        <Work />
        <Toolkit />
        <Recognition />
        <Contact toast={toast} />
      </main>
      <CommandPalette open={palette} setOpen={setPalette} toast={toast} />
      <Toast message={toastMsg} />
    </>
  )
}
