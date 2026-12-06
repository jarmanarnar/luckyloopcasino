export function mountRewardsControl(preview, template) {
  const trigger = document.importNode(template.querySelector('#header-rewards'), true);
  const layout = document.createElement('label');
  layout.lang = 'he';
  layout.dir = 'rtl';
  layout.className = 'library-rewards-layout';
  layout.append('תצוגה ');
  const select = document.createElement('select');
  select.append(new Option('אייקון וטקסט', 'block'), new Option('אייקון בלבד', 'none'));
  layout.append(select);
  function showLayout() {
    trigger.style.setProperty('--rewards-label-display', select.value);
  }
  select.addEventListener('change', showLayout);
  showLayout();
  preview.append(trigger, layout);
}
