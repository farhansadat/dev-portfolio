# Original Luna dashboard demo

The public demo runs Farhan's existing Luna dashboard components with an isolated, browser-local adapter and fictional seed data. The original login screen has a local-only desk lamp that reveals fictional demo credentials; they are not saved or sent. The demo has no real authentication, account creation, remote finance storage, AI calls, or receipt uploads.

- [Live demo](https://luna-try-demo.gentleoats16.chatgpt.site/)
- [Original source](https://github.com/farhansadat/Luna-Expense-Tracker)
- [Original dashboard screenshot](https://github.com/farhansadat/Luna-Expense-Tracker/blob/afb29a1a2c6af43d5e61285f99f4c88be6aef6fb/screenshots/Dashboard.png)

## Rebuild

With Git and Node.js 22 installed, from the portfolio checkout:

```bash
git clone https://github.com/farhansadat/Luna-Expense-Tracker.git /tmp/luna-original
git -C /tmp/luna-original checkout afb29a1a2c6af43d5e61285f99f4c88be6aef6fb
git -C /tmp/luna-original apply "$PWD/demos/luna/original-dashboard.patch"
git -C /tmp/luna-original apply "$PWD/demos/luna/sample-wallet.patch"
cd /tmp/luna-original
cp LICENSE public/LICENSE.txt
npm ci
npx --no-install vite build
npm run preview
```

The local wallet supports income, expenses, analytics, rule-based spending insights, accounts, subscriptions, investments, and goals with fictional data. Reset restores the sample records without signing out.

The Vite build outputs the standalone app to `dist/`. Serve that directory on any static host. Keep the upstream MIT license in any distribution.
