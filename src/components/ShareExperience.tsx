'use client'
import { useRef } from 'react'
import { WHATSAPP_NUMBER, WHATSAPP_URL } from '@/data/site'

export function ShareExperience() {
  const ref = useRef<HTMLDialogElement>(null)
  const whatsapp = <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><u>{WHATSAPP_NUMBER}</u></a>
  return (
    <>
      <div className="share-card">
        <p>Tell us how your learning is going.</p>
        <button className="btn btn-gold" onClick={() => ref.current?.showModal()}>Share Your Experience</button>
      </div>
      <dialog ref={ref} className="share" aria-labelledby="share-h" onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div className="share-in">
          <button className="share-x" onClick={() => ref.current?.close()} aria-label="Close">✕</button>
          <h2 id="share-h">Share Your Learning Experience with Us</h2>
          <p>We&apos;d love to hear about your learning journey at African Prime Academy.</p>
          <p>Kindly record a short video testimonial, either before or after completing your course. In the video, please:</p>
          <ul>
            <li>Introduce yourself.</li>
            <li>Mention the course you enrolled in.</li>
            <li>Share your learning experience and impressions of our platform.</li>
            <li>Tell us how African Prime Academy has contributed to your learning journey.</li>
          </ul>
          <p>Once recorded, send your video to our WhatsApp number: {whatsapp}</p>
          <h3>Social Media Details</h3>
          <p>Please include your social media handle(s) when submitting your video so we can tag you if your testimonial is featured on our social media platforms.</p>
          <h3>Video Quality Guidelines</h3>
          <ul>
            <li>Ensure your video is clear and properly recorded.</li>
            <li>Choose a neat, well-lit background.</li>
            <li>Ensure your voice is audible and the audio is clear.</li>
            <li>Speak naturally and confidently.</li>
            <li>Use whichever video orientation (portrait or landscape) that works best for you.</li>
          </ul>
          <h3>Video Submission &amp; Quality Preservation</h3>
          <p>For the best video quality, kindly send your video recording as a document on WhatsApp to preserve its original resolution. Alternatively, you may upload the video to Google Drive, enable link access and share the link with us.</p>
          <p>If you&apos;re not familiar with either of these methods, don&apos;t worry. You can simply send the video directly through WhatsApp, and we&apos;ll be happy to receive it.</p>
          <p>Your feedback helps us showcase real learning experiences, inspire prospective learners and continue improving our services.</p>
          <p>Thank you for being part of African Prime Academy.</p>
          <a className="btn btn-gold btn-lg" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
        </div>
      </dialog>
    </>
  )
}
