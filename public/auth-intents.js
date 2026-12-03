// Resume only named UI destinations after a successful account reload.
export function resumeAuthIntent(intent, { store, wheel, redeem, profile, notifications, verification, phone }) {
  switch (intent?.type) {
    case 'store': return store.openStore();
    case 'wheel': return wheel.openSpinWheel();
    case 'redeem': return redeem.open();
    case 'profile': return profile.open({ edit: intent.edit === true });
    case 'notifications': return notifications.open();
    case 'phone': return phone.open();
    case 'verification':
      if (['email', 'phone'].includes(intent.channel)) return verification.open(intent.channel);
  }
}
