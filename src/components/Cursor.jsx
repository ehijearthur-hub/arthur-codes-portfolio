import { useEffect, useRef } from 'react'

export default function Cursor() {
  const ref = useRef(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const move = (e) => {
      const dot = ref.current
      dot.style.opacity = 1
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      dot.classList.toggle('view', !!e.target.closest('.frame'))
      dot.classList.toggle('grow', !!e.target.closest('a, button, summary'))
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return <div className="cursor" ref={ref} aria-hidden="true" />
}
