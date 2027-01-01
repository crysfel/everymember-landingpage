const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = readFileSync(path.join(root, 'main.js'), 'utf8');
const gifts = ['usual', 'teaching', 'hospitality', 'encouragement', 'mercy'];

// Run the shared script against a minimal DOM built from each real page.
// The tracker is a spy: no analytics requests or form submissions are sent.
function setup(page, tracker = true) {
  const html = readFileSync(path.join(root, page), 'utf8');
  const language = html.match(/<html lang="([^"]+)"/)[1];
  const buttons = Array.from(html.matchAll(/<button[^>]+data-gift="([^"]+)"[^>]*>([^<]+)<\/button>/g),
    ([, gift, textContent]) => ({
      dataset: { gift }, textContent, pressed: null,
      setAttribute(name, value) { if (name === 'aria-pressed') this.pressed = value; },
    }));
  assert.deepEqual(buttons.map(b => b.dataset.gift), gifts);

  const events = [];
  const links = ['nav', 'hero', 'pricing'].map(placement => ({
    dataset: { placement },
    addEventListener(type, handler) { this.click = handler; },
  }));
  const crowd = {
    children: [],
    append(person) { this.children.push(person); },
    querySelectorAll() { return this.children.filter(person => person.found); },
  };
  const controls = {
    hidden: true,
    querySelectorAll() { return buttons; },
    querySelector(selector) { return buttons.find(b => selector === '[data-gift="' + b.dataset.gift + '"]'); },
    addEventListener(type, handler) { this.click = handler; },
  };
  const crowdStatus = {};
  const document = {
    documentElement: { lang: language },
    querySelectorAll() { return links; },
    querySelector(selector) {
      return { '.crowd': crowd, '.crowd-controls': controls, '#crowd-status': crowdStatus,
        '#lead-form': { addEventListener() {} }, '#form-status': {} }[selector];
    },
    createElement() {
      const person = { style: { setProperty() {} } };
      person.classList = { toggle(name, value) { person[name] = value; } };
      return person;
    },
  };
  const window = tracker ? { tinyAnalytics: { track(name, properties) {
    events.push(JSON.parse(JSON.stringify({ name, properties })));
  } } } : {};
  vm.runInNewContext(source, { document, window });
  const click = button => controls.click({ target: { closest(selector) {
    assert.equal(selector, 'button[data-gift]');
    return button;
  } } });
  return { buttons, events, links, controls, crowdStatus, click, language };
}

for (const page of ['index.html', 'es/index.html']) {
  test(page + ': tracks each demo click, never the initial render', () => {
    const { buttons, events, controls, crowdStatus, click, language } = setup(page);
    assert.equal(controls.hidden, false);
    assert.equal(buttons[0].pressed, 'true');
    assert.deepEqual(events, []);
    for (const button of [...buttons.slice(1), buttons[0], buttons[0]]) {
      click(button);
      assert.equal(button.pressed, 'true');
      assert.equal(buttons.filter(b => b.pressed === 'true').length, 1);
      assert.ok(crowdStatus.textContent);
      assert.deepEqual(events.at(-1), {
        name: 'spiritual_gifts_clicked',
        properties: { gift: button.dataset.gift, placement: 'crowd_demo', language },
      });
    }
    assert.equal(events.length, 6);
    click(null);
    click({ dataset: { gift: 'unknown' } });
    assert.equal(events.length, 6);
  });

  test(page + ': demo works when tracker is blocked', () => {
    const { buttons, events, click } = setup(page, false);
    click(buttons[1]);
    assert.equal(buttons[1].pressed, 'true');
    assert.deepEqual(events, []);
  });

  test(page + ': existing early access click event is unchanged', () => {
    const { links, events } = setup(page);
    links.forEach(link => link.click());
    assert.deepEqual(events, links.map(({ dataset }) => ({
      name: 'early_access_clicked', properties: { placement: dataset.placement },
    })));
  });
}
