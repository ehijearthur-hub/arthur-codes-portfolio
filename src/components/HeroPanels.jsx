import { useEffect, useRef } from 'react'

// Curved glass panels: [where the edge starts, how far it bows towards the middle]
const EDGES = [[-60, 40], [90, 170], [220, 300], [330, 420], [420, 520], [500, 590]]

export default function HeroPanels() {
  const ref = useRef(null)
  useEffect(() => {
    // The light leans gently towards the cursor on laptops
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const move = (e) => ref.current?.style.setProperty('--lean', (e.clientX / window.innerWidth - 0.5).toFixed(3))
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const panels = EDGES.slice(1).map(([x, bow], i) => {
    const [px, pbow] = EDGES[i]
    return <path key={x} d={`M${px} -20 Q${pbow} 350 ${px} 720 L${x} 720 Q${bow} 350 ${x} -20 Z`} fill="url(#glass)" />
  })

  return (
    <div className="panels" ref={ref} aria-hidden="true">
      <div className="lights">
        <i className="violet" />
        <i className="coral" />
      </div>
      <svg viewBox="0 0 1200 700" preserveAspectRatio="none">
        <defs>
          <linearGradient id="glass">
            <stop offset="0" stopColor="#07050b" stopOpacity="0.96" />
            <stop offset="0.65" stopColor="#07050b" stopOpacity="0.55" />
            <stop offset="1" stopColor="#e6d8ff" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <g>{panels}</g>
        <g transform="matrix(-1 0 0 1 1200 0)">{panels}</g>
      </svg>
    </div>
  )
}
