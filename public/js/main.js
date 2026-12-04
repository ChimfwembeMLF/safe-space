// Minimal progressive enhancement. Everything here is optional: pages work
// without JavaScript. No inline handlers (the CSP blocks inline scripts).

// Confirm destructive actions (forms carrying data-confirm).
document.addEventListener('submit', (e) => {
  const form = e.target;
  const msg = form.getAttribute('data-confirm');
  if (msg && !window.confirm(msg)) {
    e.preventDefault();
  }
});

// Show / hide toggle for every password field.
document.querySelectorAll('input[type="password"]').forEach((input, i) => {
  if (!input.id) input.id = `password-${i}`;
  const wrap = document.createElement('div');
  wrap.className = 'password-wrap';
  input.parentNode.insertBefore(wrap, input);
  wrap.appendChild(input);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'password-toggle';
  btn.setAttribute('aria-controls', input.id);
  btn.setAttribute('aria-pressed', 'false');
  btn.textContent = 'Show';
  btn.setAttribute('aria-label', 'Show password');
  wrap.appendChild(btn);

  btn.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    input.focus();
  });

  // Never submit with the password left visible on screen.
  input.form?.addEventListener('submit', () => {
    input.type = 'password';
  });
});

// Guided breathing: in 4s, hold 2s, out 6s.
document.querySelectorAll('[data-breathing]').forEach((tool) => {
  const toggle = tool.querySelector('[data-breathing-toggle]');
  const cue = tool.querySelector('.breath-cue');
  const circle = tool.querySelector('.breath-circle');
  const phases = [
    { label: 'Breathe in…', secs: 4, cls: 'inhale' },
    { label: 'Hold…', secs: 2, cls: 'hold' },
    { label: 'Breathe out slowly…', secs: 6, cls: 'exhale' },
  ];
  const ROUNDS = 5;
  let timer = null;

  function stop(message) {
    clearTimeout(timer);
    timer = null;
    circle.className = 'breath-circle';
    cue.textContent = message;
    toggle.textContent = 'Start';
  }

  function run(round, phase) {
    if (round >= ROUNDS) return stop('Well done. Notice how you feel now.');
    const p = phases[phase];
    circle.className = `breath-circle ${p.cls}`;
    circle.style.setProperty('--phase-secs', `${p.secs}s`);
    cue.textContent = `${p.label} (${round + 1} of ${ROUNDS})`;
    timer = setTimeout(() => {
      const next = (phase + 1) % phases.length;
      run(next === 0 ? round + 1 : round, next);
    }, p.secs * 1000);
  }

  toggle.addEventListener('click', () => {
    if (timer) return stop('Paused. Press start to begin again.');
    toggle.textContent = 'Stop';
    run(0, 0);
  });
});
