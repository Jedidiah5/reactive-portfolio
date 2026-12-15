import { MORE_BUILDS } from './projects.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function placingClass(p) {
  if (/winner/i.test(p || '')) return 'winner';
  if (/finalist/i.test(p || '')) return 'finalist';
  return '';
}

function renderFolder(p, i) {
  const aka = p.aka ? ` <span class="hack-todo">(also ${esc(p.aka)})</span>` : '';
  const type = p.type ? `<p class="hack-type">Type: ${esc(p.type)}</p>` : '';
  const role = p.role ? `<p class="hack-role">${esc(p.role)}</p>` : '';
  const links = (p.links || []).length
    ? p.links.map((l) =>
      `<a class="paper-btn" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)}</a>`
    ).join('')
    : '';
  const stack = (p.stack || [])
    .filter((s) => s && s !== 'TODO')
    .map((s) => `<span>${esc(s)}</span>`)
    .join('');
  const file = `FILE_${String(i + 1).padStart(2, '0')}`;
  const hue = p.hue || '#ffe34d';

  return `
    <article class="hack-folder" id="${esc(p.slug)}" style="--folder-dot:${esc(hue)}">
      <div class="hack-folder-tab">${esc(file)}</div>
      <div class="hack-folder-body">
        <div class="hack-card-top">
          <h2>${esc(p.title)}${aka}</h2>
          <span class="hack-placing ${placingClass(p.placing)}">${esc(p.placing || 'Built')}</span>
        </div>
        <p class="hack-meta">${esc(p.event || '')}${p.dateLabel || p.date ? ` ∗ ${esc(p.dateLabel || p.date)}` : ''}</p>
        ${type}
        <p class="hack-built">${esc(p.line || p.built || p.goal || '')}</p>
        ${role}
        ${stack ? `<div class="hack-stack">${stack}</div>` : ''}
        ${links ? `<div class="hack-links">${links}</div>` : ''}
      </div>
    </article>`;
}

const list = document.getElementById('hack-list');
list.innerHTML = MORE_BUILDS.map(renderFolder).join('');

const sub = document.querySelector('.hack-sub');
if (sub) {
  sub.textContent = `${MORE_BUILDS.length} more builds · tap a folder for the details · winners, finalists, and solo ships.`;
}
