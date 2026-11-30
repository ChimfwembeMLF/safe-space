// Minimal progressive enhancement.
// Confirm destructive actions (delete buttons carrying data-confirm).
document.addEventListener('submit', (e) => {
  const form = e.target;
  const msg = form.getAttribute('data-confirm');
  if (msg && !window.confirm(msg)) {
    e.preventDefault();
  }
});
