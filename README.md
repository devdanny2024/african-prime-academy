# African Prime Academy

Next.js 15 app with a built-in backend (route handlers + SQLite) and an admin dashboard.

## Run

```bash
npm install
npm run dev        # http://localhost:3100
```

First run creates `data/apa.db`, seeds the demo catalogue, and writes the first admin login to `data/ADMIN-LOGIN.txt`
(email + generated password). Sign in at `/login`, open `/admin`, change the password under Settings, delete the file.
Needs Node 22.5 or newer (uses the built-in `node:sqlite`).

## Environment

| Variable | Purpose |
|---|---|
| `APA_SECRET` | Signs login cookies. **Required in production.** Use 32+ random characters |
| `APA_ADMIN_EMAIL`, `APA_ADMIN_PASSWORD` | Optional: set the first admin yourself instead of a generated one |
| `APA_DB` | Optional path to the database file (default `data/apa.db`) |
| `PAYSTACK_SECRET_KEY` | Turns on real payments. Add webhook `https://YOURDOMAIN/api/paystack/webhook` in the Paystack dashboard |
| `APP_URL` | Public site URL, used for the Paystack return link |
| `GOOGLE_CLIENT_ID` | Turns on "Continue with Google" on the login and sign-up pages (a Web OAuth client from Google Cloud, with https://africanprimeacademy.com as an authorised JavaScript origin). |
| `HOSTINGER_MAIL_TOKEN`, `HOSTINGER_MAILBOX_ID`, `APA_SITE_URL` (optional `APA_MAIL_FROM_NAME`) | Turn on password-reset emails, sent from the site's Hostinger mailbox through the Hostinger Mail API (token created in hPanel or via the API, scoped to one mailbox). Without them, learners are told to contact support and an admin creates the link under Admin > Learners |
| `APA_DEMO_PAYMENTS=1` | Allow free "demo" checkout (dev default when Paystack is not configured) |
| `BUNNY_LIBRARY_ID`, `BUNNY_TOKEN_KEY` | Bunny Stream library and token-auth key for signed, expiring video links |

## What the backend does

- **Auth:** scrypt password hashes, HTTP-only signed session cookie, rate-limited login/signup, suspended accounts blocked.
- **Courses:** modules, lessons, quizzes and the pass mark live in the database and are edited at `/admin/courses`.
- **Quizzes are graded on the server.** Correct answers never reach the browser until a quiz is submitted.
- **Certificates:** issued automatically when every lesson is done and every quiz passed. Unique number, public check at `/verify`, revocable by admins.
- **Video:** `/api/lessons/:id/play` only answers for enrolled learners. Bunny links are signed and expire in 4 hours. No download endpoint exists.
- **Telegram link:** stored per course, editable in the admin, only sent to learners who own the course.
- **Payments:** `/api/checkout` creates a payment record and sends the learner to Paystack. Access is granted only after the webhook or return URL verifies the payment with Paystack and the amount matches.
- **Admin:** overview stats, courses, bundles, instructors, learners (suspend, make admin, grant free access), certificates, payments, comment moderation, audit log table.

## Client settings

- Contacts, socials, FAQ and course benefits: `src/data/site.ts`
- Categories and levels are hidden: set `SHOW_CATEGORIES = true` in the same file to bring them back
- Certificate wording: Admin > Certificates

## Demo

https://african-prime-academy.vercel.app (Vercel, data is temporary and resets; not for real learners)

## Deploying

SQLite needs a persistent disk, so deploy to a VPS (or a container with a volume), not a serverless host:
`npm run build && npm run start`, behind Nginx or Caddy with HTTPS, and back up `data/apa.db` nightly.
When traffic grows, the data layer in `src/server/db.ts` and `queries.ts` is the only part to swap for Postgres.

## Live server

The site runs on the academy's own server behind HTTPS, as a systemd service with a persistent SQLite database and automatic backups. Deployment details are kept privately, not in this repository.

When packing the code for an upload, list the folders to include (`src public package.json package-lock.json next.config.mjs tsconfig.json ...`) rather than excluding `data`: macOS tar's `--exclude=./data` also drops `src/data`, which breaks the build.

## Own video server

Lessons can use "Our own server (upload a file)" in the course editor. The admin uploads an MP4/MOV/MKV/WEBM (up to 4 GB, sent in 5 MB pieces with retries). The server (ffmpeg, one job at a time, low priority) encodes 360p and 720p, encrypted HLS, and stores it in `data/videos/<id>/` (override with `APA_VIDEO_DIR`). The original file is deleted after encoding.

Playback goes through `/api/video/<id>/...`: playlists, segments and the decryption key are only served to a logged-in learner who owns a course using that video (or an admin). The player has no download button and overlays the learner's email faintly. Encoding needs `ffmpeg` on the server (installed on the live VPS). Back up `data/videos` along with the database if the videos are not stored elsewhere. Not done: adaptive CDN delivery, DRM, captions.
