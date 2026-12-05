import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = fileURLToPath(new URL('../', import.meta.url));
const homeHtml = await readFile(path.join(root, 'index.html'), 'utf8');
const controlsJs = await readFile(path.join(root, 'assets/gallery-controls.js'), 'utf8');

test('homepage includes lightweight gallery controls without duplicating cards', () => {
  assert.ok(controlsJs.length < 12000, 'gallery-controls.js should stay lightweight');
  const dom = new JSDOM(homeHtml);
  try {
    const doc = dom.window.document;
    assert.ok(doc.querySelector('script[src="./assets/gallery-controls.js"][defer]'));
    assert.ok(doc.querySelector('#gallery-search'));
    assert.ok(doc.querySelector('#gallery-filters'));
    assert.ok(doc.querySelector('#gallery-random'));
    assert.ok(doc.querySelector('#back-to-top'));
    assert.equal(doc.querySelectorAll('.grid > .card').length, doc.querySelectorAll('.card').length);
  } finally {
    dom.window.close();
  }
});

test('gallery controls support newest-first runtime sorting, search, category filtering, compact view, and reset', () => {
  const dom = new JSDOM(homeHtml, { runScripts: 'outside-only' });
  try {
    const doc = dom.window.document;
    const totalCards = doc.querySelectorAll('.grid > .card').length;
    dom.window.eval(controlsJs);

    // Default runtime display sorts newest projects first while static HTML stays chronological
    const cardsNewest = [...doc.querySelectorAll('.grid > .card')];
    assert.equal(cardsNewest.length, totalCards);
    assert.ok(cardsNewest[0].querySelector('h2').textContent.includes('阿波罗月球车'));
    assert.ok(cardsNewest.at(-1).querySelector('h2').textContent.includes('栖居'));
    assert.equal(doc.querySelector('#gallery-visible-count').textContent, `共 ${totalCards} 个项目`);
    assert.equal(doc.querySelector('#hero-project-count').textContent, `${totalCards} 个可交互项目`);

    // Every project belongs to at least one category pill besides "all"
    const pills = [...doc.querySelectorAll('#gallery-filters .filter-pill')];
    assert.equal(pills.length, 5);
    assert.equal(pills[0].querySelector('.pill-count').textContent, String(totalCards));

    // Switch back to chronological sort
    doc.querySelector('[data-sort="oldest"]').click();
    const cardsOldest = [...doc.querySelectorAll('.grid > .card')];
    assert.ok(cardsOldest[0].querySelector('h2').textContent.includes('栖居'));
    assert.ok(cardsOldest.at(-1).querySelector('h2').textContent.includes('阿波罗月球车'));

    // Filter by search query
    const search = doc.querySelector('#gallery-search');
    search.value = '科隆';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const visibleAfterSearch = [...doc.querySelectorAll('.grid > .card')].filter((c) => !c.hidden);
    assert.equal(visibleAfterSearch.length, 1);
    assert.ok(visibleAfterSearch[0].querySelector('h2').textContent.includes('科隆大教堂'));
    assert.equal(doc.querySelector('#gallery-visible-count').textContent, `显示 1 / ${totalCards} 个项目`);

    // Empty state + reset
    search.value = 'unlikely-nonexistent-query-xyz';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert.equal(doc.querySelector('#gallery-empty').hidden, false);
    assert.equal(doc.querySelector('.grid').hidden, true);
    doc.querySelector('#gallery-empty-reset').click();
    assert.equal(doc.querySelector('#gallery-empty').hidden, true);
    assert.equal(doc.querySelector('.grid').hidden, false);
    assert.equal([...doc.querySelectorAll('.grid > .card')].filter((c) => !c.hidden).length, totalCards);

    // Compact view toggle
    doc.querySelector('[data-view="compact"]').click();
    assert.equal(doc.querySelector('.grid').classList.contains('compact'), true);
  } finally {
    dom.window.close();
  }
});
