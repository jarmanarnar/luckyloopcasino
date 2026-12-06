export function bindSearchClear(input, button, onClear) {
  function syncClear() {
    button.hidden = !input.value;
  }
  button.addEventListener('click', () => {
    input.value = '';
    syncClear();
    onClear?.();
    input.focus({ preventScroll: true });
  });
  syncClear();
  return syncClear;
}

export function bindPasswordToggle(input, button) {
  function setVisible(visible) {
    input.type = visible ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(visible));
    button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  }
  button.addEventListener('click', () => setVisible(input.type === 'password'));
  return setVisible;
}
