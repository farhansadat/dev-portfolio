# Farhan Sadat · Software Portfolio

A browsable index of my software projects. Each entry explains what the project does, identifies its tech stack, and links to the source and a live demo when one is available.

## Featured project

| Project | What it does | Stack | Source |
| :--- | :--- | :--- | :--- |
| **Luna** | Tracks accounts, transactions, spending, and savings goals in one personal finance dashboard. | React, TypeScript, Tailwind CSS, Supabase | [Source](https://github.com/farhansadat/Luna-Expense-Tracker) · [Try Luna](https://luna-try-demo.gentleoats16.chatgpt.site/) |

The live Luna demo uses the original dashboard UI with fictional data, no sign-in, and browser-local edits. AI and receipt uploads are disabled in this public demo. See the [rebuild instructions](demos/luna/README.md). The original Luna application is maintained separately.

The portfolio is a static site: it loads the project catalog locally and filters it in the browser. It has no database, account system, API keys, or npm dependencies. Theme preference is stored in the browser.

The home page includes a procedural 3D orbit drawn on Canvas. It has a pause control, respects reduced-motion preferences and pauses when it leaves the viewport. The project gallery and Luna demo work independently of the hero animation.

## Run locally

```bash
git clone https://github.com/farhansadat/dev-portfolio.git
cd dev-portfolio
python3 -m http.server 8000 --directory web
```

Open [localhost:8000](http://localhost:8000). Any static file server can serve `web/`, and `web/index.html` can also be opened directly for a quick look. Node is only required for build and repository checks.

## Build and verify

With Node.js 22:

```bash
npm run build
npm test
```

The build produces `dist/`. Tests check JavaScript syntax, local build assets, and the project catalog. GitHub Actions runs the same checks on pushes and pull requests.

| Path | Purpose |
| :--- | :--- |
| `web/index.html` and `web/style.css` | Page structure, styling, and responsive layout |
| `web/projects.js` | Project catalog, status, visuals, repository and demo links |
| `web/app.js` | Gallery search, filters, project detail views, and theme |
| `web/orbit.js` | Procedural 3D hero renderer and motion preferences |
| `demos/luna/` | Reproducible adaptation of the original Luna dashboard |
| `scripts/` | Build and automated checks |
| `.github/workflows/` | CI and GitHub Pages deployment |

## Add a project

Add one entry to `web/projects.js` with a unique ID, a short description, a category, technologies, and the source URL. Put an approved screenshot or a clearly labeled illustration under `web/assets/` and include alt text. Leave the demo field empty until the deployed app has been checked. The gallery and project detail view use the same catalog.

## Deploy

Public hosting is not enabled by this PR. To deploy after review, set this repository’s **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The deployment workflow builds and tests the site before publishing it. Use **Actions → Deploy portfolio → Run workflow** to publish an existing reviewed commit, or merge a later change into `main`.

Keep unfinished work on a branch and open a PR for review. Review and merge from your GitHub account; do not commit secrets or personal contact details.
