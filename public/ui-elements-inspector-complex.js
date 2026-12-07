import { rewardPanelParts } from './ui-elements-inspector-basics.js';

// Each entry identifies a distinct part of a production component. Repeated cards
// and rows share their styles, so expose one representative for each part.
const families = {
  'catalog-title': [
    ['.top-bar', 'סרגל עליון'], ['.site-logo', 'לוגו'], ['.menu-toggle', 'פתיחת תפריט'],
    ['.header-rewards', 'כפתור פרסים'], ['.header-rewards__count', 'מונה פרסים'],
    ['.top-bar [data-auth-open="login"]', 'Login'], ['.top-bar [data-auth-open="register"]', 'Register'],
    ['.page-section-title', 'כותרת העמוד'], ['.page-section-title svg', 'אייקון הקטגוריה'],
    ['.catalog-page-controls', 'סרגל סינון'], ['form[role="search"]', 'מסגרת החיפוש'],
    ['input[type="search"]', 'שדה חיפוש'], ['.catalog-select-trigger', 'בחירת ספק'],
    ['.catalog-select-menu', 'תפריט ספקים'], ['.catalog-select-option', 'אפשרות בתפריט'],
    ['.catalog-category[aria-pressed="true"]', 'קטגוריה נבחרת'], ['.catalog-category[aria-pressed="false"]', 'קטגוריה זמינה'],
    ['.game-shelf', 'מדף משחקים'], ['.game-shelf__title', 'כותרת המדף'], ['.shelf-see-all', 'הצגת כל המשחקים'],
    ['.game-shelf__arrow', 'חץ ניווט'], ['.game-card', 'כרטיס משחק'], ['.game-launch', 'פתיחת משחק'],
    ['.game-card img', 'תמונת המשחק'], ['.game-provider-badge', 'תג הספק'], ['.catalog-empty', 'הודעה על היעדר תוצאות'],
    ['.provider-card', 'כרטיס ספק'], ['.provider-launch', 'פתיחת עמוד ספק'], ['.provider-logo', 'לוגו הספק'],
    ['.game-details-card', 'כרטיס פרטי משחק'], ['.game-details-name', 'שם המשחק'],
    ['.game-details-rtp', 'תג RTP'], ['.game-details-rtp strong', 'אחוז ההחזר'],
    ['.game-details-information', 'לוח מאפייני המשחק'], ['.game-details-attribute', 'שורת מאפיין'],
    ['.game-details-cover', 'עטיפת המשחק'], ['.game-details-description-copy p', 'תיאור המשחק'],
    ['.game-details-provider-link', 'קישור לספק'], ['.game-details-favorite', 'כפתור מועדפים'],
    ['.hero-banner', 'באנר המבצע'], ['.hero-banner__art', 'תמונת הבאנר'], ['.hero-banner__title', 'כותרת המבצע'],
    ['.hero-banner__button', 'כפתור הבאנר'], ['.hero-carousel__dot[aria-pressed="true"]', 'סמן שקופית פעילה'],
    ['.hero-carousel__dot[aria-pressed="false"]', 'סמן שקופית נוספת'],
    ['.site-menu', 'תפריט צד'], ['.site-menu__item[aria-current]', 'פריט ניווט פעיל'],
    ['.site-menu__item:not([aria-current])', 'פריט ניווט רגיל'], ['.mobile-nav', 'תפריט תחתון'],
    ['.mobile-nav__item[aria-current]', 'פריט פעיל במובייל'], ['.mobile-nav__item:not([aria-current])', 'פריט ניווט במובייל'],
  ],
  'account-title': [
    ['.wallet-balance-trigger', 'בחירת מטבע'], ['#wallet-balance-value', 'יתרה'],
    ['.wallet-currency-menu', 'תפריט מטבעות'], ['.wallet-currency-row[data-active="true"]', 'שורת המטבע הנבחר'],
    ['.wallet-currency-row[data-active="false"]', 'שורת מטבע נוסף'], ['.wallet-help', 'עזרה למשתמש'],
    ['#menu-buy', 'BUY'], ['#menu-redeem', 'REDEEM'], ['.header-profile', 'כפתור פרופיל'],
    ['.header-avatar', 'תמונת פרופיל'], ['.store-package:not([data-offer])', 'חבילה רגילה'],
    ['.store-package[data-offer="new"]', 'חבילה חדשה'], ['.store-package[data-offer="popular"]', 'חבילה פופולרית'],
    ['.store-package[data-offer="sale"]', 'חבילה במבצע'], ['[data-offer="new"] .store-package__badge', 'תג חבילה חדשה'],
    ['[data-offer="popular"] .store-package__badge', 'תג חבילה פופולרית'], ['[data-offer="sale"] .store-package__badge', 'תג מבצע'],
    ['.store-package__amount', 'כמות המטבעות'], ['.store-package__bonus', 'בונוס'], ['.store-package__original-price', 'מחיר מקורי'],
    ['.store-package__price', 'כפתור רכישה'], ['.achievements-hero', 'כותרת ההישגים'], ['.achievement-claim', 'איסוף כל הפרסים'],
    ['.achievement-medal', 'מדליה'], ['.achievement-card', 'כרטיס הישג'], ['.achievement-card__title', 'שם ההישג'],
    ['.ui-tabs', 'קבוצת טאבים'], ['.ui-tabs [aria-pressed="true"]', 'טאב נבחר'], ['.ui-tabs [aria-pressed="false"]', 'טאב זמין'],
    ['.achievements-count', 'מספר הישגים'], ['.feature-history-row', 'שורת פעילות'], ['.feature-disclosure', 'פריט נפתח'],
    ['.feature-disclosure summary', 'כותרת הפריט הנפתח'], ['.settings-panel', 'טופס העדפות'],
    ['.feature-setting', 'שורת הגדרה'], ['.feature-setting input', 'תיבת סימון'], ['.settings-panel button', 'שמירת העדפות'],
    ['.settings-account', 'כרטיס מחיקה'], ['#delete-demo-account', 'בקשת מחיקה'], ['.settings-account__confirmation', 'אזור האישור'],
    ['#confirm-delete-demo-account', 'אישור מחיקה'], ['.settings-account__confirmation .feature-button:not(.settings-account__delete)', 'ביטול מחיקה'],
    ['.support-page form', 'טופס תמיכה'], ['.support-topic-control select', 'בחירת נושא'], ['.support-page textarea', 'שדה הודעה'],
    ['.support-page form button', 'תצוגה מקדימה'], ['.feature-message', 'טיוטת ההודעה'],
  ],
  'overlays-title': [
    ['.app-loader__brand', 'מסגרת לוגו הטעינה'], ['.app-loader__image', 'לוגו מונפש'],
    ['.loading-spinner', 'מחוון טעינה'], ['.page-loading', 'פס התקדמות'],
    ['.game-loading__content [role="status"]', 'הודעת טעינה'], ['.catalog-empty', 'מצב ריק'], ['.feature-status', 'משוב לפעולה'],
  ],
  'extras-title': [
    ['.spin-launcher', 'כפתור גלגל המזל'], ['.spin-dial', 'גלגל מוקטן'], ['.spin-dial__pointer', 'מחוג'],
    ['.lobby-promotions', 'אזור המבצעים'], ['.lobby-promotions__trigger:first-child', 'בונוס הצטרפות'],
    ['.lobby-promotions__trigger:nth-child(2)', 'בונוס רצף יומי'], ['.game-stage', 'מסך המשחק'], ['.game-stage__poster', 'תמונת הרקע'],
    ['.game-preplay__card', 'כרטיס הנגן'],
    ['#game-preplay-guest .game-preplay__heading', 'כותרת לאורח'], ['#game-preplay-guest [data-auth-open="login"]', 'כניסה לחשבון'],
    ['#game-preplay-guest [data-auth-open="register"]', 'הרשמה'], ['#game-preplay-member .game-preplay__heading', 'כותרת בחירת המטבע'], ['#game-play-gc', 'בחירת Gold Coins'],
    ['#game-play-sc', 'בחירת Super Coins'], ['#game-play-confirm', 'כפתור הפעלת המשחק'], ['.game-coin-info__trigger', 'מידע על מטבע'],
    ['.game-coin-info__tooltip', 'הסבר על המטבע'], ['.game-display-controls', 'סרגל הנגן'],
    ['#game-theater', 'מצב קולנוע'], ['#game-fullscreen', 'מסך מלא'], ['.site-footer', 'פוטר'],
    ['.site-footer__logo', 'לוגו הפוטר'], ['.site-footer__links a', 'קישור ניווט'], ['.site-footer__cards li', 'סמל אמצעי תשלום'],
    ['.site-footer__support', 'קישור לתמיכה'], ['.site-footer__age', 'תג גיל'], ['.site-footer__back', 'חזרה למעלה'],
  ],
  'lighting-title': [['.light-editor__sample', 'תאורת חלון ההתחברות']],
};

// These windows live outside their preview so gallery navigation can leave them
// mounted. Some contents are created on first open by the production controller.
const windows = [
  ['[aria-controls="store-dialog"]', '#store-dialog', 'חלון החנות', [['.store-package', 'חבילה'], ['.store-package__price', 'כפתור רכישה']]],
  ['[aria-controls="redeem-dialog"]', '#redeem-dialog', 'חלון הפדיון', [
    ['.redeem-method', 'אמצעי פדיון'], ['.redeem-amount-box', 'שדה סכום'], ['.redeem-max', 'סכום מרבי'], ['.redeem-submit', 'כפתור פדיון']]],
  ['.header-profile', '#profile-menu', 'תפריט הפרופיל', [['.profile-menu__item', 'פריט בתפריט']]],
  ['.header-profile', '#profile-summary', 'חלון הפרופיל', [
    ['.profile-summary__avatar', 'תמונה'], ['.profile-summary__edit', 'עריכה'], ['#profile-editor-name', 'שם תצוגה']]],
  ['.achievements', '#achievement-dialog', 'פרטי הישג', [
    ['.achievement-medal', 'מדליה'], ['.achievement-dialog__progress', 'התקדמות'], ['.achievement-dialog__reward', 'פרס']]],
  ['.feature-button[aria-controls="auth-dialog"]', '#auth-dialog', 'חלון ההתחברות', [
    ['.auth-promo', 'אזור המבצע'], ['.ui-tabs', 'טאבים'], ['.ui-field-shell', 'שדה קלט'], ['#auth-submit', 'פעולה ראשית'],
    ['.auth-social', 'התחברות דרך ספק חיצוני']]],
  ['.feature-button[aria-controls="how-to-play-dialog"]', '#how-to-play-dialog', 'הוראות המשחק', [
    ['.how-to-play-body', 'אזור התוכן'], ['section:not([hidden]) .how-to-play-mode', 'כותרת השלב'],
    ['section:not([hidden]) .how-to-play-description', 'הסבר'], ['section:not([hidden]) .how-to-play-coin-heading img', 'מטבע בכותרת השלב'],
    ['.how-to-play-currencies', 'רשימת המטבעות'], ['.how-to-play-currency:first-child', 'שורת Gold Coins'],
    ['.how-to-play-currency:last-child', 'שורת Super Coins'],
    ['.how-to-play-currency:first-child img', 'מטבע זהב'], ['.how-to-play-currency:last-child img', 'מטבע סופר'],
    ['.how-to-play-currency:first-child .how-to-play-code', 'סמל GC'], ['.how-to-play-currency:last-child .how-to-play-code', 'סמל SC'],
    ['.how-to-play-footer', 'אזור הניווט'], ['#how-to-play-step', 'מונה שלבים'],
    ['#how-to-play-previous', 'חזרה'], ['#how-to-play-next', 'המשך וסיום']]],
  ['.feature-button[aria-controls="phone-verification-dialog"]', '#phone-verification-dialog', 'חלון אימות טלפון', [
    ['.phone-verification__field', 'שדה טלפון'], ['#phone-verification-code-form .ui-field-shell', 'שדה קוד'],
    ['.phone-verification__submit', 'שליחת קוד']]],
  ['#header-notifications', '#notifications-drawer', 'מגירת ההתראות', [
    ['.notifications-drawer__tabs', 'טאבים'], ['.notifications-drawer__read-all', 'סימון כנקראו']]],
  ['.spin-launcher', '#spin-wheel-dialog', 'חלון הגלגל', [
    ['.spin-dial', 'גלגל'], ['.spin-wheel__spin', 'כפתור סיבוב'], ['.spin-wheel__text-button', 'הצגת פרסים']]],
  ['.spin-launcher', '#spin-win-dialog', 'חלון הזכייה', [['.spin-wheel__result-amount', 'סכום זכייה']]],
  ['.lobby-promotions', '#promotion-dialog', 'חלון המבצע', [
    ['.promotion-dialog__art', 'איור'], ['.promotion-dialog__reward', 'פרס'], ['.promotion-dialog__action', 'כפתור פעולה']]],
];

export function complexTargets(preview) {
  const family = preview.closest('.library-section')?.getAttribute('aria-labelledby');
  const parts = families[family];
  if (!parts) return [];
  const targets = new Map();
  function add(element, label) {
    if (element && !targets.has(element)) targets.set(element, { element, label });
  }
  for (const [selector, label] of parts) add(preview.querySelector(selector), label);
  for (const { element, label } of rewardPanelParts(preview.querySelector('.library-rewards-panel'))) add(element, label);
  for (const swatch of preview.querySelectorAll('.surface-samples figure')) {
    add(swatch.querySelector('.surface-samples__swatch'), swatch.querySelector('figcaption').textContent);
  }
  for (const [trigger, selector, label, details] of windows) {
    if (!preview.querySelector(trigger)) continue;
    const surface = preview.ownerDocument.querySelector(selector);
    if (!surface) continue;
    add(surface, label);
    for (const [part, name] of details) add(surface.querySelector(part), label + ' · ' + name);
    add(surface.querySelector('header h2'), label + ' · כותרת');
    add(surface.querySelector('button[aria-label^="Close"]'), label + ' · כפתור סגירה');
  }
  return [...targets.values()];
}
