'use strict';
const data = globalThis.PORTFOLIO;
const byId = id => document.getElementById(id);
const search = byId('search'), category = byId('category'), tech = byId('tech');
const grid = byId('grid'), home = byId('home'), library = byId('projects'), detail = byId('detail'), toggle = byId('theme');
function node(tag, value, cls) {
  const result = document.createElement(tag);
  if (value) result.textContent = value;
  if (cls) result.className = cls;
  return result;
}
function link(label, href) { const result = node('a', label); result.href = href; return result; }
function demoLink(project) {
  const result = link(project.demoLabel || 'Open live demo', project.demo);
  result.className = 'primary project-cta';
  result.target = '_blank';
  result.rel = 'noopener noreferrer';
  result.setAttribute('aria-label', (project.demoLabel || 'Open live demo') + ' (opens in a new tab)');
  return result;
}
function inlineDemo(project) {
  const player = node('details', '', 'demo-player');
  player.append(node('summary', 'Run demo on this page'));
  player.addEventListener('toggle', () => {
    if (!player.open || player.querySelector('iframe')) return;
    const frame = node('iframe');
    frame.title = project.title + ' interactive demo';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-modals allow-forms');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.src = project.demo;
    player.append(frame);
  });
  return player;
}
function lunaWalkthrough(player) {
  const block = node('section', '', 'walkthrough');
  const title = node('h2', 'Add a coffee expense');
  title.id = 'luna-walkthrough-title';
  block.setAttribute('aria-labelledby', title.id);
  const setup = node('div', '', 'walkthrough-intro');
  setup.append(node('p', '60-second walkthrough', 'eyebrow'), title,
    node('p', 'Use the sample budget. The demo sign-in is local and never touches a real account.', 'muted'));
  const start = node('button', 'Start the walkthrough', 'primary');
  start.type = 'button';
  start.addEventListener('click', () => {
    player.open = true;
    const summary = player.querySelector('summary');
    summary.focus({preventScroll:true});
    summary.scrollIntoView({block:'start'});
  });
  setup.append(start);
  const credentials = node('details', '', 'walkthrough-credentials');
  credentials.append(node('summary', 'Demo credentials'),
    node('p', 'Email: demo@example.com'),
    node('p', 'Password: LunaDemo-2026'));
  setup.append(credentials);
  const steps = node('ol', '', 'walkthrough-steps');
  for (const [label, copy] of [
    ['Open the sample wallet', 'Turn on the desk lamp, enter the displayed demo credentials, and choose Open sample wallet.'],
    ['Open the form', 'In the wallet, choose Add Transaction and keep Expense selected.'],
    ['Enter a coffee', 'Type 4.25, select Dining Out, and enter Coffee as the description. Keep today’s date.'],
    ['Check the result', 'Choose Add Transaction. Coffee should appear in Recent Transactions, and Monthly Expenses should increase by $4.25.']
  ]) {
    const row = node('li');
    row.append(node('strong', label), node('p', copy, 'muted'));
    steps.append(row);
  }
  block.append(setup, steps);
  return block;
}
function tags(project) {
  const list = node('ul', '', 'tags');
  for (const stack of project.tech) list.append(node('li', stack));
  return list;
}
function addImage(parent, project, cls) {
  if (!project.image) return;
  const image = node('img', '', [cls, project.artwork ? 'project-art' : ''].filter(Boolean).join(' ')); image.src = project.image; image.alt = project.imageAlt || project.title; image.loading = 'lazy'; parent.append(image);
}
function options(control, choices) {
  for (const value of [...new Set(choices)].sort()) {
    const option = node('option', value); option.value = value; control.append(option);
  }
}
options(category, data.projects.map(project => project.category));
options(tech, data.projects.flatMap(project => project.tech));
const availabilityControls = [...document.querySelectorAll('[data-availability]')];
let availability = '';
function setAvailability(value) {
  availability = value;
  for (const control of availabilityControls) {
    control.setAttribute('aria-pressed', String(control.dataset.availability === value));
  }
}
function renderGallery() {
  const term = search.value.trim().toLowerCase();
  const projects = data.projects.filter(p => (!category.value || p.category === category.value) &&
    (!tech.value || p.tech.includes(tech.value)) &&
    (!availability || (availability === 'live' ? !!p.demo : !p.demo)) &&
    [p.title, p.summary, p.category, ...p.tech].join(' ').toLowerCase().includes(term))
    .sort((a,b) => (a.featureRank ?? Infinity) - (b.featureRank ?? Infinity));
  grid.replaceChildren();
  byId('count').textContent = projects.length + (projects.length === 1 ? ' project' : ' projects');
  for (const project of projects) {
    const card = node('article', '', 'card' + (project.featureRank === 1 ? ' flagship-card' : '')), title = node('h3');
    const url = '#project/' + project.id;
    const media = node('div', '', 'card-media' + (project.image ? '' : ' illustration'));
    if (project.image) addImage(media, project);
    else { media.textContent = 'FS /'; media.setAttribute('aria-hidden', 'true'); }
    const body = node('div', '', 'card-body');
    title.append(link(project.title, url));
    const meta = node('div', '', 'project-meta');
    if (project.featureRank === 1) meta.append(node('span', 'Flagship', 'project-flag'));
    meta.append(node('span', project.category), node('span', project.demo ? project.status : 'Source only', 'project-chip' + (project.demo ? ' has-demo' : '')));
    body.append(meta, title, node('p', project.summary, 'muted'), tags(project));
    const actions = node('div', '', 'card-actions');
    const study = link('Case study', url);
    study.className = 'secondary';
    study.setAttribute('aria-label', project.title + ' case study');
    if (project.demo) actions.append(demoLink(project));
    actions.append(study);
    if(project.origin==='github'){
      const source=link('GitHub',project.repository);
      source.className='card-source';
      source.setAttribute('aria-label',project.title+' on GitHub');
      actions.append(source);
    }
    body.append(actions);
    card.append(media, body);
    grid.append(card);
  }
  if (!projects.length) {
    const empty = node('div', '', 'card card-body'), reset = node('button', 'Clear filters', 'secondary');
    reset.type = 'button';
    reset.addEventListener('click', () => {search.value = ''; category.value = ''; tech.value = ''; setAvailability(''); renderGallery(); search.focus();});
    empty.append(node('p', 'No projects match these filters.'), reset);
    grid.append(empty);
  }
}
let previousPath;
function route() {
  let path = location.hash.slice(1) || 'home';
  if (path === 'content' && previousPath) {
    history.replaceState(null, '', '#' + previousPath);
    byId('content').focus();
    return;
  }
  if (path === 'work') path = 'projects';
  if (path === 'about') {
    path = 'home';
    history.replaceState(null, '', '#home');
  }
  if (path === 'content') path = 'home';
  const isDetail = path.startsWith('project/'), isLibrary = path === 'projects';
  detail.hidden = !isDetail;
  library.hidden = !isLibrary;
  home.hidden = isDetail || isLibrary || path === 'sound' || path === 'play' || path === 'cv' || path === 'contact';
  byId('contact').hidden = path !== 'contact';
  byId('cv').hidden = path !== 'cv';
  byId('play').hidden = path !== 'play';
  byId('sound').hidden = path !== 'sound';
  const active = isLibrary || isDetail ? '#projects' : path === 'sound' ? '#sound' : path === 'play' ? '#play' : path === 'cv' ? '#cv' : path === 'contact' ? '#contact' : '#home';
  for (const item of document.querySelectorAll('nav a')) {
    if (item.getAttribute('href') === active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  if (!isDetail) {
    document.title = isLibrary ? 'Projects | Farhan Sadat' : path === 'sound' ? 'Listening Room | Farhan Sadat' : path === 'play' ? 'Playroom | Farhan Sadat' : path === 'cv' ? byId('cv-title').textContent + ' | Farhan Sadat' : path === 'contact' ? 'Contact | Farhan Sadat' : 'Farhan Sadat | Software Portfolio';
    if (isLibrary) {
      if (previousPath) byId('projects-title').focus({preventScroll: true});
      scrollTo(0, 0);
    } else if (path === 'contact') {
      if (previousPath) byId('contact-title').focus({preventScroll: true});
      scrollTo(0,0);
    } else if (path === 'cv') {
      if (previousPath) byId('cv-title').focus({preventScroll: true});
      scrollTo(0,0);
    } else if (path === 'play') {
      if (previousPath) byId('play-title').focus({preventScroll: true});
      scrollTo(0,0);
    } else if (path === 'sound') {
      requestAnimationFrame(() => {
        const sound = byId('sound');
        if (previousPath) sound.querySelector('h1').focus({preventScroll: true});
        scrollTo(0,0);
      });
    } else {
      if (previousPath) byId('hero-title').focus({preventScroll: true});
      scrollTo(0, 0);
    }
    previousPath = path;
    return;
  }
  const project = data.projects.find(p => p.id === path.slice(8));
  document.title = (project?.title || 'Project not found') + ' | Farhan Sadat';
  const heading = node('h1', project?.title || 'Project not found');
  heading.tabIndex = -1;
  const back = link('All projects', '#projects');
  back.className = 'back';
  detail.replaceChildren(back);
  if (project) detail.append(node('p', project.category + ' / Case study', 'eyebrow'));
  detail.append(heading);
  if (project) {
    detail.append(node('p', project.description, 'lede'), tags(project));
    const actions = node('div', '', 'actions');
    if (project.demo) actions.append(demoLink(project));
    const source = link('View source', project.repository);
    source.className = 'secondary';
    actions.append(source);
    detail.append(actions);
    if (project.embedDemo) {
      const player = inlineDemo(project);
      if (project.id === 'luna') detail.append(lunaWalkthrough(player));
      detail.append(player);
    }
    if (project.image) {
      const figure = node('figure', '', 'case-image');
      addImage(figure, project, 'detail-media');
      if (project.imageCaption) figure.append(node('figcaption', project.imageCaption, 'muted'));
      detail.append(figure);
    }
    if (project.id === 'luna') {
      const screenshot = node('details', '', 'case-login');
      screenshot.append(node('summary', 'See the demo sign-in screen'));
      addImage(screenshot, {image:'./assets/luna-demo-login.jpg',imageAlt:'Original Luna sign-in screen with a lit desk lamp and fictional demo credentials'}, 'detail-media');
      detail.append(screenshot);
    }
    if (project.technicalChoice) {
      const section = node('div', '', 'detail-section');
      section.append(node('h2', 'A key technical choice'), node('p', project.technicalChoice, 'muted'));
      detail.append(section);
    }
    if (project.highlights?.length) {
      const section = node('div', '', 'detail-section');
      const highlights = node('ul', '', 'highlights');
      for (const point of project.highlights) highlights.append(node('li', point));
      section.append(node('h2', 'Project highlights'), highlights);
      detail.append(section);
    }
    if (project.demoNote) {
      const section = node('div', '', 'detail-section');
      section.append(node('h2', 'About the demo'), node('p', project.demoNote, 'muted'));
      detail.append(section);
    }
  } else detail.append(node('p', 'This project is not in the library.', 'muted'));
  if (previousPath) heading.focus({preventScroll: true});
  scrollTo(0, 0);
  previousPath = path;
}
function theme(value) {
  document.documentElement.dataset.theme = value;
  const light = value === 'light';
  toggle.setAttribute('aria-pressed', String(light));
  toggle.querySelector('.theme-label').textContent = light ? 'Dark' : 'Light';
}
let savedTheme;
try { savedTheme = localStorage.getItem('portfolio-theme'); } catch {}
theme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
toggle.addEventListener('click', () => {
  const value = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  theme(value);
  try { localStorage.setItem('portfolio-theme', value); } catch {}
});
search.addEventListener('input', renderGallery);
category.addEventListener('change', renderGallery);
tech.addEventListener('change', renderGallery);
for (const control of availabilityControls) {
  control.addEventListener('click', () => {setAvailability(control.dataset.availability); renderGallery();});
}
addEventListener('hashchange', route);
const recent=byId('github-projects');
for(const project of data.projects.filter(entry=>entry.origin==='github')){
  const item=node('li');
  const a=link(project.title,'#project/'+project.id);
  a.append(node('span',project.category,'muted'));
  item.append(a);recent.append(item);
}
renderGallery(); route();
