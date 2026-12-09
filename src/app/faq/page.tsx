import { Faq } from '@/components/Faq'

export const metadata = { title: 'Frequently asked questions' }

export default function FaqPage() {
  return (
    <div className="page">
      <div className="page-head"><h1>Frequently asked questions</h1></div>
      <Faq heading={false} />
    </div>
  )
}
