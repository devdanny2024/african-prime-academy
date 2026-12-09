import Link from 'next/link'
import { Faq } from '@/components/Faq'
import { HomeClient } from '@/components/HomeClient'
import { bundleValue, naira } from '@/data/courses'
import { countryThumb } from '@/lib/geo'
import { getBundles, getCourses } from '@/server/queries'

export const dynamic = 'force-dynamic'

export default function Home() {
  const courses = getCourses()
  const bundles = getBundles().map((b) => ({ ...b, value: bundleValue(b, courses) }))
  const thumbs = Object.fromEntries(courses.map((c) => [c.slug, countryThumb(c.country)]))
  return (
    <>
      <HomeClient courses={courses} thumbs={thumbs} />

      <section className="promises" aria-label="How learning works here">
        <div>
          <h3>Lifetime Access to Your Courses</h3>
          <p>Enjoy unlimited, lifetime access to every course you purchase, including future updates and improvements to the learning materials.</p>
        </div>
        <div>
          <h3>Module Assessments &amp; Certification</h3>
          <p>Evaluate your understanding through assessments and quizzes at the end of each module. Meet the required pass mark to qualify for your course certificate upon successful completion.</p>
        </div>
        <div>
          <h3>Dedicated Learners&apos; Community</h3>
          <p>Every course comes with access to a dedicated learning community where you can ask questions, interact with fellow learners and receive guidance and support.</p>
        </div>
      </section>

      {bundles.length > 0 && (
        <section className="home-bundles">
          <div className="shelf-head">
            <h2>Bundles</h2>
            <Link href="/bundles" className="link-btn">See all bundles</Link>
          </div>
          <div className="bundle-row">
            {bundles.map((b) => (
              <Link href="/bundles" key={b.slug} className="bundle">
                <h3>{b.title}</h3>
                <p>{b.blurb}</p>
                <p className="bundle-price"><strong>{naira(b.price)}</strong> <s>{naira(b.value)}</s> <span>{b.courses.length} courses</span></p>
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="home-faq" id="faq">
        <Faq />
      </section>
    </>
  )
}
