import { SUPPORT_EMAIL } from '@/data/site'

export const metadata = { title: 'Privacy policy' }

const sections: [string, string][] = [
  ['What we collect', 'Your name, email address and password (stored only in scrambled form), and your phone number and profile photo if you add them. We also keep your courses, lesson progress, quiz scores, certificates, comments, reviews and payment records.'],
  ['Signing in with Google', 'If you choose “Continue with Google”, Google sends us your name and email address so we can create or open your account. We do not receive your Google password, and we do not read your Gmail, contacts or files.'],
  ['How we use it', 'To run your account, give you the courses you paid for, record your progress, issue certificates, answer your questions and send account emails such as password resets. We do not sell your information or use it for advertising.'],
  ['What others can see', 'Your name and photo appear beside your comments and reviews. Anyone with your certificate number can check the name and course on that certificate.'],
  ['Who helps us run the service', 'Paystack processes payments; we do not see or store your card details. Our hosting and email providers process data for us. Course communities are on Telegram, which has its own privacy policy.'],
  ['Cookies', 'We use a cookie to keep you signed in.'],
  ['Your choices', `You can edit your details on your profile page. To get a copy of your information or have your account deleted, email ${SUPPORT_EMAIL}.`],
]

export default function PrivacyPage() {
  return (
    <div className="page">
      <div className="page-head"><h1>Privacy policy</h1></div>
      <p>Last updated 31 December 2026. This explains what African Prime Academy does with your information.</p>
      {sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p>Questions about this policy: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </div>
  )
}
