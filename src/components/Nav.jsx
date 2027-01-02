import { useEffect, useState } from 'react'

const links = [['#build', 'What we build'], ['#about', 'About'], ['#contact', 'Contact']]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 240)
      if (window.scrollY <= 240) setOpen(false)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <>
      <nav className={scrolled ? 'away' : ''}>
        <a className="brand" href="#">
          <img className="brand-logo" src="/arthur-solutions-logo.svg" alt="" width="36" height="36" />
          <b>Arthur Solutions</b>
        </a>
        <div className="nav-links">
          {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </div>
        <a className="nav-me" href="#about" aria-label="About Arthur">
          <img src="/arthur-cartoon-avatar.jpg" alt="" width="34" height="34" />
        </a>
      </nav>
      {scrolled && (
        <button className="fab" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? '✕' : '☰'}
        </button>
      )}
      {open && (
        <div className="menu" onClick={() => setOpen(false)}>
          {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </div>
      )}
    </>
  )
}
