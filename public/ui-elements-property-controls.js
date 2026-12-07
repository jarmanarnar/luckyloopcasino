// Basic controls use the same CSS names as the advanced editor and the saved draft.
export const designGroups = [
  ['מילוי ואפקטים', [
    ['background-color', 'צבע רקע', 'color'], ['background-image', 'גרדיאנט או תמונת רקע', 'image'],
    ['color', 'צבע תוכן', 'color'], ['opacity', 'אטימות', 'opacity'],
    ['box-shadow', 'צל', 'shadow'], ['filter', 'פילטר', ['none', 'blur(4px)', 'brightness(1.1)']],
  ]],
  ['מידות וריווח', [
    ['width', 'רוחב', 'length'], ['height', 'גובה', 'length'],
    ['min-width', 'רוחב מזערי', 'length'], ['min-height', 'גובה מזערי', 'length'],
    ['max-width', 'רוחב מרבי', 'length'], ['max-height', 'גובה מרבי', 'length'],
    ['padding', 'ריווח פנימי', 'length'], ['margin', 'ריווח חיצוני', 'length'], ['gap', 'מרווח בין פריטים', 'length'],
  ]],
  ['מסגרת ופינות', [
    ['border-radius', 'רדיוס פינות', 'length'], ['border-width', 'עובי מסגרת', 'length'],
    ['border-style', 'סגנון מסגרת', ['none', 'solid', 'dashed', 'dotted', 'double']],
    ['border-color', 'צבע מסגרת', 'color'], ['outline', 'קו מתאר'],
  ]],
  ['טיפוגרפיה', [
    ['font-family', 'גופן'], ['font-size', 'גודל טקסט', 'length'],
    ['font-weight', 'משקל', ['300','400','500','600','700','800','900']],
    ['line-height', 'גובה שורה'], ['letter-spacing', 'ריווח אותיות', 'length'],
    ['text-align', 'יישור טקסט', ['start', 'center', 'end', 'left', 'right']],
    ['text-shadow', 'צל טקסט'],
  ]],
  ['פריסה ומיקום', [
    ['display', 'תצוגה', ['block','inline','inline-block','flex','inline-flex','grid','inline-grid','contents','none']],
    ['position', 'מיקום', ['static','relative','absolute','sticky','fixed']],
    ['inset', 'מרחק מהקצוות', 'length'], ['z-index', 'סדר שכבות'],
    ['align-items', 'יישור פריטים', ['normal','start','center','end','stretch','baseline']],
    ['justify-content', 'פיזור פריטים', ['normal','start','center','end','space-between','space-around','space-evenly']],
    ['flex-direction', 'כיוון', ['row','row-reverse','column','column-reverse']],
    ['transform', 'טרנספורמציה'], ['overflow', 'גלישה', ['visible','hidden','clip','auto','scroll']],
  ]],
];

export function propertyKind(target) {
  const el = target.element;
  if (target.token) return target.token;
  if (target.pseudo) return 'surface';
  if (el instanceof SVGElement) return 'svg';
  if (el.matches('img, picture, video, canvas')) return 'image';
  if (el.matches('input[type="checkbox"], input[type="radio"], input[type="range"]')) return 'choice';
  if (el.matches('input, textarea, select')) return 'field';
  if (el.matches('button, [role="button"], a[href]')) return 'control';
  if (el.matches('h1,h2,h3,h4,h5,h6,p,small,strong,em,figcaption,output') ||
      (!el.childElementCount && el.textContent.trim())) return 'text';
  if (el.childElementCount && /flex|grid/.test(getComputedStyle(el).display)) return 'layout';
  return 'surface';
}

export function groupsFor(target, kind) {
  if (target.token) return [['צבע יסוד', [[target.token, target.label, 'color']]]];
  const [paint, size, border, type, layout] = designGroups;
  switch (kind) {
    case 'svg': return [['אייקון', [
      ['fill', 'צבע מילוי', 'color'], ['stroke', 'צבע קו', 'color'], ['stroke-width', 'עובי קו', 'length'],
    ]], size, paint, layout, border, type];
    case 'image': return [['תמונה', [
      ['object-fit', 'התאמה למסגרת', ['contain','cover','fill','none','scale-down']],
      ['object-position', 'מיקום בתוך המסגרת', ['center','top','bottom','left','right']],
      ['aspect-ratio', 'יחס ממדים'], ['image-rendering', 'דגימה', ['auto','pixelated','crisp-edges']],
    ]], size, border, paint, layout];
    case 'choice': return [['מצב הבחירה', [
      ['accent-color', 'צבע הבחירה', 'color'], ['appearance', 'מראה הפקד', ['auto','none']],
    ]], size, border, paint, layout];
    case 'field': return [['קלט וטקסט', [
      ['caret-color', 'צבע סמן ההקלדה', 'color'], ['color', 'צבע טקסט', 'color'], ...type[1],
    ]], size, border, ['מילוי ואפקטים', paint[1].filter(([key]) => key !== 'color')], layout];
    case 'text': return [['טקסט', [['color', 'צבע טקסט', 'color'], ...type[1]]],
      size, ['מילוי ואפקטים', paint[1].filter(([key]) => key !== 'color')], border, layout];
    case 'layout': return [layout, size, paint, border, type];
    default: return designGroups;
  }
}
