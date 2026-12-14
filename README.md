# Daniel Mylez — artist site

A gospel artist portfolio with a real music player: catalogue, releases, lyrics,
videos, events, press/booking, and an admin studio where Daniel can publish new
music himself.

Built with **React (Next.js 16 App Router) + Tailwind CSS + Node API routes +
MongoDB (Mongoose)** — the MERN stack in a single deployable app.

---

## What's inside

| Area | Detail |
| --- | --- |
| Public site | `/` home, `/music`, `/music/[slug]`, `/videos`, `/liked`, `/about`, `/events`, `/contact` |
| Player | Persistent bottom player, queue panel with reordering, shuffle, repeat (off/all/one), seek, volume, media-session (lock screen) support |
| Library | Hearts on every track and in the player; liked songs saved in the browser at `/liked` |
| Catalogue | Instant search on `/music` by title, album, genre or year |
| Admin | `/admin` — sign in, add/edit/delete tracks, events and videos, edit bio/contact/socials |
| Uploads | Audio + images, magic-byte validated, Cloudinary in production (local disk in dev) |
| Data | MongoDB via Mongoose; falls back to the starter catalogue when no DB is configured |
| SEO | Per-page metadata, Open Graph/Twitter cards, sitemap-friendly routes |

## Run it

```bash
npm install
cp .env.example .env.local   # Windows: Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. It works immediately in **demo mode**, using the
starter catalogue and cover art in `public/covers`.

### Demo admin login

`.env.local` currently has:

```
ADMIN_EMAIL="admin@danielmylez.test"
ADMIN_PASSWORD="studio1234"
```

Change both before deploying. The admin panel opens at `/admin`.

## Connect MongoDB (to let Daniel edit)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Copy the connection string into `.env.local`:

```env
MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/danielmylez"
```

3. Restart `npm run dev`, sign in at `/admin`, and press **Import starter
   catalogue** once. The 37 releases, site bio and settings are copied into the
   database and become editable.

Without `MONGODB_URI` the site keeps working read-only from `lib/seed.ts`.

## Uploads

In development, uploads are written to `public/uploads` and work with no setup.

In production (Vercel's filesystem is read-only) set one of:

```env
CLOUDINARY_URL="cloudinary://API_KEY:API_SECRET@CLOUD_NAME"
```

or the three separate values. The upload route validates file type by magic
bytes, caps images at 6 MB and audio at 30 MB, and returns a permanent URL.

## Deploy

Three free services do the work: **Vercel** hosts the app, **MongoDB Atlas** stores
the content, **Cloudinary** stores admin uploads. Roughly 30–40 minutes the first
time.

### 1. MongoDB Atlas (content database)

1. Sign up at [cloud.mongodb.com](https://cloud.mongodb.com) and create a free
   **M0** cluster.
2. **Database Access → Add New Database User**: username `danielmylez`, click
   *Autogenerate Secure Password*, role *Read and write to any database*. Keep the
   password to letters and numbers — `@ : / ? # [ ] %` break the URI.
3. **Network Access → Add IP Address → Allow access from anywhere**
   (`0.0.0.0/0`). Vercel functions have no fixed IP, so the database password is
   what protects it; make it long.
4. **Database → Connect → Drivers** and copy the `mongodb+srv://…` string, then add
   the database name before the `?`:

   ```env
   MONGODB_URI="mongodb+srv://danielmylez:PASSWORD@cluster0.xxxxx.mongodb.net/danielmylez?retryWrites=true&w=majority"
   ```

5. Put it in `.env.local`, restart `npm run dev`, sign in at `/admin`, and press
   **Import starter catalogue**. The 37 releases, videos, site bio and settings are
   copied into MongoDB and become editable. `lib/seed.ts` stays as the fallback if
   the database is ever unreachable.

### 2. Real admin credentials

Replace the demo login before anything is public — in `.env.local` now, and in
Vercel later:

```env
ADMIN_EMAIL="daniel@example.com"
ADMIN_PASSWORD="a-long-password-you-will-actually-remember"
AUTH_SECRET="a-long-random-string"
```

Generate the secret in PowerShell:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object { [char]$_ })
```

`ADMIN_PASSWORD_HASH` can replace `ADMIN_PASSWORD` if you would rather not keep the
plaintext in the env; generate it with:

```powershell
node -e "const{scryptSync,randomBytes}=require('node:crypto');const s=randomBytes(16).toString('hex');console.log(s+':'+scryptSync('YOUR-PASSWORD',s,64).toString('hex'))"
```

### 3. Cloudinary (admin uploads)

Vercel's filesystem is read-only, so uploads must go to Cloudinary. The free plan
(25 GB) is plenty.

1. Sign up at [cloudinary.com](https://cloudinary.com) → **Dashboard** → copy the
   *API Environment variable* (`cloudinary://API_KEY:API_SECRET@CLOUD_NAME`).
2. In Vercel add `CLOUDINARY_URL` with that value (or the three separate
   `CLOUDINARY_*` values).
3. Add the API key to a role with upload permission (**Settings → API Keys →
   Assign role → Master Admin**) — a key without *create* rights fails with
   `403 missing permissions`.

Admin uploads are signed by `/api/admin/upload/sign` and posted **browser →
Cloudinary**, so songs larger than Vercel's 4.5 MB function body limit work. The
API secret stays server-side.

Without it, text edits still work; only file uploads fail. The music already in
`public/audio` is served by the deployment and does not need Cloudinary.

### 4. Push the site as its own GitHub repo

The project currently sits inside the `Crr` repo with unrelated work, so give it a
fresh repo:

```bash
cd gospel-portfolio
git init -b main
git add .
git commit -m "Daniel Mylez portfolio site"
```

Create an empty repo on GitHub (for example `daniel-mylez-site`), then:

```bash
git remote add origin https://github.com/ebubexo1/daniel-mylez-site.git
git push -u origin main
```

`.env.local`, `node_modules` and `.next` are gitignored. Check `git status` before
the first push; nothing secret should be staged. (If you prefer to keep using
`Crr`, import that repo in Vercel and set **Root Directory** to
`gospel-portfolio` — but the new repo is cleaner.)

### 5. Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
   Framework preset **Next.js** is detected; leave build settings untouched and do
   not set a root directory.
2. **Environment Variables** (Production *and* Preview): `MONGODB_URI`,
   `ADMIN_EMAIL`, `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`), `AUTH_SECRET`,
   `CLOUDINARY_URL`, `NEXT_PUBLIC_SITE_URL=https://danielmylez.com`.
3. **Deploy** (~2 minutes). The audio and cover art ship with the deployment.
4. Open the deployment URL → `/admin` → sign in with the new credentials → press
   **Import starter catalogue** (safe to press more than once; it skips existing
   tracks).
5. **Settings → Domains** → add `danielmylez.com` and `www.danielmylez.com`. At the
   registrar, either point the apex `A` record at `76.76.21.21` and `www` `CNAME` at
   `cname.vercel-dns.com`, or switch the nameservers to Vercel's. HTTPS is issued
   automatically.
6. Confirm `NEXT_PUBLIC_SITE_URL` matches the live domain, then
   **Deployments → ⋯ → Redeploy** so share previews use the right URL.

### After the first deploy

- `/admin` rejects the old demo password and accepts the new one.
- Import succeeds; rename a track in `/admin → Tracks`, refresh the site, undo it.
- Upload a photo and check the URL is on `res.cloudinary.com`.
- Play a full song and a preview, search `/music`, heart something, open `/liked`.

### Troubleshooting

- **`querySrv ECONNREFUSED` locally, works in production** — some VPNs/DNS agents
  point the OS resolver at `127.0.0.1`, which Node cannot query. Set
  `MONGODB_DNS_SERVERS="8.8.8.8,1.1.1.1"` in `.env.local` (never in Vercel).
  `node --env-file=.env.local scripts/check-db.mjs` prints the connection,
  database name and document counts for a quick check.
- **Import says "Could not reach MongoDB"** — Atlas IP allowlist, wrong password,
  or the cluster is still provisioning. Wait 15 seconds and retry; the app retries
  automatically instead of caching the failure.
- **Uploads fail in production** — `CLOUDINARY_URL` is missing on Vercel.

### Things to know

- Atlas **M0** is 512 MB — far more than text content needs. Keep the password long
  since the cluster accepts connections from anywhere.
- `public/audio` is ~35 MB. Vercel's free plan includes 100 GB of transfer a month;
  that is fine for a portfolio, but if the songs get heavy traffic move them to
  Cloudinary or Cloudflare R2 later.
- The database is optional at runtime: without `MONGODB_URI` the live site still
  renders from `lib/seed.ts`, but the admin panel can't save changes.

## Replacing the placeholders

| Where | What |
| --- | --- |
| `/admin → Settings` | Booking email, phone, WhatsApp, socials, bio, press note — the booking form stays hidden until an email is set |
| `/admin → Tracks` | Swap the remaining Apple Music previews for Daniel's masters (eight full songs already live in `public/audio`) |
| `/admin → Videos` | Paste YouTube links — they play inline on `/videos` and on the matching song page |
| `/admin → Events` | Add upcoming dates; the home page and `/events` update |

Photos live in `public/photos` (`daniel-portrait.jpg`, `daniel-press-car.jpg`) —
replace them with higher-resolution originals when they arrive, keeping the
same file names.

Eight songs already stream in full from `public/audio` (EXTRAORDINARY, FAVOUR,
JESUS IS THE KING, Life Is Spiritual (Remix), Over Do, The Victory, Spirit Man,
Oga Jesus). The remaining tracks use Apple Music 30-second previews until the
masters arrive — they are for preview/demo only, so swap them in as files come
through (or upload them in `/admin → Tracks`).

“Over Do” (with Egar Boi) is not on Daniel's Apple Music page, so it is listed as
**Unreleased** with no date. Confirm with Daniel that it is his to publish and
what year it should carry; set both in `lib/seed.ts` / `/admin → Tracks` before
launch. Its cover is a generated placeholder (`public/covers/over-do.svg`) — swap
in the real artwork when available.

The seed mirrors Daniel's Apple Music profile (37 releases). To check for new
releases: `node scripts/find-missing.mjs` prints anything on Apple that is not in
`lib/seed.ts`; `scripts/fetch-missing-covers.mjs` downloads the matching 1200×1200
artwork. Cover and preview URLs are public Apple assets, so re-run the scripts
rather than hand-copying long URLs.

Before adding a new audio file, `node scripts/inspect-audio.mjs` (edit its filename
filters first) prints the tag, length and bitrate, so the seed's `durationMs`
matches the real file and a low-quality rip is caught early.

## Notes

- Cover art in `public/covers` is the artist's own release artwork from Apple
  Music. Keep it, or replace it with the label's press images.
- No analytics, cookies or tracking by default. Add Plausible/Vercel Analytics
  if Daniel wants numbers.
- The booking form opens the visitor's email app (`mailto:`) — no backend
  needed, no messages stored. Swap for Resend/Formspree if he wants a proper
  inbox.
