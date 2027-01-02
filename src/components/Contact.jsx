import { QRCodeSVG } from 'qrcode.react'

const WHATSAPP_URL =
  'https://wa.me/2348139273888?text=Hi%20Arthur%2C%20I%20need%20a%20website'

function send(event) {
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  const text = `Hi Arthur, I’m ${data.get('name')}. I need: ${data.get('service')}.\n${data.get('message')}`
  window.open(`https://wa.me/2348139273888?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
}

export default function Contact() {
  return (
    <section id="contact">
      <h2>Let’s <em>work</em> together</h2>
      <form className="form" onSubmit={send}>
        <label>Your name<input name="name" required autoComplete="name" /></label>
        <label>
          What do you need?
          <select name="service">
            {['A website', 'A web app or company system', 'A mobile app', 'Website tutoring', 'Website counselling'].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label>Message<textarea name="message" rows="4" required /></label>
        <button className="btn main" type="submit">Send on WhatsApp</button>
      </form>
      <p>On a computer? Scan this code with your phone camera.</p>
      <div className="qr" id="qr" role="img" aria-label="QR code that opens a WhatsApp chat">
        <QRCodeSVG
          value={WHATSAPP_URL}
          size={184}
          fgColor="#1d0b36"
          bgColor="#ffffff"
          level="M"
        />
      </div>
      <p>
        Or email <a href="mailto:ehijearthur@gmail.com">ehijearthur@gmail.com</a>.
      </p>
    </section>
  )
}
