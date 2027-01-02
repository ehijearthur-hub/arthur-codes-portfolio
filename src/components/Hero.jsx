import HeroPanels from './HeroPanels'
import LiquidShape from './LiquidShape'

export default function Hero() {
  return (
    <header className="hero">
      <HeroPanels />
      <div>
        <h1>What can we <em>build</em> for you?</h1>
        <p>Websites, web apps and mobile apps made around your business, company or organisation.</p>
        <div className="btns">
          <a className="btn main" href="#contact">Start your project</a>
          <a className="btn" href="#build">See what we build</a>
        </div>
      </div>
      <LiquidShape />
    </header>
  )
}
