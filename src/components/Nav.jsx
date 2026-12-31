export default function Nav() {
  return (
    <nav>
      <a className="brand" href="#">
        <img
          className="brand-logo"
          src="/arthur-codes-logo.svg"
          alt=""
          width="36"
          height="36"
        />
        <b>Arthur Codes</b>
      </a>
      <div className="nav-links">
        <a href="#build">What we build</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </div>
      <a className="nav-me" href="#about" aria-label="About Arthur">
        <img src="/arthur-avatar.jpg" alt="" width="34" height="34" />
      </a>
    </nav>
  )
}
