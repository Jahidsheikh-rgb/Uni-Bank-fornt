# UniBank — university question bank

Students search, read, annotate, download and (after moderation) upload past exam papers. Points reward sharing.
React 19 + Vite + Tailwind 4 web app (`/`) and an Express + MongoDB API (`/server`), signed in with Firebase Authentication.

## Run it locally

```bash
# 1) Web app (project root) — run `npm install` again after every update: new packages are added
cp .env.example .env            # Firebase web config (same values you already had)
npm install
npm run dev                     # http://localhost:5173  (proxies /api → :5000)

# 2) API (second terminal)
cd server
cp .env.example .env            # MONGODB_URI, FIREBASE_PROJECT_ID, CORS_ORIGINS=http://localhost:5173
npm install
npm run seed                    # optional demo papers   (npm run seed -- --reset to start over)
npm run dev                     # http://localhost:5000
```

**Email codes in development:** leave `SMTP_URL` empty and the 6-digit code is printed in the API terminal. For real emails set `SMTP_URL` (Gmail App Password, Brevo, Mailgun…).
**Upgrading an older copy?** `cd server && npm run migrate` once (old program ids → new list), or `npm run seed -- --reset` if it only holds demo data.

Make yourself an admin (one-off; needs a service-account JSON — never commit it):

```bash
# Windows cmd:  set GOOGLE_APPLICATION_CREDENTIALS=D:\secret\serviceAccount.json
export GOOGLE_APPLICATION_CREDENTIALS=/secure/path/serviceAccount.json
cd server && npm run make-admin -- you@example.com      # then sign out and in again
```

Checks: `npm run check` (lint + translations + reader tests) · `cd server && npm test` (29 tests).

## What's in it

**Everyone** — Fast search · sign in with Google / Facebook / Apple / email + **emailed 6-digit code** · **About page** (what the site is, features, FAQ, and the team with photos) · English / বাংলা · light / dark / device theme · installable on a phone's home screen · responsive from small phones to desktops.
**Students** — profile (photo, name, program) & settings · reader with zoom, rotate, night mode, pen, highlighter, text notes, eraser, undo (marks stay on the device) · **AI search** (find a question inside every approved paper → opens at that page) · **study helper** under each paper (questions list, jump-to-page, saved AI solutions) · leaderboard with your rank card · uploads up to **100 MB** · toasts for sign-in, upload, download, delete.
**Moderators** (`/moderator`) — see **only the work list an admin assigned**: review a paper (read it in full, approve, or reject with a reason), upload books & notes for a resource task, or a general task. Finishing sends it to the admin as **complete**. Every decision and upload carries the moderator's name.
**Admins** (`/admin`) — Overview (downloads today / month / 6 months / year, **day-by-day graph**, papers & downloads per program) · Review queue with **Rejected list** (accept again, or it is **deleted automatically after 3 days**) · Users & admins (filter, **sort by department**, **gift points**, **block / unblock**, make moderator) · **Moderators** (create an account with a password you choose, assign work, see completed work) · Books & notes (shows who added each item) · **Team page** (photo, role, group).
**Rejections** — whoever rejects (admin or moderator) writes a reason; the author sees it as a **pop-up on the home page** with the deadline to fix it.

### Roles
| | Student | Moderator | Admin |
|---|---|---|---|
| Browse, read, upload, earn points | ✔ | ✔ | ✔ |
| See / act on papers | own | **only papers on an open task for them** | all |
| Approve / reject | – | assigned papers | all (and accept rejected again) |
| Upload books & notes | – | while holding a resource task | ✔ |
| Statistics, users, gifting, blocking, team page | – | – | ✔ |
Roles are **signed Firebase claims** checked by the API on every request (never a client-editable field). **Admin** can only be granted from the command line (`make-admin`); the web UI can only create/remove **moderators**.

### Points
First sign-in **+10** (after the email code) · each approved upload **+10** (taken back if later rejected/deleted) · opening a paper **−5**, once per paper, then read & download freely · 0 points = can't open papers · admins can gift 1–1000. Reading is also gated because the browser must receive the file to show it.

## Free AI (optional) — what it does and doesn't
- **No AI needed:** when a paper is uploaded the server reads its text (pdf.js), detects numbered questions (English and Bangla) and indexes them → **AI search** works out of the box.
- **"Solve with AI"** needs a model. Use any OpenAI-compatible endpoint: **Ollama** on your own machine (free, private: `AI_BASE_URL=http://localhost:11434/v1`, `AI_MODEL=qwen2.5:3b`) or the free tiers of Groq / OpenRouter / Gemini. Answers are **saved**, so each question is solved once and then served to everyone instantly; each user is limited per day and the server runs only a few model calls at once.
- Limits to expect: scanned/photographed papers have no text (OCR is not included); PDFs made with old Bangla fonts (Bijoy/SutonnyMJ) extract as gibberish; small free models make mistakes — the UI labels every answer as AI-generated.

## Moderator accounts & passwords
Admin → **Moderators** → *Create*: email + a password you choose (or *Generate*). It is shown **once**, sent straight to Firebase (we never store it), and the moderator is **forced to choose their own** at first sign-in. This needs the Firebase **service account** in `FIREBASE_SERVICE_ACCOUNT_B64` (the only feature that does). Without it, make an existing user a moderator from the Users tab instead.

## Providers & email
| Thing | What to do |
|---|---|
| **Google** | Firebase → Authentication → Sign-in method → enable. |
| **Facebook** | developers.facebook.com app → App ID + Secret into Firebase → paste Firebase's redirect URI into the Facebook app → set the app **Live**. |
| **Apple** | Needs a paid Apple Developer account. Without it set `VITE_SOCIAL_PROVIDERS=google,facebook`. |
| **Authorized domains** | Firebase → Authentication → Settings → add your domain. |
| **Email codes** | `SMTP_URL`, `MAIL_FROM`, `OTP_SECRET` in `server/.env`. Turn the step off with `REQUIRE_EMAIL_OTP=false`. |

## Big files (up to 100 MB)
Uploads **stream to disk** (never held in memory), are checked in a single streaming pass (header, risky markers, SHA-256), and the reader opens files over ~20 MB **page by page using HTTP Range** instead of downloading them. `MAX_FILE_MB` (server) and `VITE_MAX_FILE_MB` (web) must match; the reverse proxy limit is 105 MB in `deploy/Caddyfile`. With `STORAGE_DRIVER=s3` (AWS S3 / Cloudflare R2 / MinIO) downloads go straight from the bucket through short-lived signed links — set a CORS rule on the bucket allowing `GET` + `Range` from your site.

## Speed and scale — honest numbers
- **"1 ms per request" can't be promised by any server** — the network alone costs 20–200 ms. What we do: public lists, stats, leaderboard, team and resources are answered **from memory** (a cache hit is a map lookup: well under 1 ms of server time), with `Cache-Control: s-maxage` so a CDN can answer without touching the server at all, ETags, compression, indexed queries and `Server-Timing` headers so you can **see** the server time per request in DevTools. Measure: `cd server && npm run loadtest -- http://localhost:5000/api/v1/questions 200 15` (it also prints p50/p90/p99).
- **100,000 people at once** is an architecture, not a switch, and I have not load-tested it. The design is ready for it: stateless API (photos are in MongoDB, files in S3/R2), `WEB_CONCURRENCY=0` for one worker per core, several servers behind a load balancer, a CDN in front for static files and public GETs, a MongoDB replica set (e.g. Atlas M10+), job locks so periodic work runs once. What's still yours to do for that scale: put Cloudflare (or similar) in front, use S3/R2 storage, run ≥2–4 API instances, and swap the in-memory rate-limit store for Redis (limits are per-instance today). Real visitors rarely arrive at the same second, but plan on measuring your own peak.

## Security model
- **Auth**: Firebase ID tokens as `Authorization: Bearer`; no cookies → no CSRF surface; verified server-side. The API holds **no secret** unless you enable account management.
- **Email code**: CSPRNG 6 digits, stored only as a keyed hash bound to the user, 10-min expiry, 5 tries per code, 60 s resend cooldown, 5 sends/hour, constant-time compare, single use; tied to the token's `auth_time` so each new sign-in needs a new code.
- **Blocking**: disables the Firebase account *and* is checked on every request, so a block takes effect immediately even for tokens still valid.
- **Input**: strict zod schemas on every body/query; regex-escaped search; admin-only routes need the signed claim; moderators are confined to their own tasks **on the server**.
- **Files**: PDFs — size cap, `%PDF-`, scripts/embedded files rejected, SHA-256 dedupe, random names, `nosniff` + sandbox CSP. Photos — JPG/PNG/WebP by magic bytes (no SVG), ≤300 KB, re-encoded in the browser (strips GPS), random names. AI text is rendered as plain text and the model is told to treat paper text as untrusted data.
- **Abuse limits**: generous per-IP ceiling (campuses share NAT), strict per-account limits on uploads, avatars, code requests, downloads, AI.

## Deploy (one box, HTTPS included)
```bash
npm run build
cp deploy/.env.example deploy/.env      # domain, Firebase ids, Mongo password, SMTP_URL, OTP_SECRET, (service account, AI)
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```
Elsewhere (Netlify/Vercel/…): set `VITE_API_URL`, copy the headers from `deploy/Caddyfile`, put the origin in `CORS_ORIGINS`. **Without S3 the PDFs live on disk — use a persistent volume.** For social previews, make `og:image` in `index.html` an absolute URL.

## Before you launch
1. Firebase: enable providers, authorized domains, restrict the Web API key. 2. SMTP + SPF/DKIM, send yourself a code. 3. Terms/Privacy reviewed with your university + a contact address. 4. Backups (MongoDB + files). 5. Tune the CSP in staging (Report-Only first). 6. Create your moderators and fill the Team page. 7. `npm uninstall axios daisyui framer-motion react-icons`.

## Not verified in my environment
No network or MongoDB, so I could not run `vite build`, start the API, send email, or try Facebook/Apple, pdf.js, S3, Ollama or the account-management calls against real services. What I did run: ESLint on everything (clean), import + translation checks (659 keys, English = Bangla), **29 server tests** (validation, OTP, streaming PDF check incl. a marker split across read chunks, question detection English/Bangla, statistics, the AI client against a stub server incl. the concurrency cap) and **5 reader tests**. Please run it once and report anything odd.

## Map
```
src/            web app: features/ (papers, reader, ai, about, moderator, admin, profile, auth, upload, leaderboard, resources)
server/src/     API: routes/, services/ (otp, points, moderation, accounts, extraction, ai, jobs, stats), models/, middleware/, storage/
public/         logos (UNIBANK lockup light/dark, UB mark), icons, manifest
deploy/         Caddyfile + docker-compose
```
