# Kulineriku — Culinary Ecosystem MVP

> Marketplace kuliner B2C · Suplai usaha & Beli Kolektif B2B · Kolaborasi UMKM · Katering Acara

A modern, lightweight, responsive single-codebase web application for a unified Indonesian culinary marketplace and MSME (UMKM) collaboration platform. Built with **Vanilla JavaScript, HTML5, and CSS3** — no frameworks, no build step.

---

## ✨ Highlights

- **Two audiences, one platform**: end consumers (B2C) and culinary MSMEs (B2B).
- **Interactive marketplace** with three tabs (B2C, B2B, Kolaborasi & Beli Kolektif), filterable chips, live search, and clickable seller Trust Profiles.
- **Event catering calculator** with form validation, live summary, and single-UMKM / multi-UMKM fulfillment options.
- **Admin / UMKM dashboard** (`admin.html`) with demo-only auth and full CRUD for products, supplies, collaborations, group buys, catering inquiries, microblog articles, and sellers — persisted to `localStorage`.
- **Ambient 3D background** using Three.js with WebGPU renderer (auto-falls back to WebGL, then to a static CSS gradient).
- **Accessibility**: WCAG AA contrast, semantic HTML5, ARIA tablist/dialog patterns, keyboard navigation, `prefers-reduced-motion`, skip link.
- **Fully responsive**: bento grids collapse, mobile nav drawer, fluid `clamp()` typography.
- **Deploy anywhere**: Vercel, Netlify, GitHub Pages — zero config.

---

## 📁 Project Structure

```
kulineriku-mvp/
├── index.html              # Public platform
├── admin.html              # Admin / UMKM dashboard
├── css/
│   └── style.css           # Design system (warm bento-grid, responsive)
├── js/
│   ├── data.js             # Seed data + localStorage persistence layer
│   ├── three-bg.js         # Three.js ambient background (WebGPU → WebGL → none)
│   ├── app.js              # Public platform interactivity
│   └── admin.js            # Dashboard: login, metrics, full CRUD
├── vercel.json             # Vercel static config (cleanUrls + security headers)
├── netlify.toml            # Netlify static config (publish = ".")
├── .nojekyll               # Disables Jekyll on GitHub Pages
├── README.md               # This file
└── kulineriku-mvp.zip      # Packaged deliverable (if generated)
```

---

## 🚀 Local Setup

No package manager, no build step. Pick any of these:

### Option A — Open directly
Double-click `index.html`. It runs in any modern browser.

> Note: ES module `importmap` for Three.js requires serving over `http(s)://` in some browsers. If the 3D background does not render when opening via `file://`, use Option B. The rest of the site works either way.

### Option B — Static server (recommended)

```bash
# Python 3
cd kulineriku-mvp
python3 -m http.server 8080

# or Node (no install)
npx serve .

# or PHP
php -S localhost:8080
```

Then open <http://localhost:8080>.

---

## 🔐 Demo Admin Login

Open `admin.html` and sign in with:

| Field    | Value        |
|----------|--------------|
| Username | `admin`      |
| Password | `kulineriku` |

> ⚠ **Demonstration only.** Authentication uses browser `localStorage` and is **not** production-secure. Do not store real credentials or sensitive data. Use the **Reset Demo Data** button in the dashboard to restore the original seed at any time.

---

## 🌐 Deployment

The project ships with configs for three platforms. Pick one — no code changes required.

### Vercel
1. Push the project to a Git repository (GitHub / GitLab / Bitbucket).
2. Go to <https://vercel.com> → **Add New… → Project** → import the repo.
3. Vercel auto-detects the static setup from `vercel.json`. No build command, no output directory needed (root is published).
4. Click **Deploy**. Your site is live on `*.vercel.app`.

Alternative CLI:
```bash
npm i -g vercel
vercel        # preview
vercel --prod # production
```

### Netlify
1. Push the project to a Git repository.
2. Go to <https://app.netlify.com> → **Add new site → Import an existing project**.
3. Settings (auto-filled from `netlify.toml`):
   - **Build command**: *(leave empty)*
   - **Publish directory**: `.`
4. Click **Deploy site**.

Alternative drag-and-drop: open <https://app.netlify.com/drop> and drop the `kulineriku-mvp` folder.

### GitHub Pages
1. Push the project to a GitHub repository (e.g. `kulineriku-mvp`).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**:
   - **Source**: *Deploy from a branch*
   - **Branch**: `main` / `root` → **Save**.
4. Wait ~1 minute. Your site appears at `https://<username>.github.io/<repo>/`.

> The `.nojekyll` file in this repo ensures files starting with `_` or using a non-Jekyll layout are served as-is. All asset paths are relative (`./css/…`, `./js/…`) so the site works correctly on a project subpath.

---

## 🎨 Design System

| Token       | Value      | Usage                                  |
|-------------|------------|----------------------------------------|
| Cream       | `#F7F3EE`  | Background / base (60%)                |
| Sand        | `#D3BBA3`  | Warm accents                           |
| Olive       | `#8B865C`  | Secondary / surface (30%)              |
| Terracotta  | `#D87355`  | Accent / CTA (10%)                     |
| Navy        | `#0F1B36`  | Text / dark neutral                    |

**Typography**: Playfair Display (editorial headings) + Inter (UI & body), both from Google Fonts.

**Motion**: Three.js renders a subtle ambient layer of stylized, food-inspired floating shapes (sphere, torus, capsule, cone, box, dodecahedron, icosahedron, torus-knot). It prefers WebGPU, falls back to WebGL, and gracefully no-ops if neither is available. `prefers-reduced-motion` renders a single static frame; the tab pauses rendering when hidden.

---

## ♿ Accessibility

- Semantic HTML5: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`.
- ARIA tablist pattern for the marketplace tabs; `aria-modal` dialogs with focus-trap basics (Esc to close, focus restore).
- WCAG AA color contrast across cream / olive / terracotta / navy combinations.
- Keyboard-accessible cards (Enter / Space), filter chips (`aria-pressed`), live regions (`aria-live`) for loading states.
- Skip-to-content link; visible focus rings.

---

## 🧩 Tech Notes

- **No frameworks.** Plain HTML, CSS, and ES6+ JavaScript.
- **No npm.** Three.js is loaded from the unpkg CDN via an [importmap](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) declared in `index.html` and `admin.html`.
- **State**: seed data lives in `js/data.js` and is mirrored to `localStorage` under `kulineriku.db.v1`. Admin mutations persist there; the public site reads the same store so dashboard changes reflect instantly (after a reload).
- **Loading / empty / error states** are present on every dynamic surface (marketplace grids, catering form, testimonials, blog, admin tables).
- **Mobile**: collapsible mobile menu, responsive bento grids, fluid typography with `clamp()`, no fixed-width containers.

---

## ⚠ Demonstration Content

All names, prices, reviews, transactions, and testimonials in `js/data.js` are **fictional samples** created for demo purposes. The UI labels this clearly (e.g. "Konten demonstrasi" badges). Replace with real data before any production use.

---

## 📄 License

MIT — free to use, modify, and distribute. Provided as-is with no warranty.

© 2026 Kulineriku. Built as an MVP demonstration.
