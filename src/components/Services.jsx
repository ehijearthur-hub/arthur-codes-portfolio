const PROJECTS = [
  {
    domain: 'yourgame.com',
    name: 'Faculty Clash',
    title: 'A gaming website',
    description: 'Let your players create rooms, invite friends and compete in the browser.',
    note: 'Our example: Faculty Clash.',
    image: '/projects/faculty-clash.png',
    alt: 'Faculty Clash gaming website home screen with options to join or create a game room',
    url: 'https://faculty-clash.vercel.app',
  },
  {
    domain: 'yoursalon.com',
    name: 'Chula Essence',
    title: 'A hair business website',
    description: 'Show your wigs and services, and let customers book online.',
    note: 'We’re building one like this now: Chula Essence.',
    image: '/projects/chula-essence.png',
    alt: 'Chula Essence hair and beauty website home screen with Shop Wigs and Book a Service buttons',
    url: 'https://chulaessence.netlify.app/',
  },
  {
    domain: 'youragency.com',
    name: 'Arthur Airways',
    title: 'A travel booking website',
    description: 'Let travellers search flights, explore destinations and manage bookings.',
    note: 'Our sample design: Arthur Airways.',
    image: '/projects/arthur-airways.png',
    alt: 'Arthur Airways travel booking website home screen showing a flight search bar',
    url: 'https://arthur-airways.netlify.app/',
  },
]

export default function Services() {
  return (
    <section id="build">
      <h2>We can build this for you</h2>
      {PROJECTS.map((project) => {
        const image = (
          <img
            className="shot"
            src={project.image}
            alt={project.alt}
            loading="lazy"
          />
        )

        return (
          <article className="win" key={project.name}>
            <div className="bar">
              <i></i>
              <i></i>
              <i></i>
              <span>{project.domain}</span>
            </div>
            {project.url ? (
              <a
                className="shot-link"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.name} website (opens in a new tab)`}
              >
                {image}
              </a>
            ) : (
              <div className="shot-wrap">{image}</div>
            )}
            <div className="body">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              {project.note && <div className="tech">{project.note}</div>}
              {project.url && (
                <div className="btns">
                  <a
                    className="btn"
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View website
                  </a>
                </div>
              )}
            </div>
          </article>
        )
      })}
      <ul className="build">
        <li>
          Business websites<span>Show who you are and how to reach you</span>
        </li>
        <li>
          Online stores<span>Let customers browse what you sell</span>
        </li>
        <li>
          Booking systems<span>Take appointments and reservations</span>
        </li>
        <li>
          Custom web apps<span>Tools shaped around how you work</span>
        </li>
      </ul>
    </section>
  )
}
