'use strict';

const CV = {
  en: {
    title: 'CV', location: 'Bonn, Germany', experience: 'Experience', education: 'Education', languages: 'Languages', skills: 'Technical skills', contact: 'Get in touch',
    roles: [
      ['Rosalyn.ai', 'Volunteer exam proctor & customer support', 'May 2022 – present', 'Automated support workflows with Intercom and Google Sheets, wrote reproducible bug reports, and co-led an international team of six.'],
      ['Rakort Information Technologies', 'Network engineering intern', 'Sep 2020 – Jul 2021', 'Built a DHCP/DNS server and a hotspot application.'],
      ['OGUZKAGAN Savunma Teknolojileri', 'Embedded software intern', 'Sep 2019 – Jul 2021', 'Worked on embedded software and encryption.'],
      ['Is Teknoloji', 'Web development intern', 'Sep 2018 – Jul 2019', 'Built responsive pages with HTML, CSS, and JavaScript.']
    ],
    studies: [
      ['OSTİM Technical University', 'Computer Engineering · Ankara', '2019–2022', 'Completed 110 ECTS in an English-taught bachelor’s programme. No degree awarded.'],
      ['Çankaya Anadolu Lisesi', 'Secondary school diploma · Ankara', '2017–2019'],
      ['Benjamin N. Cardozo High School', 'Grades 9–10 · New York', '2015–2017']
    ],
    proficiency: ['Dari (Persian) and Pashto: native', 'English and Turkish: fluent', 'German: B1 certified, B2 in progress']
  },
  de: {
    title: 'Lebenslauf', location: 'Bonn, Deutschland', experience: 'Erfahrung', education: 'Bildung', languages: 'Sprachen', skills: 'IT-Kenntnisse', contact: 'Kontakt aufnehmen',
    roles: [
      ['Rosalyn.ai', 'Ehrenamtliche Prüfungsaufsicht und Kundensupport', 'Mai 2022 – heute', 'Automatisierte Supportabläufe mit Intercom und Google Sheets, erstellte reproduzierbare Fehlerberichte und leitete gemeinsam ein internationales Team mit sechs Mitgliedern.'],
      ['Rakort Information Technologies', 'Praktikum in der Netzwerktechnik', 'Sept. 2020 – Juli 2021', 'Richtete einen DHCP-/DNS-Server ein und entwickelte eine Hotspot-Anwendung.'],
      ['OGUZKAGAN Savunma Teknolojileri', 'Praktikum in der Embedded-Softwareentwicklung', 'Sept. 2019 – Juli 2021', 'Arbeitete an eingebetteter Software und Verschlüsselung.'],
      ['Is Teknoloji', 'Praktikum in der Webentwicklung', 'Sept. 2018 – Juli 2019', 'Entwickelte responsive Webseiten mit HTML, CSS und JavaScript.']
    ],
    studies: [
      ['OSTİM Technical University', 'Computer Engineering · Ankara', '2019–2022', '110 ECTS im englischsprachigen Bachelorstudiengang erworben. Kein Studienabschluss.'],
      ['Çankaya Anadolu Lisesi', 'Türkischer Schulabschluss · Ankara', '2017–2019'],
      ['Benjamin N. Cardozo High School', '9. und 10. Klasse · New York', '2015–2017']
    ],
    proficiency: ['Dari (Persisch) und Paschtu: Muttersprachen', 'Englisch und Türkisch: fließend', 'Deutsch: B1 zertifiziert, B2-Kurs läuft']
  }
};
const CV_SKILLS = ['JavaScript', 'React', 'Python', 'C#', 'HTML', 'CSS', 'Intercom', 'DHCP/DNS'];

if (typeof document !== 'undefined') {
  const panel = document.getElementById('cv');
  const controls = panel.querySelectorAll('[data-cv-lang]');
  let language;
  try { language = localStorage.getItem('portfolio-cv-language'); } catch {}
  const make = (tag, content, cls) => {
    const item = document.createElement(tag);
    if (content) item.textContent = content;
    if (cls) item.className = cls;
    return item;
  };

  function updateTimeline(id, rows, expandFirst) {
    const timeline = document.getElementById(id);
    const open = Array.from(timeline.children, row => row.open);
    timeline.replaceChildren(...rows.map(([organization, role, period, description], index) => {
      const row = make(description ? 'details' : 'article', '', 'cv-row');
      const heading = make(description ? 'summary' : 'div', '', 'cv-row-head');
      const label = make('span', '', 'cv-row-label');
      label.append(make('strong', role), make('span', organization, 'muted'));
      heading.append(label, make('span', period, 'cv-period'));
      row.append(heading);
      if (description) {
        row.open = open[index] ?? (expandFirst && index === 0);
        row.append(make('p', description, 'muted cv-description'));
      }
      return row;
    }));
  }

  function show(next) {
    language = Object.hasOwn(CV, next) ? next : 'en';
    const copy = CV[language];
    panel.lang = language;
    for (const key of ['title','location','experience','education','languages','skills','contact']) {
      document.getElementById('cv-' + key).textContent = copy[key];
    }
    for (const button of controls) button.setAttribute('aria-pressed', String(button.dataset.cvLang === language));
    panel.querySelector('.cv-switch').setAttribute('aria-label', language === 'de' ? 'Sprache des Lebenslaufs' : 'CV language');
    updateTimeline('cv-roles', copy.roles, true);
    updateTimeline('cv-studies', copy.studies, false);
    document.getElementById('cv-proficiency').replaceChildren(...copy.proficiency.map(row => make('li', row)));
    if (location.hash === '#cv') document.title = copy.title + ' | Farhan Sadat';
  }

  document.getElementById('cv-stack').replaceChildren(...CV_SKILLS.map(skill => make('li', skill)));
  for (const button of controls) button.addEventListener('click', () => {
    if (button.dataset.cvLang === language) return;
    show(button.dataset.cvLang);
    try { localStorage.setItem('portfolio-cv-language', language); } catch {}
  });
  show(language);
}
