# 🌿 Nency & Kavan's Baby Shower — Web App

A beautiful, production-ready baby shower invitation + RSVP app with real-time Firebase backend.

---

## Features

- 💌 Elegant botanical invitation card
- 📋 RSVP form (name, email, phone, guests, children, dietary, message)
- 🔥 Firebase Realtime Database — RSVPs save instantly, visible in real-time
- 📊 Host Dashboard (password: `thefamily`) with live stats + CSV export
- 📧 One-click reminder email to all attending guests (BCC)
- 📤 Share panel — copy text, WhatsApp, Email
- 📱 Fully responsive (mobile-first)

---

## Local Development

```bash
npm install
npm start
# Opens at http://localhost:3000
```

---

## Deploy to Netlify

### Option A — Netlify CLI (fastest)

```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=build
```

### Option B — Netlify Dashboard (drag & drop)

1. Run `npm run build` — this creates a `build/` folder
2. Go to [app.netlify.com](https://app.netlify.com)
3. Drag the `build/` folder onto the Netlify deploy area
4. Done — your site is live! 🎉

### Option C — Connect GitHub (auto-deploy)

1. Push this project to a GitHub repo
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**
3. Select your repo
4. Build settings are already in `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `build`
5. Deploy — every `git push` auto-deploys!

---

## Firebase Setup

Your Firebase project is already configured in `src/firebase.js`.

Make sure your Firebase Realtime Database rules allow read/write. For this event app, open rules work fine:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

To update rules: Firebase Console → Realtime Database → Rules → Publish.

---

## Host Dashboard

- Click **🔒 Host Dashboard** at the bottom of the invite page
- Password: **`thefamily`**
- See real-time RSVP stats, guest list, export CSV, send reminder email

---

## Customization

| File | What to change |
|------|---------------|
| `src/App.jsx` | Event details, date, location, host name |
| `src/App.jsx` | Host password (search `thefamily`) |
| `src/firebase.js` | Firebase project config |
