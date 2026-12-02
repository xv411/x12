# How Hackers Steal Your Password

Cybersecurity presentation site (English only).

**Prepared by:** Mohammed Al-Durra Waad Ibrahim · Ahmed Saeb Idris  
**Supervised by:** Dr. Firas Shawkat Hamid

Public static site — no login, no backend. 7 slides; last slide shows student names and “Thank you for listening. Any questions?”

## Quick local preview

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080
```

## Deploy to Vercel (public URL)

1. Push this repo to GitHub.
2. Open [https://vercel.com/new](https://vercel.com/new) and sign in with GitHub.
3. Import this repository.
4. Framework: **Other** · Root: `.` · Build empty.
5. Deploy and share the `*.vercel.app` URL.

Or CLI:

```bash
npm i -g vercel
vercel login
vercel --prod
```

## Features

- Opening credits with English names + supervisor
- 6 slides · Next/Previous · keyboard · fullscreen · smooth transitions
- Interactive phishing demo · sample password checker
- Responsive for phones, tablets, and desktop

## Structure

```
index.html
css/styles.css
js/app.js
vercel.json
README.md
```
