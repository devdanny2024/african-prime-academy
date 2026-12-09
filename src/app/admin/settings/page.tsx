import { Settings } from '@/components/admin/Manage'
import { paystackEnabled } from '@/server/payments'
import { ffmpegAvailable } from '@/server/video'
export const metadata = { title: 'Settings' }
export const dynamic = 'force-dynamic'
export default async function Page() {
  const ffmpeg = await ffmpegAvailable()
  return <Settings integrations={[
    { name: 'Own video server', on: ffmpeg, hint: 'Lessons uploaded here are encoded and streamed from this server, encrypted, only to learners who own the course. Needs ffmpeg installed on the server' },
    { name: 'Paystack payments', on: paystackEnabled(), hint: 'Set PAYSTACK_SECRET_KEY. Webhook URL: /api/paystack/webhook' },
    { name: 'Bunny Stream video', on: !!process.env.BUNNY_LIBRARY_ID && !!process.env.BUNNY_TOKEN_KEY, hint: 'Set BUNNY_LIBRARY_ID and BUNNY_TOKEN_KEY for signed, expiring video links' },
    { name: 'Password-reset emails', on: !!process.env.HOSTINGER_MAIL_TOKEN && !!process.env.HOSTINGER_MAILBOX_ID && !!process.env.APA_SITE_URL, hint: 'Set HOSTINGER_MAIL_TOKEN, HOSTINGER_MAILBOX_ID and APA_SITE_URL. Sent from the site mailbox' },
    { name: 'Session secret', on: !!process.env.APA_SECRET, hint: 'Set APA_SECRET to a long random string before going live' },
  ]} />
}
