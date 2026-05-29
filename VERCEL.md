# Deploy portfolio to Vercel

This guide walks you through publishing **XueBin Zhang Portfolio** to [Vercel](https://vercel.com) with a free URL and optional custom domain.

---

## What you get (free)

| Feature | Details |
|--------|---------|
| **URL** | `https://your-project-name.vercel.app` |
| **HTTPS** | Automatic SSL certificate |
| **Deploys** | New build on every `git push` to `main` |
| **Custom domain** | Connect `yourname.com` in project settings (domain purchase is separate) |

---

## Prerequisites

- A [GitHub](https://github.com) account
- This project on your computer (`d:\Work\Freelancer\GoLance\Portfolio`)
- [Node.js](https://nodejs.org/) 18+ installed (for local build test)

---

## Step 1 — Test the build locally

Before deploying, confirm the production build works:

```bash
cd d:\Work\Freelancer\GoLance\Portfolio
npm install
npm run build
npm run preview
```

Open the URL shown in the terminal (usually `http://localhost:4173`).  
If the portfolio looks correct, you are ready for Vercel.

---

## Step 2 — Push code to GitHub

### 2.1 Create a new repository on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Repository name: e.g. `portfolio` or `xuebin-portfolio`
3. Visibility: **Public** (required for free Vercel on personal plan) or Private (Vercel still supports private repos)
4. Do **not** add README, `.gitignore`, or license (you already have them locally)
5. Click **Create repository**

### 2.2 Push from your PC

In PowerShell or terminal:

```bash
cd d:\Work\Freelancer\GoLance\Portfolio

git init
git add .
git commit -m "Initial portfolio for Vercel"

git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` and `YOUR_REPO_NAME` with your values.

> **Note:** If `git` is not installed, download [Git for Windows](https://git-scm.com/download/win).

---

## Step 3 — Import project on Vercel

1. Open [vercel.com](https://vercel.com) and sign up / log in with **Continue with GitHub**.
2. Authorize Vercel to access your GitHub account when prompted.
3. Click **Add New…** → **Project**.
4. Find your repository (`portfolio` or the name you chose) and click **Import**.

---

## Step 4 — Configure build settings

Vercel usually **auto-detects Vite**. Confirm these values on the import screen:

| Setting | Value |
|---------|--------|
| **Framework Preset** | Vite |
| **Root Directory** | `./` (leave default) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` (default) |

This repo includes `vercel.json` with the same settings, so you can leave defaults as-is.

### Environment variables

This portfolio does **not** need environment variables for a basic deploy.  
Skip **Environment Variables** unless you add API keys later (e.g. contact form service).

Click **Deploy**.

---

## Step 5 — First deployment

- Vercel installs dependencies, runs `npm run build`, and uploads the `dist` folder.
- Build typically takes **1–3 minutes**.
- When finished, you see **Congratulations** and a live link, e.g.  
  `https://xuebin-portfolio.vercel.app`

Open that link in **Chrome or Edge** (not only Cursor’s embedded preview).

---

## Step 6 — Update the site after changes

1. Edit files locally (main content: `src/data/portfolio.ts`).
2. Commit and push:

```bash
git add .
git commit -m "Update portfolio content"
git push
```

3. Vercel automatically starts a new deployment.  
4. Check progress: Vercel dashboard → your project → **Deployments**.

---

## Step 7 — Custom domain (optional)

Use this if you own a domain (e.g. `xuebinzhang.com`).

### 7.1 Add domain in Vercel

1. Vercel dashboard → your project → **Settings** → **Domains**
2. Enter your domain (e.g. `xuebinzhang.com` and `www.xuebinzhang.com`)
3. Click **Add**

### 7.2 Configure DNS at your registrar

Vercel shows the records you need. Common setup:

**Root domain (`example.com`):**

| Type | Name | Value |
|------|------|--------|
| `A` | `@` | `76.76.21.21` |

**WWW (`www.example.com`):**

| Type | Name | Value |
|------|------|--------|
| `CNAME` | `www` | `cname.vercel-dns.com` |

Or use Vercel nameservers if your registrar supports transferring DNS to Vercel.

### 7.3 Wait for SSL

DNS can take from a few minutes up to 48 hours. Vercel issues HTTPS automatically when DNS is correct.

---

## Project files used by Vercel

| File | Purpose |
|------|---------|
| `vercel.json` | Build command, output folder, SPA rewrites |
| `package.json` | `npm run build` script |
| `dist/` | Generated on Vercel during build (not committed to Git) |

### `vercel.json` in this repo

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

The `rewrites` rule ensures all routes serve `index.html` (useful if you add client-side routing later).

---

## Rename your free `.vercel.app` URL

1. Project → **Settings** → **Domains**
2. Under **Vercel Domain**, click the **⋯** menu on `your-project.vercel.app`
3. Choose **Edit** and set a preferred subdomain (if available), e.g. `xuebin-zhang.vercel.app`

---

## Troubleshooting

### Build fails on Vercel

1. Open the failed deployment → **Building** log.
2. Common fixes:
   - Ensure `package.json` has `"build": "tsc -b && vite build"`.
   - Run `npm run build` locally and fix TypeScript errors first.
   - Node version: Project **Settings** → **General** → **Node.js Version** → set **20.x**.

### Site works locally but blank on Vercel

- Hard refresh: **Ctrl+Shift+R**
- Check browser **Console** (F12) on the live URL
- Confirm **Output Directory** is `dist`, not `build` or `public`

### `404` on refresh or direct URL

- Confirm `vercel.json` includes the `rewrites` section (already in this repo).
- Redeploy after changing `vercel.json`.

### Wrong port / localhost in browser

- Always use the **Vercel URL** (`https://….vercel.app`), not `localhost`, after deployment.

### Git push does not trigger deploy

- Vercel → **Settings** → **Git** → confirm the correct repo and production branch (`main`).
- Check GitHub: Vercel app must have access to the repository.

---

## Deploy without GitHub (CLI alternative)

If you prefer not to use GitHub integration:

```bash
npm install -g vercel
cd d:\Work\Freelancer\GoLance\Portfolio
vercel login
vercel
```

Follow prompts. For production:

```bash
vercel --prod
```

---

## Checklist

- [ ] `npm run build` succeeds locally  
- [ ] Code pushed to GitHub  
- [ ] Vercel project imported from GitHub  
- [ ] Build command: `npm run build`, output: `dist`  
- [ ] Live URL opens in external browser  
- [ ] (Optional) Custom domain added and DNS configured  

---

## Useful links

- [Vercel documentation](https://vercel.com/docs)
- [Vite on Vercel](https://vercel.com/docs/frameworks/vite)
- [Custom domains](https://vercel.com/docs/projects/domains)
- [Vercel dashboard](https://vercel.com/dashboard)

---

## Quick reference

```bash
# Local test
npm run build && npm run preview

# Update live site
git add .
git commit -m "Your message"
git push
```

Live site URL: **Vercel dashboard → Project → Visit**
