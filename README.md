# Farhan Sadat · Software Portfolio

A browsable index of my software projects. Each entry explains what the project does, identifies its tech stack, and links to the source and a live demo when one is available.

## Projects

| Project | What it does | Stack | Source |
| :--- | :--- | :--- | :--- |
| **Luna** | Tracks accounts, transactions, spending, and savings goals in one personal finance dashboard. | React, TypeScript, Tailwind CSS, Supabase | [Source](https://github.com/farhansadat/Luna-Expense-Tracker) · [Try Luna](https://luna-try-demo.gentleoats16.chatgpt.site/) |
| **StormSight** | Weather dashboard with city search, forecasts, and maps. | JavaScript, OpenWeatherMap, Netlify Functions | [Source](https://github.com/farhansadat/StormSight) · [Open StormSight](https://stormsight.netlify.app/) |
| **QueueUp Pro** | QR-based intake and real-time queue management. | React, TypeScript, Tailwind CSS, Express | [Source](https://github.com/farhansadat/Queup) |
| **Original Developer Portfolio** | Earlier React portfolio with animated sections and GitHub project fetching. | React, TypeScript, Tailwind CSS, Framer Motion | [Source](https://github.com/farhansadat/Developer-Portfolio) |
| **Developer portfolio** | Presents the project library, case studies, and demos. | HTML, CSS, JavaScript | [Source](https://github.com/farhansadat/dev-portfolio) |

The live Luna demo uses the original dashboard UI with fictional data, a local-only mock sign-in, and browser-local edits. AI and receipt uploads are disabled in this public demo. See the [rebuild instructions](demos/luna/README.md). The original Luna application is maintained separately.

The portfolio is a static site: it loads the project catalog locally and filters it in the browser. It has no database, account system, API keys, or npm dependencies. Music search calls the public Openverse API from the browser; selected audio streams directly from its provider. Theme preference is stored in the browser.

The homepage has a custom FS monogram with pointer-responsive 3D motion, a bright particle field, and quick links to Luna, the Listening Room, and the Playroom. The listening room at `#sound` has a walnut-style turntable with a hinged dust cover that opens during playback, Openverse music search, a manual queue, attribution links, five original browser-synthesized instrumentals, and clickable sleeves for every distinct track played during the visit. Visitors can also play local audio; files are not uploaded. No audio autoplays. The homepage walkthrough has two paths and the slash key opens quick navigation. In Projects, choose Live or Source only and start Luna’s 60-second coffee walkthrough. The share image can be regenerated with `bash design/render-share-card.sh`. The project library is at `#projects`; Luna’s case study is at `#project/luna`.

The Playroom at `#play` includes Orbit Lab, a pointer- and keyboard-controlled particle field; Circuit Tiles, a solvable lights-out puzzle; Pixel Studio, a tiny drawing canvas with undo and PNG export; and Pocket Terminal, a small set of portfolio shortcuts. Music can continue playing while you explore.

Decorative particles respect reduced-motion preferences and can be paused on the homepage or in the footer.

The [CV](https://farhansadat.github.io/dev-portfolio/#cv) has English and German views and expandable experience entries. It excludes the original CV files and private contact and reference details.

The Contact page at `#contact` links to LinkedIn for messages and GitHub for code. It is reachable from the navigation, project gallery, and CV. The form offers message topics and a live character count, then hands submissions to FormSubmit, not a portfolio server. Before enabling it, activate the destination inbox and put only its public relay ID in the `portfolio-contact-relay` meta tag. Leave the tag empty to disable submission. Never commit the inbox address or an activation link.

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
| `web/signature.js` | Coding mark animation and motion controls |
| `web/tracks.js` and `web/vinyl.js` | Original instrumental synthesis, queue, and interactive vinyl player |
| `web/discovery.js` | Openverse search, safe source filtering, and attribution |
| `web/explore.js` | Project walkthrough and quick navigation |
| `web/playroom.js` | Particle sandbox, circuit puzzle, and terminal shortcuts |
| `web/pixels.js` | Pixel drawing, colors, undo, and PNG export |
| `demos/luna/` | Reproducible adaptation of the original Luna dashboard |
| `scripts/` | Build and automated checks |
| `.github/workflows/` | CI and GitHub Pages deployment |

## Add a project

Add one entry to `web/projects.js` with a unique ID, a short description, a category, technologies, and the source URL. Put an approved screenshot or a clearly labeled illustration under `web/assets/` and include alt text. Leave the demo field empty until the deployed app has been checked. The gallery and project detail view use the same catalog.

## Deploy

The portfolio is live on [GitHub Pages](https://farhansadat.github.io/dev-portfolio/). The **Deploy portfolio** workflow builds, tests, and publishes from `main`. To republish the current version without a new commit, use **Actions → Deploy portfolio → Run workflow**.

Keep unfinished work on a branch and open a PR for review. Review and merge from your GitHub account; do not commit secrets or personal contact details.
