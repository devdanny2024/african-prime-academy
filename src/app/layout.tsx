import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Hanken_Grotesk } from 'next/font/google'
import './globals.css'
import { Header, Footer } from '@/components/Chrome'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--f-display', axes: ['opsz', 'wdth'], display: 'swap' })
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'African Prime Academy: learn practical digital and professional skills', template: '%s · African Prime Academy' },
  description: 'Practical digital and professional skills you can learn with a computer or smartphone. One-time payment, lifetime access, certificates you can verify and a learners’ community for every course.',
}
export const viewport: Viewport = { themeColor: '#1A2370', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
