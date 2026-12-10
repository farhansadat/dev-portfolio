'use strict';

function contactRelayUrl(token) {
  // The relay ID is public. Do not put an inbox address or a secret here.
  return /^[a-zA-Z0-9_-]{20,96}$/.test(token) ? 'https://formsubmit.co/' + token : null;
}

if (typeof document !== 'undefined') {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-form-status');
  const button = form.querySelector('button[type="submit"]');
  const token = document.querySelector('meta[name="portfolio-contact-relay"]').content.trim();
  const endpoint = contactRelayUrl(token);

  form.addEventListener('submit', event => {
    if (!endpoint) {
      event.preventDefault();
      return;
    }
    const message = form.elements.namedItem('message');
    const valid = message.value.trim().length >= 10;
    if (!valid) {
      event.preventDefault();
      message.setCustomValidity('Please enter at least 10 characters.');
      message.reportValidity();
    }
  });
  form.elements.namedItem('message').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  if (endpoint) {
    form.action = endpoint;
    button.disabled = false;
    status.hidden = true;
  }
}
