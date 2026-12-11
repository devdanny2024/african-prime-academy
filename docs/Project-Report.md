# African Prime Academy: Project Report

**Website:** https://africanprimeacademy.com  
**Report date:** 11 December 2026 (updated after Revision 1)  
**Status:** Live, taking real payments, first course published

---

## 1. Summary

**We have covered the entire job.** Three (3) revisions were included for testing and other adjustments. **Revision 1 is done (11 December 2026), so two (2) revisions remain.** Any other revisions beyond these three will be charged.

African Prime Academy is live on its own domain. Learners can sign up, buy courses with Paystack, watch lessons, take quizzes, join each course's Telegram group and earn certificates that anyone can verify. Everything runs on our own server, so accounts and progress are saved permanently. The site no longer depends on a temporary demo host.

The sample courses have been removed. The site is empty and waiting for the real courses.

## 2. What is live

**For learners**
- Sign up and log in, with confirm-password, "keep me logged in" and forgot-password by email.
- Profile page with name, phone number and profile picture.
- Course catalogue with search, course pages, reviews and a "share your experience" form.
- One-time payment through Paystack. Learners are enrolled when they return to the site after paying.
- Learning page with lessons, a route through the course, progress tracking and Module Assessment Quizzes.
- Telegram community per course. The link is hidden from the public and only enrolled learners can open it.
- Certificates created automatically after all lessons and quizzes are done, with a public verification page and a QR code.
- FAQ, contact details and social links in the footer, WhatsApp support link.

**For the academy team (admin)**
- Create and edit courses, modules, lessons and quizzes; set prices and Telegram links.
- Edit the wording and design of the certificate.
- View learners and create a password-reset link for any learner.
- Settings page showing which services are switched on.

**Brand**
- New logo (beaded circle in indigo and gold), favicon and brand guideline. Logo files are in the `docs/logo` folder.

## 3. Own video server

Lessons can use videos uploaded straight to the academy's own server, so there is no monthly video-hosting fee.
- The admin chooses "Our own server" on a lesson and uploads a file (MP4, MOV, MKV, WEBM or AVI, up to 4 GB). Large uploads are sent in small pieces and retry automatically on a bad connection.
- The server converts each video to 360p and 720p and records its length.
- Videos are stored encrypted. Only a logged-in learner who bought the course (or an admin) can play them.
- The player has no download button, and the learner's email appears faintly over the picture so leaked recordings can be traced.

## 4. Email

- Password-reset emails are sent from **hello@africanprimeacademy.com**, and delivery was tested.
- **support@** and **contact@** deliver into the same inbox.
- Hostinger Business Email is a monthly plan. The next payment is due on **8 January 2027**. If it is not paid, email stops.

## 5. Payments

- Paystack is switched on in live mode, and the checkout opens a real Paystack payment page.
- Because it is live, every purchase charges a real card. Demo (free) checkout has been switched off.
- Payments go into the Paystack account whose key is installed on the site. If the academy wants its own Paystack account, only the key needs to change.
- After paying, learners return to the site and are enrolled straight away. If a learner pays and closes the browser before returning, they are enrolled automatically the next time they open the site while logged in.

## 6. Hosting and safety

- Domain and website run on the academy's own server, with a secure (https) certificate.
- Data is saved permanently in a database, with a nightly backup kept for 14 days.
- Passwords are stored in scrambled form. Logins are protected, and repeated attempts are limited.
- **Videos are not yet included in the nightly backup.** Keep the original video files.

## 7. Still to do

| # | Item | Who |
|---|------|-----|
| 1 | Enter the remaining courses, prices and Telegram links in the admin | Academy |
| 2 | Upload course thumbnails, intro videos and instructor photos | Academy |
| 2b | Re-upload existing lesson videos from the original files to get Full HD (1080p). Videos uploaded before Revision 1 play at up to 720p | Academy |
| 3 | Change the admin password to a personal one | Academy |
| 4 | Pay the email plan before 8 January 2027 | Academy |
| 5 | Place a real test order with the cheapest course | Academy |
| 6 | Add videos to the nightly backup, and copy backups off the server | Us |
| 7 | Decide whether to use a separate Paystack account | Academy |
| 8 | Sign off on the logo and certificate signatory | Academy |
| 9 | Google sign-in: built and ready. Send us a Google Client ID to switch it on | Academy |
| 10 | Captions and a content delivery network for faster videos abroad | Later |

## 8. Where things are

- Admin login details: handed over separately and stored securely. They are not in this report.
- Project documentation: `README.md` in the project folder (setup, settings, how to update the live site).
- Brand guideline: `BRAND.md`.

## 9. Revisions

The full scope of work has been delivered. Three (3) revisions were included for testing and other adjustments. **Any further revisions will cost extra.**

| Revision | Status | Date |
|---|---|---|
| Revision 1: MVP Wrap-Up Review | **Done** | 11 December 2026 |
| Revision 2 | Available | |
| Revision 3 | Available | |

**Revisions remaining: 2 of 3.**

### Revision 1: what was done

**Course page**
- On mobile, the intro video, price, Enrol now button and Course Benefits now come straight after the course title. "What you will learn" and the other sections follow.
- The Enrol now button stays pinned to the bottom of the screen after you scroll past it. On a computer, the enrol card follows you down the side of the page and a small Enrol box stays in the corner.
- The course title is smaller and uses the regular font.
- Course Benefits updated to the new list.
- Support community text replaced with the new wording, without mentioning Telegram or removal before enrolment.
- The Module Assessment Quiz note was removed from the Course content section.
- The country label on course cards is hidden.
- "Popular courses" now reads "Our Courses", and enrolment counts say "students" instead of "learners".

**Admin**
- Upload a course thumbnail and an intro video for each course. The intro video is a free preview anyone can watch.
- Upload a profile photo for each instructor, shown under "Your instructor".

**Lesson player**
- Previous lesson button added beside Next lesson.
- Back 10 seconds and forward 10 seconds buttons (arrow keys also work on a computer).
- Video quality picker: Auto, 1080p Full HD, 720p HD and 360p. Videos start at 720p.
- New uploads recorded in Full HD are now available in 1080p.

**Pages and sign-in**
- About Us and Contact Us pages added to the menu, with the supplied text and all contact details.
- "Continue with Google" sign-in built. It appears once a Google Client ID is provided.

**Also fixed during this period**
- Learners who paid were not being enrolled after returning from Paystack. This is fixed, the affected learner was enrolled, and paid learners are now enrolled automatically even if they close the browser early.
