import { Logo, Seal } from '@/components/Logo'

export const metadata = { title: 'Brand guideline' }

const swatches = [
  { n: 'Adire Indigo', h: '#1A2370', d: 'Yoruba indigo cloth. Primary.', c: '#fff' },
  { n: 'Sun Gold', h: '#FFB400', d: 'Kente and the equatorial sun. The one accent.', c: '#0B1040' },
  { n: 'Zobo Hibiscus', h: '#E4256B', d: 'Hibiscus drink. Multimedia.', c: '#fff' },
  { n: 'Malachite', h: '#0F9D76', d: 'Copper-belt stone. Success and professional skills.', c: '#fff' },
  { n: 'Orchid Dye', h: '#7A2BD6', d: 'Creative arts.', c: '#fff' },
  { n: 'Harmattan', h: '#EEF0F8', d: 'Dry-season haze. Page background.', c: '#0B1040' },
  { n: 'Night Ink', h: '#0B1040', d: 'Indigo at midnight. Text and dark surfaces.', c: '#fff' },
]

export default function Brand() {
  return (
    <div className="page">
      <div className="page-head">
        <h1>Brand guideline</h1>
        <p>Africa first, in one circle. Clear words, strong colour, and the continent as a map of what you have learnt.</p>
      </div>

      <section className="brand-block">
        <h2>Logo</h2>
        <p>The African continent inside a circle of coloured beads, after East and Southern African beadwork. The five bead colours are the brand colours. Use the mark with the name beside it at small sizes, and the seal, with the name written around the circle, at large sizes.</p>
        <div className="logo-tiles">
          <div className="logo-tile" style={{ background: '#fff' }}><Logo /></div>
          <div className="logo-tile" style={{ background: 'var(--indigo)' }}><Logo dark /></div>
          <div className="logo-tile" style={{ background: 'var(--haze-2)' }}><Seal size={190} /></div>
        </div>
      </section>

      <section className="brand-block">
        <h2>Colour</h2>
        <p>Pulled from West and Southern African dye, cloth and house-painting traditions. Gold is rare on purpose: it marks the thing to do next.</p>
        <div className="swatches">
          {swatches.map((s) => (
            <div key={s.n} className="sw-card" style={{ background: s.h, color: s.c, border: s.h === '#EEF0F8' ? '1px solid var(--line)' : 0 }}>
              <b>{s.n}</b><span>{s.h}</span><span>{s.d}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="brand-block">
        <h2>Type</h2>
        <div className="type-spec">
          <p className="big" style={{ marginBottom: 14, color: 'var(--indigo)' }}>Bricolage Grotesque</p>
          <p style={{ maxWidth: '60ch', color: 'var(--ink)' }}>Display and interface. Characterful and slightly irregular, like painted shop signs. Headlines use the heavy, condensed end of the width axis. Body copy is set in Hanken Grotesk, which stays clear on small phones and slow screens.</p>
        </div>
      </section>

      <section className="brand-block">
        <h2>The map</h2>
        <p>The dot map of Africa is the signature object. On the learner dashboard each finished course lights a country, and a certificate carries the course’s country. Course modules are drawn as stops on a route.</p>
      </section>
    </div>
  )
}
