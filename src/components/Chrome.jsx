// Small chrome shapes for the service rows
const spin = (count, step) => Array.from({ length: count }, (_, i) => i * step)

export default function Chrome({ shape }) {
  const id = `chrome-${shape}`
  const line = { fill: 'none', stroke: `url(#${id})`, strokeLinecap: 'round' }
  return (
    <svg className="chrome" viewBox="-50 -50 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-40" y1="-40" x2="40" y2="40">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.25" stopColor="#b9a6ee" />
          <stop offset="0.45" stopColor="#1d1530" />
          <stop offset="0.65" stopColor="#f1ecff" />
          <stop offset="0.82" stopColor="#ff9b8c" />
          <stop offset="1" stopColor="#3a2a66" />
        </linearGradient>
      </defs>
      {shape === 'knot' && spin(3, 60).map((a) => (
        <ellipse key={a} rx="36" ry="15" transform={`rotate(${a})`} strokeWidth="9" {...line} />
      ))}
      {shape === 'rings' && [-18, 0, 18].map((y) => (
        <ellipse key={y} cy={y} rx={y ? 27 : 36} ry="12" strokeWidth="10" {...line} />
      ))}
      {shape === 'swirl' && spin(7, 360 / 7).map((a) => (
        <path key={a} d="M0 0C4 -24 24 -34 36 -18" transform={`rotate(${a})`} strokeWidth="10" {...line} />
      ))}
    </svg>
  )
}
