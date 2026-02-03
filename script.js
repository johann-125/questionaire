// Simple valentine questionnaire (Yes/No style)
const $ = (sel) => document.querySelector(sel);
const intro = $('#intro');
const quiz = $('#quiz');
const ask = $('#ask');
const photo = $('#photo');
const startBtn = $('#startBtn');
const qTitle = $('#q-title');
const progressBar = $('#progressBar');
const confettiRoot = $('#confetti');
const usPhotoEl = document.getElementById('usPhoto');

// Yes/No buttons inside quiz
const yesOptionBtn = $('#yesOptionBtn');
const noOptionBtn = $('#noOptionBtn');

// Ask section buttons
const yesBtn = $('#yesBtn');
const noBtn = $('#noBtn');
const askButtons = document.querySelector('.ask-buttons');

// Playful modal for another chance
const chanceModal = $('#chanceModal');
const modalChooseYes = $('#modalChooseYes');
const modalStillNo = $('#modalStillNo');

// Replace these with your own Yes/No questions anytime
const questions = [
  { text: "Do you like surprises?" },
  { text: "Do you enjoy spending time with me?" },
  { text: "Are you ready for a tiny adventure?" },
  { text: "Do you promise to smile today?" },
];

let idx = 0;
const answers = [];

function show(view) {
  [intro, quiz, ask, photo].forEach(v => v.classList.remove('active'));
  view.classList.add('active');
}

function renderQuestion() {
  const q = questions[idx];
  qTitle.textContent = q.text;
  const pct = Math.round(((idx) / questions.length) * 100);
  progressBar.style.width = `${pct}%`;
}

function toggleModal(showIt) {
  if (showIt) {
    chanceModal.classList.add('show');
    chanceModal.setAttribute('aria-hidden', 'false');
  } else {
    chanceModal.classList.remove('show');
    chanceModal.setAttribute('aria-hidden', 'true');
  }
}

function heartBurstFrom(x, y) {
  const colors = ['#ff4d8d', '#ff86b3', '#ffb3c7', '#ff6ea5'];
  for (let i = 0; i < 10; i++) {
    const h = document.createElement('div');
    h.className = 'burst-heart';
    h.style.left = x + 'px';
    h.style.top = y + 'px';
    h.style.background = colors[Math.floor(Math.random()*colors.length)];
    const dx = (Math.random() - 0.5) * 80;
    const dy = -20 - Math.random() * 80;
    h.style.transition = 'transform .7s ease, opacity .7s ease';
    h.style.transform = 'translate(-50%, -50%) scale(0.6) rotate(45deg)';
    h.style.opacity = '1';
    document.body.appendChild(h);
    requestAnimationFrame(() => {
      h.style.transform = `translate(${dx}px, ${dy}px) scale(1.2) rotate(45deg)`;
      h.style.opacity = '0';
    });
    setTimeout(() => h.remove(), 800);
  }
}

function celebrate() {
  // create falling hearts for 3 seconds
  const duration = 3000;
  const end = Date.now() + duration;
  const colors = ['#ff4d8d', '#ff86b3', '#ffb3c7', '#ff6ea5'];

  function frame() {
    for (let i = 0; i < 12; i++) {
      const h = document.createElement('div');
      h.className = 'heart';
      const size = 10 + Math.random() * 12;
      h.style.width = `${size}px`;
      h.style.height = `${size}px`;
      h.style.left = `${Math.random() * 100}%`;
      h.style.background = colors[Math.floor(Math.random()*colors.length)];
      h.style.animation = `fall ${2 + Math.random()*2}s linear`;
      confettiRoot.appendChild(h);
      setTimeout(() => h.remove(), 4000);
    }
    if (Date.now() < end) requestAnimationFrame(frame);
  }
  frame();
}

// If JPG is missing, try PNG automatically (and re-check in case error fired before listener)
if (usPhotoEl) {
  const swapToPng = () => {
    const triedPng = usPhotoEl.getAttribute('data-tried-png');
    if (!triedPng) {
      usPhotoEl.setAttribute('data-tried-png', '1');
      usPhotoEl.src = 'assets/images/us.png?v=20260203';
    }
  };
  usPhotoEl.addEventListener('error', swapToPng);
  // If the image already finished with error before we attached the handler
  if (usPhotoEl.complete && usPhotoEl.naturalWidth === 0) {
    swapToPng();
  }
}

startBtn.addEventListener('click', () => {
  show(quiz);
  idx = 0;
  renderQuestion();
});

function advance() {
  if (idx < questions.length - 1) {
    idx++;
    renderQuestion();
  } else {
    progressBar.style.width = '100%';
    show(ask);
    initDodgeNo();
  }
}

yesOptionBtn.addEventListener('click', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  heartBurstFrom(rect.left + rect.width/2, rect.top + rect.height/2);
  answers[idx] = 'Yes';
  advance();
});

noOptionBtn.addEventListener('click', () => {
  // show playful modal with angry emoji and offer another chance
  toggleModal(true);
});

modalChooseYes.addEventListener('click', () => {
  toggleModal(false);
  answers[idx] = 'Yes';
  advance();
});

modalStillNo.addEventListener('click', () => {
  toggleModal(false);
  answers[idx] = 'No';
  advance();
});

yesBtn.addEventListener('click', () => {
  show(photo);
  celebrate();
});

// Slippery "No" button behaviors
function initDodgeNo() {
  if (!noBtn || !askButtons) return;
  noBtn.style.position = 'absolute';
  // initial position
  placeNoRandom();

  // mouse/touch handlers
  noBtn.addEventListener('mouseenter', dodge, { once: false });
  noBtn.addEventListener('focus', dodge, { once: false });
  noBtn.addEventListener('click', (e) => { e.preventDefault(); dodge(); });
  noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); dodge(); }, { passive: false });
  askButtons.addEventListener('mousemove', maybeDodgeNear);
  window.addEventListener('resize', placeNoRandom);
}

function getBounds() {
  const c = askButtons.getBoundingClientRect();
  const b = noBtn.getBoundingClientRect();
  return { c, b };
}

function placeNoRandom() {
  const { c, b } = getBounds();
  const maxX = Math.max(0, c.width - b.width);
  const maxY = Math.max(0, c.height - b.height);
  const x = Math.random() * maxX;
  const y = Math.random() * maxY;
  noBtn.style.left = x + 'px';
  noBtn.style.top = y + 'px';
}

function dodge() {
  // jump to a different spot
  placeNoRandom();
}

function maybeDodgeNear(e) {
  const { c, b } = getBounds();
  const cx = e.clientX - c.left;
  const cy = e.clientY - c.top;
  const bx = (parseFloat(noBtn.style.left) || 0) + b.width / 2;
  const by = (parseFloat(noBtn.style.top) || 0) + b.height / 2;
  const dx = cx - bx;
  const dy = cy - by;
  const dist = Math.hypot(dx, dy);
  if (dist < 90) {
    placeNoRandom();
  }
}

