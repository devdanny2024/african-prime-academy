import { faqs, SUPPORT_EMAIL, WHATSAPP_URL } from '@/data/site'

export function Faq({ heading = true }: { heading?: boolean }) {
  return (
    <div className="faq">
      {heading && <h2>Frequently asked questions</h2>}
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
      <p className="faq-more">Still have a question? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.</p>
    </div>
  )
}
