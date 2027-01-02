// Scroll reveals, tilt and glow, and clickable service boxes
export default function setupEffects() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = window.matchMedia('(pointer: fine)').matches
  const all = (s) => document.querySelectorAll(s)

  let observer
  if (!calm) {
    observer = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        observer.unobserve(e.target)
      }
    }), { threshold: 0.12 })
    all('section h2:not(.big-line), .statement details, .card, .build li, .about .me, .form, .timeline li')
      .forEach((el) => {
        el.classList.add('reveal')
        observer.observe(el)
      })
  }

  const boxes = [...all('.build li')]
  boxes.forEach((li) => {
    li.tabIndex = 0
    li.setAttribute('role', 'button')
  })
  const choose = (li) => {
    const t = li.textContent
    const value = /mobile/i.test(t) ? 'A mobile app'
      : /tutoring/i.test(t) ? 'Website tutoring'
      : /counselling/i.test(t) ? 'Website counselling'
      : /company|custom web|booking/i.test(t) ? 'A web app or company system'
      : 'A website'
    const select = document.querySelector('select[name="service"]')
    if (select) select.value = value
    document.getElementById('contact')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  }
  const click = (e) => {
    const li = e.target.closest('.build li')
    if (li) choose(li)
  }
  const key = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.build li')) {
      e.preventDefault()
      choose(e.target)
    }
  }

  let last
  const move = (e) => {
    const el = e.target.closest('.card, .about .me, .build li')
    if (last && last !== el) last.style.transform = ''
    last = el
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
    if (calm || el.matches('li')) return
    const tilt = el.matches('.card') ? 5 : 12
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * tilt}deg) rotateY(${(x - 0.5) * tilt}deg)`
  }

  document.addEventListener('click', click)
  document.addEventListener('keydown', key)
  if (fine) document.addEventListener('pointermove', move)
  return () => {
    observer?.disconnect()
    document.removeEventListener('click', click)
    document.removeEventListener('keydown', key)
    document.removeEventListener('pointermove', move)
  }
}
