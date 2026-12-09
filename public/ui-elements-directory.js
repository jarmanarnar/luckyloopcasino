// Entries describe the mounted examples in the language of the component picker.
// An example's URL is independent of its position in the gallery and its search aliases.
const components = {
  'buttons-title': [
    ['primary-button', 'כפתור ראשי', 'כפתור ראשי', 'primary button register sign up הרשמה'],
    ['secondary-button', 'כפתור משני', 'כפתור משני', 'secondary button login sign in התחברות'],
    ['rewards-control', 'כפתור פרסים', 'פרסים · Rewards', 'rewards panel popover badge claim פאנל מתנה תג מונה גלואו'],
    ['buy-control', 'כפתור קנייה', 'קנייה · BUY', 'buy purchase coins store חנות מטבעות קניה קנייה רכישה'],
    ['redeem-control', 'כפתור פדיון', 'פדיון · REDEEM', 'redeem redemption payout פידיון מימוש'],
    ['text-action', 'פעולת טקסט', 'כפתור טקסט', 'text button link forgot password שכחתי סיסמה סיסמא קישור'],
    ['social-actions', 'התחברות דרך ספק חיצוני', 'כפתורי Google ו־Facebook', 'social login sign in גוגל פייסבוק התחברות חברתית'],
  ],
  'fields-title': [
    ['field-control', 'שדה טקסט', 'שדה טקסט בסיסי', 'text input email field שדה קלט שדות'],
    ['catalog-search-field', 'חיפוש בתוך הקטלוג', 'חיפוש בקטלוג', 'catalog search inline search games שדה חיפוש משחקים ניקוי'],
    ['global-search-field', 'חיפוש משחקים במסך מלא', 'חיפוש במסך מלא', 'global search full screen overlay search games חיפוש כללי חלון חיפוש'],
    ['auth-fields', 'אימייל וסיסמה', 'אימייל וסיסמה', 'auth email password login input מייל דוא״ל דואר אלקטרוני סיסמא'],
    ['display-name-field', 'שם תצוגה ומצבי שדה', 'שם תצוגה ושגיאות', 'display name profile error validation field focus מצבי שדה שגיאה פוקוס פרופיל'],
    ['verification-fields', 'טלפון וקוד אימות', 'טלפון וקוד אימות', 'phone telephone verification otp code sms disabled נייד קידומת קוד חד פעמי מושבת'],
    ['support-fields', 'בחירת נושא והודעה לתמיכה', 'נושא והודעה לתמיכה', 'live support topic message textarea select dropdown רשימה נפתחת הודעות תמיכה'],
    ['terms-checkbox', 'אישור גיל ותנאים', 'אישור גיל ותנאים', 'age terms conditions checkbox agreement 18 תיבת סימון תנאי שימוש'],
  ],
  'tabs-title': [
    ['achievement-tabs', 'סינון הישגים', 'טאבים לסינון הישגים', 'achievements status filter tabs segmented control completed in progress all'],
    ['auth-tabs', 'טאבים ברוחב מלא', 'טאבים להתחברות והרשמה', 'auth login register sign in stretch full width tabs keyboard מקלדת בחירה'],
  ],
  'foundations-title': [
    ['color-palette', 'פלטת הצבעים של האתר', 'פלטת צבעים', 'palette colors colours brand tokens פלטה צבע מותג'],
    ['brand-assets', 'סמלי המותג', 'לוגואים וסמלי מותג', 'logo wordmark branding cop coin cc beacons לוגו'],
    ['typography', 'טיפוגרפיה', 'טיפוגרפיה', 'type text font size weight label heading גופנים פונט טקסט כותרת'],
  ],
  'lighting-title': [
    ['auth-lighting', 'תאורת חלון ההתחברות', 'תאורת חלון ההתחברות', 'auth lighting red blue glow background אור אדום כחול גלואו זוהר'],
    ['surfaces', 'משטחי רקע', 'משטחי רקע', 'background surface panel glow card משטח כרטיס רקעים'],
  ],
  'icons-title': [
    ['action-icons', 'אייקונים לפעולות', 'אייקוני פעולות', 'icons actions controls glyph פעולה סמל'],
    ['navigation-icons', 'אייקוני ניווט, משחקים וקטגוריות', 'אייקוני ניווט וקטגוריות', 'navigation category game shelf icons אייקונים מדפים משחקים'],
  ],
  'catalog-title': [
    ['menu-control', 'פריט בתפריט הצד', 'פריט תפריט', 'sidebar menu item navigation לובי ספקים ניווט צד'],
    ['guest-header', 'סרגל עליון לאורחים', 'סרגל עליון לאורחים', 'top bar header guest login register rewards בר עליון אורח'],
    ['category-heading', 'כותרת עמוד קטגוריה', 'כותרת קטגוריה', 'category page heading title icon top picks כותרת עמוד אייקון'],
    ['catalog-shelf', 'חיפוש, סינון ומדף משחקים', 'מדף משחקים וסינון', 'game cards shelf provider filters category search catalog כרטיס משחקים פילטר קטלוג'],
    ['provider-cards', 'כרטיסי ספקים', 'כרטיסי ספקים', 'providers cards logos ספק משחקים לוגו'],
    ['game-details', 'פרטי משחק ומועדפים', 'פרטי משחק ומועדפים', 'game details RTP return to player attributes cover description volatility paylines favorite favourite heart תג אחוז החזר מאפיינים עטיפה תיאור מועדף לב'],
    ['promo-carousel', 'באנר מבצע וניווט בקרוסלה', 'קרוסלת באנרים', 'hero promotion banner carousel dots מבצע דפדוף'],
    ['sidebar-navigation', 'ניווט צדדי', 'תפריט צד', 'sidebar side menu lobby providers navigation ניווט צדדי'],
    ['mobile-navigation', 'ניווט תחתון במובייל', 'ניווט תחתון במובייל', 'bottom bar mobile navigation navbar tabs תפריט נייד בר תחתון'],
  ],
  'account-title': [
    ['account-wallet', 'ארנק ובחירת מטבע', 'ארנק ובחירת מטבע', 'wallet balance currency gc sc gold sweep יתרה מטבעות'],
    ['account-shortcuts', 'קנייה ופדיון', 'קיצורי קנייה ופדיון', 'account shortcuts buy redeem purchase coins קניה פידיון'],
    ['account-profile', 'פרופיל ותפריט החשבון', 'תפריט פרופיל', 'profile avatar account menu משתמש אווטאר חשבון'],
    ['account-store', 'חבילות מטבעות ותגי מבצע', 'חבילות מטבעות', 'coin store packages offers price sale badge חנות מחירים מבצעים תגים'],
    ['account-achievements', 'הישגים, מדליות והתקדמות', 'הישגים והתקדמות', 'achievements medal progress rewards claim השלמה מדליה פרסים'],
    ['account-history', 'היסטוריה ופירוט עסקה', 'היסטוריית עסקאות', 'transaction activity history details פירוט עסקה פעילות'],
    ['account-settings', 'העדפות ותיבות סימון', 'העדפות חשבון', 'account settings preferences checkbox hide promotions hide balance הגדרות נגישות'],
    ['account-confirmation', 'אישור מחיקת חשבון', 'אישור מחיקת חשבון', 'delete account confirmation destructive אישור מחיקה'],
    ['account-support', 'שאלות נפתחות וטופס תמיכה', 'תמיכה ושאלות נפוצות', 'live support faq accordion message form שאלות תשובות אקורדיון'],
  ],
  'overlays-title': [
    ['dialogs', 'חלונות ודיאלוגים', 'חלונות ודיאלוגים', 'dialog drawer modal popup notifications how to play auth store redeem verification התראות מגירה פופאפ'],
    ['app-loader', 'טעינת האפליקציה', 'מסך טעינה ראשי', 'app loader splash loading application לואדר לודר'],
    ['game-loader', 'טעינת משחק ומעבר בין עמודים', 'טעינת משחק ומעבר עמוד', 'game loader page progress bar navigation transition לואדר לודר התקדמות'],
    ['empty-feedback', 'מצב ריק ומשוב לפעולה', 'מצב ריק ומשוב', 'empty state toast feedback no results הודעה ללא תוצאות'],
  ],
  'extras-title': [
    ['spin-wheel', 'גלגל המזל ופרסי הסיבוב', 'גלגל המזל', 'spin win wheel prize reward סיבוב פרסים'],
    ['daily-promotions', 'בונוס הצטרפות ורצף יומי', 'בונוסים יומיים', 'daily streak promotions welcome bonus reward רצף בונוס הצטרפות'],
    ['player-controls', 'בחירת מטבע ופקדי הנגן', 'מסך המשחק ופקדי הנגן', 'player controls currency gc sc theater cinema fullscreen guest login register מסך מלא מצב קולנוע מטבע רקע התחברות אורח'],
    ['footer', 'פוטר, אמצעי תשלום ותמיכה', 'תחתית האתר', 'footer payments help links back to top פוטר קישורים תשלום תמיכה'],
  ],
};

function collectNames(preview) {
  const names = new Set();
  for (const element of preview.querySelectorAll('[aria-label], [placeholder], img[alt], .library-symbol small')) {
    const value = element.getAttribute('aria-label') || element.getAttribute('placeholder') ||
      element.getAttribute('alt') || element.textContent;
    if (value) names.add(value.trim());
  }
  return [...names].join(' ');
}

export function buildDirectory(sections) {
  const entries = [];
  const byId = new Map(Object.entries(components).flatMap(([family, records]) =>
    records.map(record => ['sample-' + record[0], {family, record}])));
  for (const [mountedFamily, section] of sections) {
    const familyRecords = components[mountedFamily] || [];
    for (const card of section.grid.querySelectorAll(':scope > .component-example')) {
      const cells = [...card.querySelectorAll('.library-control-cell')];
      for (const host of cells.length ? cells : [card]) {
        const heading = host.querySelector(':scope > h3, :scope > h4').textContent.trim();
        const preview = host.querySelector(':scope > .component-preview, :scope > .library-control-demo');
        const indexed = byId.get(host.id);
        const family = indexed?.family || mountedFamily;
        const record = indexed?.record || familyRecords.find(([, name]) => heading === name);
        const [slug, , title, tags] = record || [heading.replace(/\s+/g, '-'), heading, heading, ''];
        const id = host.id || 'sample-' + slug;
        entries.push({ id, family, title, host, card, preview,
          keywords: [id, title, heading, tags, collectNames(preview)].join(' '),
        });
      }
    }
  }
  return entries;
}
