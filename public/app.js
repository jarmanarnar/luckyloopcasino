import { initSiteMode } from './site-mode.js';
import { initGameView } from './game-view.js';
import { initCatalogView } from './catalog-view.js';
import { initWallet } from './wallet.js';
import { initCatalogToolbar } from './catalog-toolbar.js';
import { initSiteMenu } from './site-menu.js';
import { initSiteSearch } from './site-search.js';
import { initHeroCarousel } from './hero-carousel.js';
import { initMobileNav } from './mobile-nav.js';
import { initRouter } from './routes.js';
import { initStoreView } from './store-view.js';
import { initPhoneVerification } from './phone-verification.js';
import { initNotificationsDrawer } from './notifications-drawer.js';
import { initRewardsPopover } from './rewards-popover.js';
import { initProfileMenu } from './profile-menu.js';
import { initFeatureView } from './feature-view.js';
import { withPendingDisplayPreferences } from './display-preferences.js';
import { initGameDetails } from './game-details-view.js';
import { initHowToPlay } from './how-to-play.js';
import { openDemoAccount } from './demo-account.js';
import { openServerAccount } from './server-account.js';
import { SERVER_ACCOUNT } from './account-config.js';
import { initIdentityVerification } from './identity-verification.js';
import { ALL_GAMES } from './catalog.js';
import { merchandising } from './collections.js';
import { initAuthView } from './auth-view.js';
import { initSiteFooter } from './site-footer.js';
import { initUiIcons } from './ui-icons.js';
import { initSpinWheel } from './spin-wheel.js';
import { initRedeemView } from './redeem-view.js';
import { initAchievementDialog } from './achievement-dialog.js';
import { initLobbyPromotions } from './lobby-promotions.js';
import { initPopupNavigation } from './popup-navigation.js';
import { initMobileDialogs } from './mobile-dialogs.js';
import { initPageMotion } from './page-motion.js';
import { restartSession, takeSessionIntent } from './session-reload.js';
import { resumeAuthIntent } from './auth-intents.js';

export async function initApplication() {
  initUiIcons();
  const popupNavigation = initPopupNavigation();
  initMobileDialogs();
  // Hiding an unillustrated game must not erase its saved favorites or history.
  const [account] = await Promise.all([
    SERVER_ACCOUNT ? openServerAccount() : openDemoAccount({ catalogIds: ALL_GAMES.map(game => game.id) }),
    merchandising.load(),
  ]);
  initSiteMode({ account });
  const routes = initRouter({ popupNavigation });
  const auth = initAuthView({ account, router: routes, popupNavigation,
    restartSession: intent => restartSession(intent, popupNavigation) });
  const { pageRouter: router, openSearch } = initSiteSearch({
    router: auth.router, account, beforeOpen: () => catalog.commitPendingSearch(),
  });
  const verification = initIdentityVerification({ router, account, auth, onVerified: channel => achievement.open(`verify-${channel}`) });
  const phone = initPhoneVerification({ router, account, verifyIdentity: account.getSnapshot().serverManaged ? () => verification.open('phone') : null });
  const notifications = initNotificationsDrawer({ router, account, auth });
  const achievement = initAchievementDialog({ router, account, auth, openVerification: verification.open });
  initRewardsPopover({ router, account, openAchievement: achievement.open, openRegistration: () => auth.open('register') });
  const help = initHowToPlay({ router });
  const wheel = initSpinWheel({ router, account, auth, popupNavigation, openHowToPlay: help.openHowToPlay });
  const verifyPhone = () => auth.require(phone.open, { type: 'phone' });
  const redeem = initRedeemView({ router, account, auth, popupNavigation });
  const profile = initProfileMenu({ router, account, auth, popupNavigation, openNotifications: notifications.open, openRedeem: redeem.open });
  const store = initStoreView({ router, account, auth, verifyPhone });
  const displayAccount = withPendingDisplayPreferences(account);
  const wallet = initWallet({ account: displayAccount, router, openStore: store.openStore, openHowToPlay: help.openHowToPlay });
  const features = initFeatureView({ router, wallet, account: displayAccount, auth, openRedeem: redeem.open, openNotifications: notifications.open, openProfile: profile.open, openAchievement: achievement.open });
  const catalog = initCatalogView({ router, member: features.member, openSearch });
  initCatalogToolbar();
  initGameDetails({ router, member: features.member });
  initGameView({ router, account, verifyPhone: phone.open });
  initSiteFooter({ router, openHowToPlay: help.openHowToPlay, openStore: store.openStore });
  const menu = initSiteMenu({ router, ...catalog, ...features, ...wheel, openSearch, openStore: store.openStore });
  initMobileNav({ ...catalog, ...features, ...menu, openStore: store.openStore });
  const hero = initHeroCarousel({ account, ...catalog, ...wheel, openFeature: features.openFeature, openStore: store.openStore });
  initLobbyPromotions({ router, account: displayAccount });
  initPageMotion({ router });
  const resume = takeSessionIntent();
  if (resume && account.isSignedIn()) {
    document.addEventListener('loop:app-ready', () => {
      if (account.isSignedIn()) resumeAuthIntent(resume, { store, wheel, redeem, profile, notifications, verification, phone });
    }, { once: true });
  }

  document.querySelector('.site-logo')?.addEventListener('click', event => {
    event.preventDefault();
    catalog.openHome();
  });
  function prepareVisibleArtwork(signal) {
    return Promise.allSettled([catalog.prepareInitialArtwork(signal), hero?.prepareInitialArtwork(signal)]);
  }
  return {
    ...auth.router,
    initialRender: features.initialRender,
    prepareLayout: () => wallet.refreshLayout(),
    prepareInitialArtwork: prepareVisibleArtwork,
  };
}
