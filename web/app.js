'use strict';
const data = globalThis.PORTFOLIO;
const byId = id => document.getElementById(id);
const search = byId('search'), category = byId('category'), tech = byId('tech');
const grid = byId('grid'), home = byId('home'), detail = byId('detail'), toggle = byId('theme');
function node(tag, value, cls) {
  const result = document.createElement(tag);
  if (value) result.textContent = value;
  if (cls) result.className = cls;
  return result;
}
function link(label, href) { const result = node('a', label); result.href = href; return result; }
function tags(project) {
  const list = node('ul', '', 'tags');
  for (const stack of project.tech) list.append(node('li', stack));
  return list;
}
function addImage(parent, project) {
  if (!project.image) return;
  const image = node('img'); image.src = project.image; image.alt = project.imageAlt || project.title; image.loading = 'lazy'; parent.append(image);
}
function options(control, choices) {
  for (const value of [...new Set(choices)].sort()) {
    const option = node('option', value); option.value = value; control.append(option);
  }
}
options(category, data.projects.map(project => project.category));
options(tech, data.projects.flatMap(project => project.tech));
function renderGallery() {
  const term = search.value.trim().toLowerCase();
  const projects = data.projects.filter(p => (!category.value || p.category === category.value) &&
    (!tech.value || p.tech.includes(tech.value)) &&
    [p.title, p.summary, p.category, ...p.tech].join(' ').toLowerCase().includes(term));
  grid.replaceChildren();
  byId('count').textContent = projects.length + (projects.length === 1 ? ' project' : ' projects');
  for (const project of projects) {
    const card = node('article', '', 'card'), title = node('h3');
    addImage(card, project);
    title.append(link(project.title, '#project/' + project.id));
    card.append(node('p', project.category, 'eyebrow'), title, node('p', project.summary, 'muted'), tags(project), node('p', project.status, 'muted'));
    grid.append(card);
  }
  if (!projects.length) {
    const empty = node('div', '', 'card'), reset = node('button', 'Clear filters');
    reset.type = 'button';
    reset.addEventListener('click', () => {search.value = ''; category.value = ''; tech.value = ''; renderGallery(); search.focus();});
    empty.append(node('p', 'No projects match these filters.'), reset);
    grid.append(empty);
  }
}
function route() {
  const path = location.hash.slice(1);
  const isDetail = path.startsWith('project/');
  const previouslyInDetail = !detail.hidden;
  detail.hidden = !isDetail;
  home.hidden = isDetail;
  if (!isDetail) {
    if (path === 'work' && previouslyInDetail) byId('work').focus();
    document.title = 'Farhan Sadat | Software Portfolio';
    if (path) requestAnimationFrame(() => byId(path)?.scrollIntoView());
    return;
  }
  const project = data.projects.find(p => p.id === path.slice(8));
  document.title = (project?.title || 'Project not found') + ' | Farhan Sadat';
  const heading = node('h1', project?.title || 'Project not found');
  heading.tabIndex = -1;
  detail.replaceChildren(link('Back to projects', '#work'), heading);
  if (project) {
    detail.append(node('p', project.status, 'eyebrow'), node('p', project.description, 'lede'), tags(project));
    addImage(detail, project);
    if (project.highlights?.length) {
      const highlights = node('ul', '', 'highlights');
      for (const point of project.highlights) highlights.append(node('li', point));
      detail.append(node('h2', 'What it does'), highlights);
    }
    if (project.repository || project.demo) {
      const links = node('ul', '', 'project-links');
      for (const [label, url] of [['Source repository',project.repository],[project.demoLabel || 'Live demo',project.demo]]) {
        if (!url) continue;
        const item = node('li'); item.append(link(label, url)); links.append(item);
      }
      detail.append(links);
    }
    if (!project.demo) detail.append(node('p', 'No live demo is listed for this project.', 'muted'));
  }
  heading.focus();
  scrollTo(0, 0);
}
function theme(value) {
  document.documentElement.dataset.theme = value;
  const light = value === 'light';
  toggle.setAttribute('aria-pressed', String(light));
  toggle.textContent = light ? 'Dark mode' : 'Light mode';
}
let savedTheme;
try { savedTheme = localStorage.getItem('portfolio-theme'); } catch {}
theme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
toggle.addEventListener('click', () => {
  const value = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  theme(value);
  try { localStorage.setItem('portfolio-theme', value); } catch {}
});
if (data.contact) byId('contact-copy').replaceChildren(link('Contact Farhan', data.contact));
search.addEventListener('input', renderGallery);
category.addEventListener('change', renderGallery);
tech.addEventListener('change', renderGallery);
addEventListener('hashchange', route);
renderGallery(); route();
