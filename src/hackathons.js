import { MORE_BUILDS } from './projects.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function renderFolder(p, i) {
  const file = p.file || `FILE_${String(i + 7).padStart(2, '0')}`;
  const lines = String(p.short || p.title).split('\n');
  const titleHtml = lines.map((ln) => `<span class="file-line">${esc(ln)}</span>`).join('');
  const badge = p.badge
    ? `<span class="file-badge">${esc(p.badge)}</span>`
    : '';
  const tilt = (i % 2 === 0 ? -1.2 : 1.4) + ((i % 5) - 2) * 0.35;

  return `
    <button type="button" class="file-folder" data-index="${i}" id="${esc(p.slug)}"
      style="--hue:${esc(p.hue || '#ffe34d')}; --tilt:${tilt}deg" aria-haspopup="dialog">
      <span class="file-tab" aria-hidden="true"></span>
      <span class="file-face">
        ${badge}
        <span class="file-dot" aria-hidden="true"></span>
        <span class="file-label">
          <span class="file-title">${titleHtml}</span>
          <span class="file-id">${esc(file)}</span>
        </span>
      </span>
    </button>`;
}

function fillSheet(p, i) {
  const file = p.file || `FILE_${String(i + 7).padStart(2, '0')}`;
  document.getElementById('sheet-name').textContent = `${file} — ${p.status || p.placing || 'BUILD'}`;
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
  sub.textContent = '∗ tap a folder to open it ∗';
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
  const btn = e.target.closest('.file-folder');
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
