// Text shown by this script, in the language of the page.
const text = {
  en: {
    usual: (count) => `${count} people do most of the work.`,
    found: (count, gift) => `${count} more people with a gift for ${gift}.`,
    closed: 'Sign-ups aren’t open yet, so nothing was sent. Please check back soon.',
    sending: 'Sending…',
    sent: 'You’re on the list. We’ll email you when EveryMember is ready.',
    failed: 'That didn’t go through. Check your connection and try again.',
  },
  es: {
    usual: (count) => `${count} personas hacen la mayor parte del trabajo.`,
    found: (count, gift) => `${count} personas más con el don de ${gift}.`,
    closed: 'El registro aún no está abierto, así que no se envió nada. Vuelve pronto.',
    sending: 'Enviando…',
    sent: 'Ya estás en la lista. Te escribiremos cuando EveryMember esté listo.',
    failed: 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.',
  },
}[document.documentElement.lang];

// Analytics. Never send names, emails or church names. Does nothing if the tracker is blocked.
function track(name, properties) {
  window.tinyAnalytics?.track(name, properties);
}
document.querySelectorAll('[data-placement]').forEach((link) =>
  link.addEventListener('click', () =>
    track('early_access_clicked', { placement: link.dataset.placement })));

// Crowd illustration: one figure per member of an example church.
const crowd = document.querySelector('.crowd');
const controls = document.querySelector('.crowd-controls');
const crowdStatus = document.querySelector('#crowd-status');
const MEMBERS = 360;
const groups = { usual: 14, teaching: 31, hospitality: 46, encouragement: 39, mercy: 27 };

// Seeded so everyone sees the same crowd on every visit.
function pick(count, seed) {
  const chosen = new Set();
  while (chosen.size < count) {
    seed = (seed * 48271) % 2147483647;
    chosen.add(seed % MEMBERS);
  }
  return chosen;
}
const members = Object.fromEntries(
  Object.entries(groups).map(([name, count], i) => [name, pick(count, 7919 * (i + 3))])
);
for (let i = 0; i < MEMBERS; i++) {
  const person = document.createElement('i');
  person.style.setProperty('--d', (i % 40) * 8);
  crowd.append(person);
}
function show(name) {
  [...crowd.children].forEach((person, i) => {
    const usual = members.usual.has(i);
    person.classList.toggle('usual', usual);
    person.classList.toggle('found', !usual && members[name].has(i));
  });
  controls.querySelectorAll('button').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.gift === name)));
  const gift = controls.querySelector(`[data-gift="${name}"]`).textContent.toLowerCase();
  const found = crowd.querySelectorAll('.found').length;
  crowdStatus.textContent = name === 'usual'
    ? text.usual(groups.usual)
    : text.found(found, gift);
}
controls.hidden = false;
controls.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-gift]');
  if (!button || !Object.hasOwn(groups, button.dataset.gift)) return;
  const gift = button.dataset.gift;
  show(gift);
  track('spiritual_gifts_clicked', {
    gift,
    placement: 'crowd_demo',
    language: document.documentElement.lang,
  });
});
show('usual');

// Early access form. The destination is the form's action attribute in each page.
const form = document.querySelector('#lead-form');
const formStatus = document.querySelector('#form-status');
function report(message, isError) {
  formStatus.textContent = message;
  formStatus.classList.toggle('error', isError);
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const endpoint = form.getAttribute('action');
  if (!endpoint) {
    report(text.closed, true);
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  report(text.sending, false);
  try {
    const res = await fetch(endpoint, {
      method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(res.status);
    track('early_access_submitted', {
      church_size: form.elements.size.value,
      struggle: form.elements.need.value || 'Not answered',
    });
    form.reset();
    report(text.sent, false);
  } catch {
    track('early_access_failed');
    report(text.failed, true);
  } finally {
    button.disabled = false;
  }
});
