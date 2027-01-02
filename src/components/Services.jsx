const PROJECTS = [
  {
    domain: 'yourgame.com',
    name: 'Faculty Clash',
    tag: 'Our project · Browser games',
    includes: ['Game rooms', 'Invite friends', 'Leaderboard'],
    tech: ['React', 'Supabase', 'Vercel'],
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
    tag: 'Team project in progress · Hair business',
    includes: ['Wig shop', 'Service booking', 'Testimonials'],
    tech: ['React', 'Tailwind CSS', 'Node.js', 'MongoDB'],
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
    tag: 'Sample design · Travel',
    includes: ['Flight search', 'Destinations', 'My trips'],
    tech: ['React', 'Tailwind CSS', 'React Router'],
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
      <h2>We can build <em>this</em> for you</h2>
      {PROJECTS.map((project, index) => (
        <article className="card" key={project.name}>
          <a
            className="frame"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.name} (opens in a new tab)`}
          >
            <span className="bar">
              <i></i>
              <i></i>
              <i></i>
              <span>{project.domain}</span>
            </span>
            <img className="shot" src={project.image} alt={project.alt} loading="lazy" />
          </a>
          <div className="info">
            <span className="num">{String(index + 1).padStart(2, '0')}</span>
            <span className="tag">{project.tag}</span>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            {[
              ['What you get', project.includes],
              ['Built with', project.tech],
            ].map(([label, items]) => (
              <div key={label}>
                <h4>{label}</h4>
                <ul className="chips">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="btns">
              <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
                View live ↗
              </a>
              <a className="btn main" href="#contact">
                I want this
              </a>
            </div>
          </div>
        </article>
      ))}
      <h3>More ways we can help</h3>
      <ul className="build">
        <li>
          Company systems<span>Dashboards and tools, built and managed for your team</span>
        </li>
        <li>
          Any kind of website<span>Schools, churches, portfolios, organisations and more</span>
        </li>
        <li>
          Mobile apps<span>Put your business on your customers’ phones</span>
        </li>
        <li>
          Website tutoring<span>Learn how to build and manage websites</span>
        </li>
        <li>
          Website counselling<span>Get advice on what your website really needs</span>
        </li>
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
