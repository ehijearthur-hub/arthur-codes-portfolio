import { useEffect, useRef } from 'react'
import Chrome from './Chrome'

const words = 'Whatever you do, we can build it.'.split(' ')
const groups = [
  ['Shops', 'Online stores and booking, so customers can order or reserve at any time.', 'knot'],
  ['Companies', 'Websites and management systems for your staff, records and operations.', 'rings'],
  ['Schools and organisations', 'Websites that keep students, members and the public informed.', 'swirl'],
]

export default function Statement() {
  const ref = useRef(null)
  useEffect(() => {
    const on = () => {
      const { top } = ref.current.getBoundingClientRect()
      const p = (window.innerHeight * 0.9 - top) / (window.innerHeight * 0.55)
      ref.current.querySelectorAll('span').forEach((s, i) => s.classList.toggle('lit', p > i / words.length))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <section className="statement">
      <h2 className="big-line" ref={ref}>
        {words.map((w, i) => <span key={i}>{w} </span>)}
      </h2>
      {groups.map(([title, text, shape], i) => (
        <details key={title} name="who" open={i === 0}>
          <summary>
            {title}
            <Chrome shape={shape} />
          </summary>
          <p>{text}</p>
        </details>
      ))}
    </section>
  )
}
