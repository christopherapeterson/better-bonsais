// Quiz engine — each chapter page defines `window.QUIZ = { chapter, questions }`
// where questions = [{ q, opts: [..], answer: index, right: 'msg', wrong: 'msg' }]

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('quiz-root');
  if (!root || !window.QUIZ) return;

  const { chapter, questions } = window.QUIZ;
  let score = 0;
  let answered = 0;

  questions.forEach((item, qi) => {
    const card = document.createElement('div');
    card.className = 'quiz-card';

    const q = document.createElement('p');
    q.className = 'quiz-q';
    q.innerHTML = `<span class="qnum">${qi + 1}</span>${item.q}`;
    card.appendChild(q);

    const opts = document.createElement('div');
    opts.className = 'quiz-opts';
    const feedback = document.createElement('p');
    feedback.className = 'quiz-feedback';

    item.opts.forEach((opt, oi) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        opts.querySelectorAll('button').forEach((b) => (b.disabled = true));
        const correct = oi === item.answer;
        if (correct) {
          btn.classList.add('correct');
          feedback.textContent = '✅ ' + (item.right || 'Nailed it!');
          score++;
        } else {
          btn.classList.add('wrong');
          opts.querySelectorAll('button')[item.answer].classList.add('correct');
          feedback.textContent = '❌ ' + (item.wrong || 'Not quite — the green one is the answer.');
        }
        answered++;
        if (answered === questions.length) showResult();
      });
      opts.appendChild(btn);
    });

    card.appendChild(opts);
    card.appendChild(feedback);
    root.appendChild(card);
  });

  function showResult() {
    const result = document.createElement('div');
    result.className = 'quiz-card quiz-result';

    const verdicts = [
      'Hmm… maybe re-read this one? The trees believe in you. 🌱',
      'Getting there — give the chapter another skim! 🍃',
      'Solid! Your inner gardener is waking up. 🌿',
      'So close to perfect — very groovy. ✨',
      'PERFECT SCORE! The bonsai spirits are pleased. 🏆',
    ];
    result.innerHTML = `<p>You scored ${score} / ${questions.length}</p><p style="font-family:var(--body);font-size:1rem;font-weight:500;">${verdicts[score]}</p>`;

    const done = document.createElement('button');
    done.className = 'btn btn-orange';
    done.id = 'quiz-complete';
    done.textContent = score === questions.length ? 'Claim your glory →' : 'Mark chapter complete →';
    done.addEventListener('click', () => {
      markComplete(chapter);
      confettiBurst();
      done.textContent = '✓ Chapter complete!';
      done.disabled = true;
    });
    result.appendChild(done);
    root.appendChild(result);
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});
