# Deploy your portfolio (free)

Your site is a static Vite build (`npm run build` → `dist/` folder). Host it for **free** with a URL like `yourname.vercel.app`.

---

## Option A — Vercel (recommended)

**Full guide:** **[VERCEL.md](./VERCEL.md)** (GitHub setup, build settings, custom domain, troubleshooting).

**Free URL:** `https://your-project.vercel.app`

---

## Option B — Netlify

**Free URL:** `https://random-name.netlify.app` (you can rename it in site settings).

1. Push code to GitHub.
2. [netlify.com](https://www.netlify.com) → Sign up → **Add new site** → **Import from Git**.
3. Build: `npm run build`, Publish: `dist`.
4. Deploy.

`netlify.toml` in this repo is already configured.

---

## Option C — GitHub Pages

**Free URL:** `https://YOUR_USERNAME.github.io/REPO_NAME/`

1. Push to GitHub repo named e.g. `portfolio`.
2. In `vite.config.ts`, set `base: '/portfolio/'` (must match repo name).
3. Add to `package.json` scripts: `"deploy": "npm run build && npx gh-pages -d dist"`
4. Run `npm install -D gh-pages` then `npm run deploy`.
5. GitHub repo → **Settings** → **Pages** → source: `gh-pages` branch.

---

## Option D — Cloudflare Pages

**Free URL:** `https://your-project.pages.dev`

1. Push to GitHub.
2. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → Connect Git.
3. Build: `npm run build`, Output: `dist`.

---

## Before you deploy

```bash
npm run build
npm run preview
```

Open the preview URL and confirm the site looks correct.

---

## Update site content

Edit `src/data/portfolio.ts`, commit, and push — hosting will rebuild automatically (Vercel/Netlify/Cloudflare).

---

## Truly “free” custom domain?

- **Free subdomain** (no cost): `.vercel.app`, `.netlify.app`, `.pages.dev`, `.github.io`
- **Your own name** (e.g. `xuebinzhang.dev`): buy a domain once (~$10–15/year); hosting and SSL stay free on Vercel/Netlify/Cloudflare.

There is no reliable fully-free `.com` registrar anymore; use a free subdomain or a paid domain.
