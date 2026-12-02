# How Hackers Steal Your Password

Cybersecurity presentation (simple English + Arabic translations).

**إعداد:** محمد الدره وعد إبراهيم · أحمد صائب إدريس  
**بإشراف:** د. فراس شوكت حامد

Public static site — no login, no backend.

## Quick local preview

```bash
# from the repo root
python3 -m http.server 8080
# open http://127.0.0.1:8080
```

## Deploy to Vercel (public URL to share)

### Option A — Vercel Dashboard

1. Push this repo to GitHub.
2. Open [https://vercel.com/new](https://vercel.com/new) and sign in with GitHub.
3. **Import** this repository.
4. Framework Preset: **Other** (static HTML).
5. Root Directory: `.`
6. Build Command: empty · Output Directory: empty / `.`
7. Click **Deploy**.
8. Copy the public URL (example: `https://your-project.vercel.app`) and share it.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

No environment variables required.

## Features

- Opening credits with presenter names + supervisor
- 7 slides · Next/Previous · keyboard · fullscreen · smooth transitions
- Interactive phishing demo · sample password checker · quiz
- Arabic translations + Arabic speaker notes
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

The password checker uses **sample passwords only**. Never enter real credentials.
