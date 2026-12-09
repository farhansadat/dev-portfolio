globalThis.PORTFOLIO = {
  projects: [{
    id: 'luna',
    title: 'Luna',
    category: 'Finance',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    status: 'Live demo',
    summary: 'A personal finance dashboard that brings transactions, accounts, and savings goals together.',
    description: 'Luna is a React and TypeScript application for tracking expenses and income across accounts, categorizing spending, and monitoring savings goals. Supabase supports authentication and persistence.',
    highlights: ['Track transactions across multiple accounts', 'Explore spending by category and track savings goals', 'Use Supabase for authentication and data storage'],
    image: 'https://raw.githubusercontent.com/farhansadat/Luna-Expense-Tracker/afb29a1a2c6af43d5e61285f99f4c88be6aef6fb/screenshots/Dashboard.png',
    imageAlt: 'Original Luna dashboard screenshot showing accounts, charts, and savings goals',
    repository: 'https://github.com/farhansadat/Luna-Expense-Tracker',
    demo: 'https://luna-try-demo.gentleoats16.chatgpt.site/',
    demoLabel: 'Try Luna',
    embedDemo: true,
    demoNote: 'The demo uses fictional data and does not require an account. Edits stay in your browser. AI and receipt uploads are not available in the demo.'
  }, {
    id: 'portfolio',
    title: 'Developer portfolio',
    category: 'Web',
    status: 'Source available',
    tech: ['HTML', 'CSS', 'JavaScript'],
    summary: 'A project library with case studies, technical notes, and interactive demos.',
    description: 'This site uses a single project catalog to generate the library and case studies. Search and filters run locally, and the same static build can be served without a backend.',
    highlights: ['Browse or filter projects by category and technology', 'Switch themes and pause the homepage animation', 'Deploy the same static build to a preview or GitHub Pages'],
    repository: 'https://github.com/farhansadat/dev-portfolio'
  }]
};
