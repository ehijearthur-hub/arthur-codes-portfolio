import Nav from './components/Nav'
import Hero from './components/Hero'
import BuildScene from './components/BuildScene'
import Services from './components/Services'
import About from './components/About'
import Contact from './components/Contact'

export default function App() {
  return (
    <>
      <div className="nav-shell">
        <Nav />
      </div>
      <div className="wrap">
        <Hero />
      </div>
      <BuildScene />
      <div className="wrap">
        <Services />
        <About />
        <Contact />
        <footer>© 2026 Arthur Codes</footer>
      </div>
    </>
  )
}
