let templateRequest;

export function createExample(root, title, wide = false) {
  const article = document.createElement('article');
  article.className = 'component-example' + (wide ? ' component-example--wide' : '');
  const heading = document.createElement('h3');
  heading.textContent = title;
  const preview = document.createElement('div');
  preview.className = 'component-preview';
  preview.dir = 'ltr';
  preview.lang = 'en';
  article.append(heading, preview);
  root.append(article);
  return preview;
}

export function describeExample(preview, usage, sources) {
  const footer = document.createElement('footer');
  footer.className = 'library-spec';
  const description = document.createElement('p');
  description.textContent = usage;
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'מקור בעיצוב ובקוד';
  const sourceList = document.createElement('div');
  sourceList.className = 'library-source-list';
  for (const value of sources.flatMap(source => source.split(' · '))) {
    const isFile = /^[\w-]+\.(css|js|html)$/.test(value);
    const item = document.createElement(isFile ? 'a' : 'code');
    item.dir = 'ltr';
    item.textContent = value;
    if (isFile) {
      item.href = 'https://github.com/jarmanarnar/luckyloopcasino/blob/main/public/' + value;
      item.target = '_blank';
      item.rel = 'noopener';
    }
    sourceList.append(item);
  }
  details.append(summary, sourceList);
  footer.append(description, details);
  preview.after(footer);
  return details;
}

export function getAppTemplate() {
  const templateUrl = new URL('./', import.meta.url);
  const release = new URL(import.meta.url).searchParams.get('v');
  if (release) templateUrl.searchParams.set('v', release);
  templateRequest ??= fetch(templateUrl, { credentials: 'same-origin' }).then(async response => {
    if (!response.ok) throw new Error('Could not load the application template');
    return new DOMParser().parseFromString(await response.text(), 'text/html');
  }).catch(error => {
    templateRequest = undefined;
    throw error;
  });
  return templateRequest;
}

// The dev server can serve individual styles or a bundle. Follow the same cascade in both cases.
export async function loadAppStyles() {
  const template = await getAppTemplate();
  const galleryStyle = document.getElementById('gallery-styles');
  await Promise.all([...template.head.querySelectorAll('style, link[rel="stylesheet"]')].map(source => {
    if (source.tagName === 'STYLE') {
      const style = document.createElement('style');
      style.textContent = source.textContent;
      galleryStyle.before(style);
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL(source.getAttribute('href'), document.baseURI).href;
    const loaded = new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = () => reject(new Error('Could not load ' + link.href));
    });
    galleryStyle.before(link);
    return loaded;
  }));
}
