import { useEffect } from 'react'
import setupEffects from './effects'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Statement from './components/Statement'
import Cursor from './components/Cursor'
import Services from './components/Services'
import About from './components/About'
import Contact from './components/Contact'

export default function App() {
  useEffect(() => setupEffects(), [])
  return (
    <>
      <Cursor />
      <div className="nav-shell">
        <Nav />
      </div>
      <div className="wrap">
        <Hero />
        <Statement />
        <Services />
        <About />
        <Contact />
        <footer>© 2027 Arthur Solutions</footer>
      </div>
    </>
  )
}
