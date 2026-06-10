// Progress tracking — saved in localStorage, no accounts needed.
const PROGRESS_KEY = 'bonsai-progress';
const TOTAL_CHAPTERS = 8;

function getProgress() {
  try {
    return new Set(JSON.parse(localStorage.getItem(PROGRESS_KEY)) || []);
  } catch {
    return new Set();
  }
}

function saveProgress(set) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify([...set]));
}

function markComplete(chapterId) {
  const done = getProgress();
  done.add(chapterId);
  saveProgress(done);
  renderProgress();
}

function isComplete(chapterId) {
  return getProgress().has(chapterId);
}

// Paint progress state into whatever page we're on.
function renderProgress() {
  const done = getProgress();

  // Homepage: chapter cards + overall bar
  document.querySelectorAll('[data-chapter]').forEach((card) => {
    card.classList.toggle('done', done.has(card.dataset.chapter));
  });

  const fill = document.getElementById('progress-fill');
  const label = document.getElementById('progress-label');
  if (fill) {
    const pct = Math.round((done.size / TOTAL_CHAPTERS) * 100);
    fill.style.width = pct + '%';
    if (label) {
      label.textContent =
        done.size === 0 ? "Fresh soil — let's get growing! 🌱"
        : done.size === TOTAL_CHAPTERS ? '100% — you are officially a bonsai person 🏆'
        : `${done.size} of ${TOTAL_CHAPTERS} chapters done (${pct}%) — keep growing!`;
    }
  }

  // Chapter page: "mark complete" button state
  const btn = document.getElementById('mark-complete');
  if (btn && done.has(btn.dataset.chapter)) {
    btn.textContent = '✓ Chapter complete!';
    btn.classList.remove('btn-orange');
  }
}

function confettiBurst() {
  const bits = ['🍃', '🌿', '✨', '🍂', '🌱', '💚'];
  for (let i = 0; i < 28; i++) {
    const el = document.createElement('span');
    el.className = 'confetti';
    el.textContent = bits[i % bits.length];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDuration = 2.2 + Math.random() * 2 + 's';
    el.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderProgress();

  const btn = document.getElementById('mark-complete');
  if (btn) {
    btn.addEventListener('click', () => {
      markComplete(btn.dataset.chapter);
      confettiBurst();
    });
  }
});
