import { initSiteMode } from './site-mode.js';
import { initGameView } from './game-view.js';
import { initCatalogView } from './catalog-view.js';
import { initWallet } from './wallet.js';
import { initCatalogToolbar } from './catalog-toolbar.js';
import { initSiteMenu } from './site-menu.js';
import { initHeroCarousel } from './hero-carousel.js';
import { initMobileNav } from './mobile-nav.js';
import { initRouter } from './routes.js';
import { initStoreView } from './store-view.js';
import { initPhoneVerification } from './phone-verification.js';
import { initNotificationsDrawer } from './notifications-drawer.js';
import { initRewardsPopover } from './rewards-popover.js';
import { initProfileMenu } from './profile-menu.js';
import { initCommunityChat } from './community-chat.js';
import { initFeatureView } from './feature-view.js';
import { initGameDetails } from './game-details-view.js';
import { initHowToPlay } from './how-to-play.js';
import { openDemoAccount } from './demo-account.js';
import { openServerAccount } from './server-account.js';
import { SERVER_ACCOUNT } from './account-config.js';
import { initIdentityVerification } from './identity-verification.js';
import { ALL_GAMES } from './catalog.js';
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
import { initSessionLoading } from './session-loading.js';

export async function initApplication() {
  initUiIcons();
  const popupNavigation = initPopupNavigation();
  initMobileDialogs();
  // Hiding an unillustrated game must not erase its saved favorites or history.
  const account = SERVER_ACCOUNT ? await openServerAccount() : await openDemoAccount({ catalogIds: ALL_GAMES.map(game => game.id) });
  initSiteMode({ account });
  const routes = initRouter({ popupNavigation });
  const runSessionChange = initSessionLoading({ prepareArtwork: prepareSessionArtwork, getRoute: routes.getRoute });
  const auth = initAuthView({ account, router: routes, popupNavigation, runSessionChange });
  const router = auth.router;
  const verification = initIdentityVerification({ router, account, auth, onVerified: channel => achievement.open(`verify-${channel}`) });
  const phone = initPhoneVerification({ router, account, verifyIdentity: account.getSnapshot().serverManaged ? () => verification.open('phone') : null });
  const notifications = initNotificationsDrawer({ router, account, auth });
  const achievement = initAchievementDialog({ router, account, auth, openVerification: verification.open });
  initRewardsPopover({ router, account, openAchievement: achievement.open, openRegistration: () => auth.open('register') });
  const wheel = initSpinWheel({ router, account, auth, popupNavigation });
  const verifyPhone = () => auth.require(phone.open);
  const redeem = initRedeemView({ router, account, auth, popupNavigation });
  const profile = initProfileMenu({ router, account, auth, popupNavigation, openNotifications: notifications.open, openRedeem: redeem.open });
  initGameView({ router, account, verifyPhone: phone.open });
  const store = initStoreView({ router, account, auth, verifyPhone });
  const wallet = initWallet({ account, router, openStore: store.openStore });
  const features = initFeatureView({ router, wallet, account, auth, openRedeem: redeem.open, openNotifications: notifications.open, openProfile: profile.open, openAchievement: achievement.open });
  const catalog = initCatalogView({ router, member: features.member });
  initCatalogToolbar();
  initGameDetails({ router, member: features.member });
  const help = initHowToPlay({ router });
  initSiteFooter({ router, openHowToPlay: help.openHowToPlay, openStore: store.openStore });
  const menu = initSiteMenu({ ...catalog, ...features, ...help, ...wheel, openStore: store.openStore });
  initCommunityChat({ account, auth, router, popupNavigation });
  initMobileNav({ ...catalog, ...features, ...menu, openStore: store.openStore });
  const hero = initHeroCarousel({ account, ...catalog, ...wheel, openFeature: features.openFeature, openStore: store.openStore });
  initLobbyPromotions({ router, account, auth });
  initPageMotion({ router, initialWork: features.initialRender });

  document.querySelector('.site-logo')?.addEventListener('click', event => {
    event.preventDefault();
    catalog.openHome();
  });
  const initialRoute = router.getRoute();
  function prepareVisibleArtwork(signal) {
    return Promise.allSettled([catalog.prepareInitialArtwork(signal), hero?.prepareInitialArtwork(signal)]);
  }
  async function prepareSessionArtwork(signal) {
    // On mobile the auth popup's history entry is removed before the requested page opens.
    await popupNavigation.whenNavigationSettles(signal);
    await router.whenRendered();
    if (signal.aborted) return;
    await new Promise(resolve => window.requestAnimationFrame(resolve));
    if (!signal.aborted) await prepareVisibleArtwork(signal);
  }
  return {
    ...router,
    prepareLayout: () => wallet.refreshLayout(),
    prepareInitialArtwork: prepareVisibleArtwork,
    restoreInitialScroll() {
      if (features.initialRender) {
        features.initialRender.then(() => { if (router.getRoute() === initialRoute) router.restoreInitialScroll(); });
      } else router.restoreInitialScroll();
    },
  };
}
