const media = window.portfolioMedia || [];
const categories = [...new Set(media.map(item => item.category))];
const gallery = document.getElementById('gallery');
const filters = document.getElementById('filters');
const more = document.getElementById('more');
const viewer = document.getElementById('viewer');
const screen = document.getElementById('screen');
const reel = document.getElementById('reel');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 'All work';
let limit = 6;
const visiblePreviews = new Set();
function syncPreview(video) {
  if (visiblePreviews.has(video) && !document.hidden && !viewer.open) {
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}
const previewObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!target.isConnected) continue;
    if (isIntersecting) {
      visiblePreviews.add(target);
      if (!reduceMotion.matches) target.closest('.card').classList.add('cardRevealed');
    } else {
      visiblePreviews.delete(target);
    }
    syncPreview(target);
  }
});
function syncVisiblePreviews() {
  visiblePreviews.forEach(syncPreview);
}
document.addEventListener('visibilitychange', () => {
  syncVisiblePreviews();
  if (document.hidden) reel.pause();
});
function openProject(item) {
  document.getElementById('filmTitle').textContent = item.title;
  document.getElementById('original').href = item.url;
  const frame = document.createElement('iframe');
  frame.src = 'https://drive.google.com/file/d/' + encodeURIComponent(item.id) + '/preview';
  frame.title = item.title;
  frame.allow = 'autoplay; fullscreen';
  frame.allowFullscreen = true;
  screen.replaceChildren(frame);
  reel.pause();
  viewer.showModal();
  syncVisiblePreviews();
}
function projectCard(item) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.addEventListener('click', () => openProject(item));

  const still = document.createElement('span');
  still.className = 'still';
  if (item.previewOnDrive) {
    const label = document.createElement('span');
    label.className = 'drivePreviewLabel';
    label.textContent = 'Play film';
    still.append(label);
  } else {
    const preview = document.createElement('video');
    preview.muted = true;
    preview.defaultMuted = true;
    preview.playsInline = true;
    preview.loop = true;
    preview.preload = 'none';
    preview.dataset.src = 'previews/' + item.id + '.mp4';
    preview.setAttribute('aria-hidden', 'true');
    still.append(preview);
    previewObserver.observe(preview);
  }
  const symbol = document.createElement('span');
  symbol.className = 'mediaIcon';
  symbol.setAttribute('aria-hidden', 'true');
  const play = document.createElement('i');
  play.className = 'play';
  symbol.append(play);
  still.append(symbol);

  const category = document.createElement('span');
  category.className = 'category';
  category.textContent = item.category;
  const title = document.createElement('span');
  title.className = 'title';
  title.textContent = item.title;
  card.append(still,category,title);
  return card;
}
function render() {
  previewObserver.disconnect();
  visiblePreviews.clear();
  for (const oldPreview of gallery.querySelectorAll('video')) oldPreview.pause();
  const matching = selected === 'All work' ? featured : media.filter(item => item.category === selected);
  const visibleLimit = ['Events', 'Wedding'].includes(selected) ? matching.length : limit;
  gallery.replaceChildren(...matching.slice(0,visibleLimit).map(projectCard));
  more.hidden = matching.length <= visibleLimit;
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button.dataset.category === selected));
}
const spotlight = ['#ZERO', 'Pringles', 'Oo Beta Ji', 'Rashmeet Kaur', 'Running', 'Campa'];
const featured = spotlight.map(title => media.find(item => item.title === title)).filter(Boolean);
featured.push(...media.filter(item => !featured.includes(item)));

const categoryPaths = {
  'All work': 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  Ads: 'M3 9h5l10-5v16L8 15H3z M8 9v6 M5 15l2 5h3l-2-5 M21 10v4',
  Events: 'M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16 M8 15h2 M14 15h2',
  Wedding: 'M12 20s-8-4.8-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5.2-8 10-8 10z',
  Gym: 'M2 10v4 M5 7v10 M8 5v14 M8 12h8 M16 5v14 M19 7v10 M22 10v4',
  'Music video': 'M9 17V6l11-3v12 M9 10l11-3 M9 17c0 4-6 5-6 2 0-3 6-5 6-2z M20 15c0 4-6 5-6 2 0-3 6-5 6-2z',
  Promotion: 'M3 20h18 M5 16l5-6 4 3 6-8 M15 5h5v5',
  'Short movie': 'M3 10h18v11H3z M3 10l-1-5 18-3 1 5z M7 4l3 4 M13 3l3 4 M7 15h7',
  Sports: 'M16 5a2 2 0 1 0 0-.01 M4 12l5-4 4 1 3 4 4 1 M13 10l-4 6 5 2-1 4 M9 16l-3 4H2'
};
for (const category of ['All work', ...categories]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.category = category;
  button.setAttribute('aria-controls', 'gallery');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', categoryPaths[category] || categoryPaths['All work']);
  svg.append(path);
  const label = document.createElement('span');
  label.textContent = category;
  button.append(svg, label);
  button.addEventListener('click', () => { selected = category; limit = 6; render(); });
  filters.append(button);
}
more.addEventListener('click', () => { limit += 6; render(); });
document.getElementById('close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => {
  screen.replaceChildren();
  syncVisiblePreviews();
});
render();


const reelVisibility = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) reel.pause();
  else if (!document.hidden && !viewer.open && !reduceMotion.matches) reel.play().catch(() => {});
}, {threshold: 0.25});
reelVisibility.observe(reel);

if (!reduceMotion.matches) {
  const sections = document.querySelectorAll('main > section:not(.hero) .sectionTop, .reelMonitor, .studies figure, .about .detail, .process > div, #contact > *');
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      reveals.unobserve(entry.target);
    }
  }, {rootMargin: '0px 0px -5% 0px'});
  for (const section of sections) {
    if (section.getBoundingClientRect().top < innerHeight * 0.9) continue;
    section.classList.add('scrollReveal');
    reveals.observe(section);
  }

  const count = document.getElementById('project-count');
  const target = Number(count.textContent);
  const counter = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    counter.disconnect();
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - start) / 1500);
      count.textContent = Math.round(target * (1 - (1 - progress) ** 2));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, {threshold: 0.5});
  counter.observe(count);
}
