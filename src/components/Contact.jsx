import { QRCodeSVG } from 'qrcode.react'

const WHATSAPP_URL =
  'https://wa.me/2348139273888?text=Hi%20Arthur%2C%20I%20need%20a%20website'

export default function Contact() {
  return (
    <section id="contact">
      <h2>Let’s build yours</h2>
      <div className="btns">
        <a className="btn main" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          Chat on WhatsApp
        </a>
      </div>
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
