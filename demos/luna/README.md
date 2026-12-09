# Original Luna dashboard demo

The public demo runs Farhan's existing Luna dashboard components with an isolated, browser-local adapter and fictional seed data. No credentials, account creation, remote finance storage, AI calls, or receipt uploads are enabled.

- [Live demo](https://luna-try-demo.gentleoats16.chatgpt.site/)
- [Original source](https://github.com/farhansadat/Luna-Expense-Tracker)
- [Original dashboard screenshot](https://github.com/farhansadat/Luna-Expense-Tracker/blob/afb29a1a2c6af43d5e61285f99f4c88be6aef6fb/screenshots/Dashboard.png)

## Rebuild

With Git and Node.js 22 installed, from the portfolio checkout:

```bash
git clone https://github.com/farhansadat/Luna-Expense-Tracker.git /tmp/luna-original
git -C /tmp/luna-original checkout afb29a1a2c6af43d5e61285f99f4c88be6aef6fb
git -C /tmp/luna-original apply "$PWD/demos/luna/original-dashboard.patch"
cd /tmp/luna-original
cp LICENSE public/LICENSE.txt
npm ci
npx --no-install vite build
npm run preview
```

The Vite build outputs the standalone app to `dist/`. Serve that directory on any static host. Keep the upstream MIT license in any distribution.
