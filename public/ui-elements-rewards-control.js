import { initRewardsPopover } from './rewards-popover.js';
import { createRewardsWheelEntry } from './spin-wheel.js';

export function mountRewardsPanel(trigger, panel, account) {
  const close = panel.querySelector('.rewards-popover__close');
  const more = panel.querySelector('.rewards-popover__more');
  trigger.removeAttribute('popovertarget');
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');
  panel.removeAttribute('popover');
  panel.classList.add('library-rewards-panel');
  panel.hidden = true;
  close.removeAttribute('popovertarget');
  close.removeAttribute('popovertargetaction');
  more.removeAttribute('href');
  more.setAttribute('role', 'link');
  more.tabIndex = 0;
  initRewardsPopover({ trigger, panel, account, inline: true });
  if (account.isSignedIn()) {
    const { rewardsList, rewardsDescription, rewardsWaiting } = createRewardsWheelEntry();
    rewardsDescription.textContent = '3 spins available';
    rewardsWaiting.hidden = true;
    panel.querySelector('header').after(rewardsList);
  }
  function toggle(open) {
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (!open) trigger.focus({ preventScroll: true });
  }
  trigger.addEventListener('click', () => toggle(panel.hidden));
  close.addEventListener('click', () => toggle(false));
  for (const target of [trigger, panel]) target.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      toggle(false);
    }
  });
}

export function revealRewardsPart(element) {
  const panel = element.closest('.library-rewards-panel');
  if (panel?.hidden) document.querySelector('.header-rewards[aria-controls="' + panel.id + '"]')?.click();
}

export function mountRewardsControl(preview, template) {
  const trigger = document.importNode(template.querySelector('#header-rewards'), true);
  const panel = document.importNode(template.querySelector('#rewards-popover'), true);
  panel.hidden = true;
  const layout = document.createElement('label');
  layout.lang = 'he';
  layout.dir = 'rtl';
  layout.className = 'library-rewards-layout';
  layout.append('תצוגה ');
  const select = document.createElement('select');
  select.append(new Option('דסקטופ · אייקון וטקסט', 'block'), new Option('מובייל · אייקון בלבד', 'none'));
  const mobile = window.matchMedia('(max-width: 760px)');
  layout.append(select);
  function showLayout() {
    trigger.style.setProperty('--rewards-label-display', select.value);
    preview.dataset.rewardsLayout = select.value === 'none' ? 'mobile' : 'desktop';
  }
  function matchViewport() {
    select.value = mobile.matches ? 'none' : 'block';
    showLayout();
  }
  mobile.addEventListener('change', matchViewport);
  select.addEventListener('change', () => {
    mobile.removeEventListener('change', matchViewport);
    showLayout();
  });
  matchViewport();
  preview.append(trigger, layout, panel);
}
