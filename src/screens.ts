import './screens.css';

const desktop = matchMedia('(min-width: 941px) and (pointer: fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const main = document.querySelector('main')!;
const links = [...document.querySelectorAll<HTMLAnchorElement>('nav a[data-id]')];
const pages = links.map(link => link.dataset.id!);
const veil = document.createElement('div');
veil.className = 'screen-wipe';
veil.setAttribute('aria-hidden','true');
document.body.append(veil);

// Two staggered waves of translucent facets, moving from right to left.
for (let row = 0; row < 4; row++) {
  for (let col = 0; col < 7; col++) {
    const tile = document.createElement('i');
    tile.style.left = `${col * 18 - 8}%`;
    tile.style.top = `${row * 28 - 6}%`;
    tile.style.animationDelay = `${(6-col)*52 + ((row*13+col*7)%11)*9}ms`;
    veil.append(tile);
  }
}

let current = 0;
let busy = false;
let timer = 0;
let lastWheel = 0;
let accumulated = 0;
function render(index: number) {
  current = index;
  root.dataset.screen = pages[index];
  main.scrollTop = 0;
  links.forEach((link,i) => link.classList.toggle('active', i === index));
  if (main.contains(document.activeElement)) main.focus({preventScroll:true});
}
function stop() {
  clearTimeout(timer);
  root.classList.remove('changing');
  busy = false;
}
function navigate(index: number, historyMode: 'push'|'replace'|'none') {
  if (busy || index === current || !pages[index]) return;
  if (historyMode === 'push') history.pushState(null,'',`#${pages[index]}`);
  if (historyMode === 'replace') history.replaceState(null,'',`#${pages[index]}`);
  if (reduced.matches) return render(index);
  busy = true;
  root.classList.add('changing');
  timer = window.setTimeout(() => {
    render(index);
    timer = window.setTimeout(stop, 640);
  }, 790);
}
const fromHash = () => Math.max(0,pages.indexOf(location.hash.slice(1)));
function init() {
  stop();
  if (desktop.matches) {
    main.tabIndex = -1;
    render(fromHash());
  } else {
    delete root.dataset.screen;
    main.removeAttribute('tabindex');
  }
}
init();
desktop.addEventListener('change',init);
window.addEventListener('hashchange',init);
document.querySelectorAll<HTMLAnchorElement>('nav a[data-id], .all-posts').forEach(link => link.addEventListener('click',event => {
  if (!desktop.matches || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  event.preventDefault();
  navigate(pages.indexOf(link.hash.slice(1)),'push');
}));
window.addEventListener('wheel',event => {
  if (!desktop.matches || event.ctrlKey || document.querySelector('dialog[open]') || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  const now = performance.now();
  const gap = now - lastWheel;
  lastWheel = now;
  const direction = Math.sign(event.deltaY);
  // Let a long list scroll normally until its edge, then require a new gesture.
  const room = direction > 0 ? main.scrollHeight - main.clientHeight - main.scrollTop : main.scrollTop;
  if (!busy && room > 1 && main.contains(event.target as Node)) {
    accumulated = Infinity;
    return;
  }
  event.preventDefault();
  if (busy || (gap < 100 && accumulated === Infinity)) {
    accumulated = Infinity;
    return;
  }
  if (gap >= 100 || Math.sign(accumulated) !== direction) accumulated = 0;
  accumulated += event.deltaY * (event.deltaMode ? 40 : 1);
  if (Math.abs(accumulated) >= 25) {
    accumulated = Infinity;
    navigate(current + direction,'replace');
  }
},{passive:false});
window.addEventListener('keydown',event => {
  if (!desktop.matches || document.querySelector('dialog[open]') || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key !== 'PageDown' && event.key !== 'PageUp') return;
  const direction = event.key === 'PageDown' ? 1 : -1;
  event.preventDefault();
  if (busy) return;
  if (direction > 0 ? main.scrollTop + main.clientHeight < main.scrollHeight - 1 : main.scrollTop > 1) {
    main.scrollBy(0,direction * main.clientHeight * .85);
  } else navigate(current + direction,'replace');
});
