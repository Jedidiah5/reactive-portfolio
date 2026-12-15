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
  const file = `FILE_${String(i + 1).padStart(2, '0')}`;
  const hue = p.hue || '#ffe34d';

  return `
    <button type="button" class="hack-folder" data-index="${i}" id="${esc(p.slug)}" style="--folder-dot:${esc(hue)}" aria-haspopup="dialog">
      <span class="hack-folder-tab">${esc(file)}</span>
      <span class="hack-folder-body">
        <span class="hack-card-top">
          <span class="hack-folder-title">${esc(p.title)}</span>
          <span class="hack-placing ${placingClass(p.placing)}">${esc(p.placing || 'Built')}</span>
        </span>
        <span class="hack-meta">${esc(p.event || '')}${p.dateLabel || p.date ? ` ∗ ${esc(p.dateLabel || p.date)}` : ''}</span>
        <span class="hack-open-hint">∗ tap to open the sheet ∗</span>
      </span>
    </button>`;
}

function fillSheet(p, i) {
  const file = `FILE_${String(i + 1).padStart(2, '0')}`;
  document.getElementById('sheet-name').textContent = `${file} — ${p.placing || 'BUILD'}`;
  document.getElementById('sheet-title').textContent = p.title;
  const typeEl = document.getElementById('sheet-type');
  typeEl.textContent = p.type ? `Type: ${p.type}` : '';
  typeEl.hidden = !p.type;
  document.getElementById('sheet-meta').textContent =
    [p.event, p.dateLabel || p.date].filter(Boolean).join(' ∗ ');
  document.getElementById('sheet-goal').textContent = p.line || p.built || p.goal || '';
  document.getElementById('sheet-role').textContent = p.role || '';
  document.getElementById('sheet-role').hidden = !p.role;
  const stack = (p.stack || []).filter((s) => s && s !== 'TODO');
  document.getElementById('sheet-stack').innerHTML = stack.map((s) => `<span>${esc(s)}</span>`).join('');
  document.getElementById('sheet-stack').hidden = !stack.length;
  const links = p.links || [];
  document.getElementById('sheet-links').innerHTML = links.map((l) =>
    `<a class="paper-btn" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)}</a>`
  ).join('');
  document.getElementById('sheet-links').hidden = !links.length;
  document.getElementById('sheet-index').textContent = `${i + 1} / ${MORE_BUILDS.length}`;
}

const list = document.getElementById('hack-list');
list.innerHTML = MORE_BUILDS.map(renderFolder).join('');

const sub = document.querySelector('.hack-sub');
if (sub) {
  sub.textContent = `${MORE_BUILDS.length} more builds · tap a folder to open the sheet ∗`;
}

const sheetEl = document.getElementById('hack-sheet');
let current = 0;

function openSheet(i) {
  current = i;
  fillSheet(MORE_BUILDS[i], i);
  sheetEl.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  document.getElementById('sheet-close').focus();
}

function closeSheet() {
  sheetEl.classList.add('hidden');
  document.body.style.overflow = '';
}

list.addEventListener('click', (e) => {
  const btn = e.target.closest('.hack-folder');
  if (!btn) return;
  openSheet(Number(btn.dataset.index));
});

document.getElementById('sheet-close').addEventListener('click', closeSheet);
document.getElementById('sheet-prev').addEventListener('click', () => {
  openSheet((current - 1 + MORE_BUILDS.length) % MORE_BUILDS.length);
});
document.getElementById('sheet-next').addEventListener('click', () => {
  openSheet((current + 1) % MORE_BUILDS.length);
});
sheetEl.addEventListener('click', (e) => {
  if (e.target === sheetEl) closeSheet();
});
document.addEventListener('keydown', (e) => {
  if (sheetEl.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'ArrowLeft') openSheet((current - 1 + MORE_BUILDS.length) % MORE_BUILDS.length);
  if (e.key === 'ArrowRight') openSheet((current + 1) % MORE_BUILDS.length);
});
