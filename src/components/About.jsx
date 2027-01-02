export default function About() {
  return (
    <section id="about" className="about">
      <button
        type="button"
        className="me"
        aria-label="Show Arthur’s real photo"
        onClick={(e) => {
          // The reveal circle starts where you tap
          const box = e.currentTarget.getBoundingClientRect()
          if (e.clientX) {
            e.currentTarget.style.setProperty('--mx', `${((e.clientX - box.left) / box.width) * 100}%`)
            e.currentTarget.style.setProperty('--my', `${((e.clientY - box.top) / box.height) * 100}%`)
          }
          e.currentTarget.classList.toggle('real')
        }}
      >
        <img src="/arthur-cartoon.jpg" alt="Illustration of Arthur" width="900" height="1200" />
        <img className="photo" src="/arthur-real.jpg" alt="Arthur" width="900" height="1200" />
      </button>
      <div>
      <h2>Who you’ll <em>work</em> with</h2>
      <p>
        I’m Arthur, a software developer. I build websites, web apps and mobile apps for
        businesses, and I offer website tutoring and counselling to help you learn and make the
        right decisions.
      </p>
      <h3>Experience</h3>
      <ul className="timeline">
        <li><b>Front-end team lead</b>Chula Essence, a hair business website</li>
        <li><b>Creator</b>Faculty Clash, browser games for UNIBEN students</li>
        <li><b>Intern</b>Deebug Institute</li>
        <li><b>Computer science</b>University of Benin</li>
      </ul>
      </div>
    </section>
  )
}
