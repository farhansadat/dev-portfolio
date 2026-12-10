'use strict';

function contactRelayUrl(token) {
  // The relay ID is public. Do not put an inbox address or a secret here.
  return /^[a-zA-Z0-9_-]{20,96}$/.test(token) ? 'https://formsubmit.co/' + token : null;
}

if (typeof document !== 'undefined') {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-form-status');
  const button = form.querySelector('button[type="submit"]');
  const label = document.getElementById('contact-send-label');
  const progress = document.getElementById('contact-send-progress');
  const indicator = form.querySelector('.send-indicator');
  const token = document.querySelector('meta[name="portfolio-contact-relay"]').content.trim();
  const endpoint = contactRelayUrl(token);
  const message = form.elements.namedItem('message');
  const topic = form.elements.namedItem('topic');
  const count = document.getElementById('contact-count');
  const hint = document.getElementById('contact-message-hint');
  const channel = document.getElementById('contact-channel');
  const visual = document.querySelector('.contact-signal');
  const topics = new Map([
    ['Project question', ['PROJECTS', 'Mention the project and what you’d like to know.']],
    ['Collaboration', ['COLLABORATION', 'Tell me what you have in mind and any timeline.']],
    ['Opportunity', ['OPPORTUNITIES', 'Share the role, the team, and what you’re looking for.']],
    ['Other', ['GENERAL', 'A little context helps me give you a useful reply.']]
  ]);
  let pulseTimer;
  function showTopic() {
    const [label, help] = topics.get(topic.value) || topics.get('Other');
    channel.textContent = label;
    hint.textContent = help;
  }
  function showCount() {
    count.textContent = message.value.length.toLocaleString('en') + ' / ' + message.maxLength.toLocaleString('en');
  }
  function flashSignal() {
    visual.classList.add('receiving');
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => visual.classList.remove('receiving'), 700);
  }
  form.addEventListener('change', event => {
    if (event.target.name === 'topic') {
      showTopic();
      flashSignal();
    }
  });
  showTopic();
  showCount();
  let sending = false;
  let delayTimer;
  function resetSubmission() {
    clearTimeout(delayTimer);
    sending = false;
    button.disabled = !endpoint;
    indicator.hidden = true;
    label.textContent = 'Send message';
    progress.hidden = true;
    progress.textContent = '';
  }
  window.addEventListener('pageshow', () => { showTopic(); showCount(); resetSubmission(); });

  form.addEventListener('submit', event => {
    if (!endpoint || sending) {
      event.preventDefault();
      return;
    }
    const valid = message.value.trim().length >= 10;
    if (!valid) {
      event.preventDefault();
      message.setCustomValidity('Please enter at least 10 characters.');
      message.reportValidity();
      return;
    }
    sending = true;
    indicator.hidden = false;
    label.textContent = 'Sending…';
    button.disabled = true;
    progress.hidden = false;
    progress.textContent = 'Opening FormSubmit. Complete the spam check if one appears.';
    delayTimer = setTimeout(() => {
      progress.textContent = 'Still waiting on FormSubmit. Please don’t send again yet.';
    }, 8000);
  });
  message.addEventListener('input', () => {
    message.setCustomValidity('');
    showCount();
    flashSignal();
  });
  if (endpoint) {
    form.action = endpoint;
    button.disabled = false;
    status.hidden = true;
  }
}
