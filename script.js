const actions = document.getElementById('actions');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const noPlaceholder = document.getElementById('noPlaceholder');
let lastMoveAt = 0;
let noPos = { x: 0, y: 0 };
let yesScale = 1;
let yesGrowTimer = null;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function applyNoTransform() {
  noBtn.style.transform = `translate(${noPos.x}px, ${noPos.y}px)`;
}

function applyYesScale() {
  yesBtn.style.setProperty('--yes-scale', yesScale);
}

function growYes(amount) {
  yesScale = clamp(yesScale + amount, 1, 12);
  applyYesScale();
}

function computeBounds() {
  const b = noBtn.getBoundingClientRect();
  const padding = 8;
  return {
    minX: padding,
    maxX: Math.max(padding, window.innerWidth - b.width - padding),
    minY: padding,
    maxY: Math.max(padding, window.innerHeight - b.height - padding),
  };
}

function moveNoAwayFrom(clientX, clientY) {
  const b = noBtn.getBoundingClientRect();

  const cx = noPos.x + b.width / 2;
  const cy = noPos.y + b.height / 2;

  const dx = cx - clientX;
  const dy = cy - clientY;
  const dist = Math.max(1, Math.hypot(dx, dy));

  const bounds = computeBounds();
  const step = 140;
  const ux = dx / dist;
  const uy = dy / dist;

  const targetX = clamp(noPos.x + ux * step + (Math.random() - 0.5) * 30, bounds.minX, bounds.maxX);
  const targetY = clamp(noPos.y + uy * step + (Math.random() - 0.5) * 24, bounds.minY, bounds.maxY);

  noPos.x = targetX;
  noPos.y = targetY;
  applyNoTransform();

  growYes(0.06);
}

function onPointerMove(e) {
  const now = Date.now();
  if (now - lastMoveAt < 70) return;
  lastMoveAt = now;

  const b = noBtn.getBoundingClientRect();
  const cx = b.left + b.width / 2;
  const cy = b.top + b.height / 2;
  const d = Math.hypot(e.clientX - cx, e.clientY - cy);

  const danger = Math.max(140, Math.max(b.width, b.height) * 1.8);
  if (d < danger) moveNoAwayFrom(e.clientX, e.clientY);
}

yesBtn.addEventListener('click', () => {
  window.location.href = 'yes.html';
});

window.addEventListener('mousemove', onPointerMove);
noBtn.addEventListener('mouseenter', onPointerMove);

window.addEventListener('load', () => {
  const b = noBtn.getBoundingClientRect();
  const bounds = computeBounds();

  const ph = noPlaceholder.getBoundingClientRect();
  const startX = ph.left + (ph.width - b.width) / 2;
  const startY = ph.top + (ph.height - b.height) / 2;

  noPos = {
    x: clamp(startX, bounds.minX, bounds.maxX),
    y: clamp(startY, bounds.minY, bounds.maxY),
  };
  applyNoTransform();

  applyYesScale();
  if (!yesGrowTimer) {
    yesGrowTimer = window.setInterval(() => {
      growYes(0.03);
    }, 1000);
  }
});

window.addEventListener('resize', () => {
  const bounds = computeBounds();
  noPos.x = clamp(noPos.x, bounds.minX, bounds.maxX);
  noPos.y = clamp(noPos.y, bounds.minY, bounds.maxY);
  applyNoTransform();
});
