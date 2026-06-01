# Rathna Koushal Janamanchi — VLSI Portfolio Website

A single-page, animated portfolio with a **silicon-die theme**, a **talking AI assistant**
("SiliconGuide") that explains every section of the CV, and a **real contact backend**.

```
portfolio/
├── index.html          ← the entire website (self-contained, just open it)
└── backend/            ← optional Node.js email backend for the contact form
    ├── server.js
    ├── package.json
    └── .env.example
```

---

## 1. See it instantly
Just **double-click `index.html`** — it opens in any browser. No build step, no install.
The AI guide, animations, and form all work offline (the form falls back to opening your
email app until you connect the backend below).

> The AI assistant speaks using your browser's built-in voice engine (Web Speech API).
> Voice works best in Chrome/Edge. You can mute it with the 🔊 toggle in the chat panel.

---

## 2. Put it online (free)
The site is a static file, so any static host works:

- **Netlify / Vercel:** drag the folder onto their dashboard → done.
- **GitHub Pages:** push to a repo, enable Pages on the `main` branch.
- **Cloudflare Pages:** connect the repo, no build command needed.

---

## 3. Make the contact form send real email
By default the form opens the visitor's email app. To get **one-click sending straight
to your inbox**, deploy the small backend:

### a) Configure
```bash
cd backend
cp .env.example .env
```
Open `.env` and fill in:
- `OWNER_EMAIL` — where messages arrive (already set to your Gmail).
- For Gmail: turn on 2-Step Verification, then create an **App Password** at
  https://myaccount.google.com/apppasswords and paste it into `SMTP_PASS`.

### b) Run locally to test
```bash
npm install
npm start
# → "Contact backend running on :5000"
```

### c) Deploy the backend (free tiers available)
- **Render.com**: New → Web Service → point at the `backend` folder →
  Build `npm install`, Start `npm start`. Add the `.env` values as Environment Variables.
- **Railway / Fly.io / Cyclic**: similar — Node service, set the env vars.

### d) Connect it to the site
Open `index.html`, find this line near the top of the `<script>`:
```js
const CONTACT_ENDPOINT = "";
```
Set it to your deployed URL, e.g.:
```js
const CONTACT_ENDPOINT = "https://your-app.onrender.com/api/contact";
```
Re-upload `index.html`. The form now sends email directly. 🎉

---

## 4. Customizing content
All CV content lives in one place — the `const DATA = { ... }` object inside `index.html`'s
`<script>`. Edit the skills, projects, patents, experience, achievements, and certs there.
The AI assistant's narration scripts are in the `NARRATION` object, and its Q&A knowledge
base is the `KB` array — update those to match any content changes.

To change colors, edit the CSS variables in `:root { ... }` at the top of the file
(`--cyan`, `--gold`, `--bg`, etc.).

---

## Notes
- No tracking, no external dependencies except Google Fonts.
- The backend includes rate-limiting (5 messages / 10 min per IP) and basic input
  sanitisation to reduce spam.
- Never commit your real `.env` — only `.env.example` is meant to be shared.
