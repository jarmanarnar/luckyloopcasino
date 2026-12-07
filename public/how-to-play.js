import { requestDialogClose } from './dialog-motion.js';

let controller;

export function initHowToPlay({ router } = {}) {
  if (controller) return controller;
  const dialog = document.querySelector('#how-to-play-dialog');
  if (!dialog) return;
  const steps = [...dialog.querySelectorAll('.how-to-play-body > section')];
  const previous = dialog.querySelector('#how-to-play-previous');
  const next = dialog.querySelector('#how-to-play-next');
  const close = dialog.querySelector('#how-to-play-close');
  const status = dialog.querySelector('#how-to-play-step');
  if (!steps.length || !previous || !next || !close || !status) return;
  let index = 0, opener = null;

  function showStep(position) {
    const returnToNext = position === 0 && document.activeElement === previous;
    index = position;
    steps.forEach((step, i) => { step.hidden = i !== index; });
    previous.hidden = index === 0;
    next.textContent = index === steps.length - 1 ? 'Done' : 'Next';
    status.textContent = (index + 1) + ' of ' + steps.length;
    if (returnToNext) next.focus({ preventScroll: true });
    dialog.querySelector('.how-to-play-body').scrollTop = 0;
  }

  previous.addEventListener('click', () => { if (index > 0) showStep(index - 1); });
  next.addEventListener('click', () => {
    if (index === steps.length - 1) requestDialogClose(dialog);
    else showStep(index + 1);
  });
  close.addEventListener('click', () => requestDialogClose(dialog));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && index > 0) showStep(index - 1);
    else if (event.key === 'ArrowRight' && index < steps.length - 1) showStep(index + 1);
    else return;
    event.preventDefault();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) requestDialogClose(dialog);
  });
  dialog.addEventListener('close', () => {
    [opener, document.querySelector('#mobile-nav-menu'), document.querySelector('.site-logo')]
      .find(element => element?.getClientRects().length && !element.closest('[inert]'))?.focus({ preventScroll: true });
  });
  router?.subscribe(() => { if (dialog.open) dialog.close(); });

  controller = {
    openHowToPlay({ returnFocusTo = document.activeElement } = {}) {
      if (dialog.open) return;
      if (document.querySelector('dialog[open]') && !returnFocusTo?.closest('dialog[open]')) return;
      opener = returnFocusTo;
      showStep(0);
      dialog.showModal();
    },
  };
  return controller;
}

