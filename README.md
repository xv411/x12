# How Hackers Steal Your Password

University English cybersecurity presentation (simple English + Arabic translations).

**Presented by:** Mohammed Al-Durra Waad Ibrahim · Ahmed Saeb Idris

Public static site — no login, no backend.

## Quick local preview

```bash
# from the repo root
python3 -m http.server 8080
# open http://127.0.0.1:8080
```

Or open `index.html` directly in a browser (some browsers restrict modules; the HTTP server is preferred).

## Deploy to Vercel (public URL)

### Option A — Vercel Dashboard (easiest)

1. Push this repo to GitHub (already done if you use this PR).
2. Go to [https://vercel.com/new](https://vercel.com/new) and sign in (GitHub).
3. **Import** this repository.
4. Framework Preset: **Other** (static HTML).
5. Root Directory: leave as `.` (repo root — `index.html` is at the root).
6. Build Command: leave **empty**.
7. Output Directory: leave **empty** / `.`
8. Click **Deploy**.
9. Copy the public URL (example: `https://your-project.vercel.app`).

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel          # preview deployment
vercel --prod   # production public URL
```

No environment variables or secrets are required.

## Features

- 7 slides with Next / Previous + keyboard (← →, Space, F, N, L)
- Fullscreen mode
- Animated progress bar + matrix code background
- Interactive phishing demo
- Sample-only password strength checker
- Interactive quiz (5 questions)
- Arabic speaker notes + EN/ع translations toggle
- Responsive (phone / tablet / desktop)

## Project structure

```
index.html      # presentation
css/styles.css  # theme & layout
js/app.js       # navigation, demos, quiz
vercel.json     # static hosting headers
README.md       # this file
```

## Safety note

The password checker uses **sample passwords only**. Never enter real credentials on this site (or any demo).
