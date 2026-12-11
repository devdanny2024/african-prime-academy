import { CONTACT_EMAIL, socials, SUPPORT_EMAIL, WHATSAPP_NUMBER, WHATSAPP_URL } from '@/data/site'

export const metadata = { title: 'Contact Us' }

export default function ContactPage() {
  return (
    <div className="page-plain">
      <h1>Contact Us</h1>
      <p>We are happy to help with courses, payments, certificates or anything else.</p>
      <div className="contact-grid">
        <a href={`mailto:${SUPPORT_EMAIL}`}><small>Support</small><b>{SUPPORT_EMAIL}</b><span>Questions about courses, payments and your account</span></a>
        <a href={`mailto:${CONTACT_EMAIL}`}><small>Business and partnerships</small><b>{CONTACT_EMAIL}</b><span>Partnerships, teaching and media</span></a>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><small>WhatsApp</small><b>{WHATSAPP_NUMBER}</b><span>Chat with us</span></a>
      </div>
      <h2 style={{ fontSize: 24, margin: '30px 0 14px' }}>Follow us</h2>
      <ul className="social-list">
        {socials.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}
      </ul>
    </div>
  )
}
