const lights = [
  { key: 'red', label: 'אור אדום' },
  { key: 'blue', label: 'אור כחול' },
];

const presets = [
  { name: 'ללא תאורה', red: 0, blue: 0 },
  { name: 'אדום', red: 100, blue: 0 },
  { name: 'כחול', red: 0, blue: 100 },
  { name: 'אדום וכחול', red: 100, blue: 100 },
];

const surfaces = [
  ['רקע העמוד', 'var(--surface-page)'],
  ['רקע לפקד', 'var(--surface-control)'],
  ['פאנל עם זוהר כחול', 'var(--surface-glow)'],
];

const storageKey = 'copcoin.ui-elements.lighting.v1';

export function mountLightingComponents(root) {
  root.innerHTML = `
    <article class="component-example component-example--wide">
      <h3>תאורת חלון ההתחברות</h3>
      <div class="component-preview" lang="he" dir="rtl">
        <div class="light-editor">
          <div class="ui-light-surface light-editor__sample" role="img" aria-label="תצוגה מקדימה של תאורת החלון"></div>
          <div class="light-editor__presets">
            <div class="ui-tabs" role="group" aria-label="מקורות האור">
              ${presets.map(({ name }, index) => `<button type="button" data-light-preset="${index}" aria-pressed="false">${name}</button>`).join('')}
            </div>
            <button class="lab-reset" type="button" data-light-reset>איפוס תאורה</button>
          </div>
          <div class="light-editor__ranges">
            ${lights.map(({ key, label }) => `
              <label class="light-editor__range" for="light-strength-${key}">
                <span>${label}<output for="light-strength-${key}" dir="ltr"></output></span>
                <input id="light-strength-${key}" data-light="${key}" aria-label="${label}" type="range" min="0" max="150" step="1" dir="ltr">
              </label>`).join('')}
          </div>
          <p class="lab-note">השינויים בתאורה נשמרים בדפדפן הזה לתצוגה בעמוד הרכיבים.</p>
        </div>
      </div>
    </article>
    <article class="component-example component-example--wide">
      <h3>משטחי רקע</h3>
      <div class="component-preview" lang="he" dir="rtl">
        <div class="surface-samples">
          ${surfaces.map(([label, background]) => `<figure><div aria-hidden="true" class="surface-samples__swatch" style="background:${background}"></div><figcaption>${label}</figcaption></figure>`).join('')}
        </div>
      </div>
    </article>`;

  const palette = root.ownerDocument.documentElement;
  const sliders = [...root.querySelectorAll('input[data-light]')];
  const buttons = [...root.querySelectorAll('[data-light-preset]')];

  function refresh() {
    const strengths = {};
    for (const slider of sliders) {
      const key = slider.dataset.light;
      const value = slider.valueAsNumber;
      strengths[key] = value;
      slider.labels[0].querySelector('output').value = `${value}%`;
      slider.setAttribute('aria-valuetext', `${value}%`);
    }
    for (const button of buttons) {
      const preset = presets[Number(button.dataset.lightPreset)];
      const active = (preset.red > 0) === (strengths.red > 0) && (preset.blue > 0) === (strengths.blue > 0);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  function apply() {
    const stored = {};
    for (const slider of sliders) {
      const key = slider.dataset.light;
      stored[key] = slider.valueAsNumber;
      palette.style.setProperty(`--light-${key}-strength`, String(stored[key] / 100));
    }
    try { localStorage.setItem(storageKey, JSON.stringify(stored)); } catch { /* Preview also works without storage. */ }
    refresh();
  }

  function readTheme() {
    const style = getComputedStyle(palette);
    for (const slider of sliders) {
      const value = parseFloat(style.getPropertyValue(`--light-${slider.dataset.light}-strength`));
      slider.value = String(Math.round((Number.isFinite(value) ? value : 1) * 100));
    }
    refresh();
  }

  readTheme();
  let settings;
  try { settings = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Ignore inaccessible or invalid settings. */ }
  if (settings && lights.every(({ key }) => Number.isInteger(settings[key]) && settings[key] >= 0 && settings[key] <= 150)) {
    for (const slider of sliders) slider.value = String(settings[slider.dataset.light]);
    apply();
  }
  for (const slider of sliders) {
    slider.addEventListener('input', apply);
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const preset = presets[Number(button.dataset.lightPreset)];
      for (const slider of sliders) slider.value = String(preset[slider.dataset.light]);
      apply();
    });
  }
  root.querySelector('[data-light-reset]').addEventListener('click', () => {
    for (const { key } of lights) palette.style.removeProperty(`--light-${key}-strength`);
    try { localStorage.removeItem(storageKey); } catch { /* No saved settings to clear. */ }
    readTheme();
  });
}
