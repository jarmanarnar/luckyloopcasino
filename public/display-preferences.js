// Wallet, promotions and Settings all see the same choices while storage is catching up.
export function withPendingDisplayPreferences(account) {
  const changes = new EventTarget();
  const pending = new Map();
  return {
    ...account,
    getMemberState() {
      const member = account.getMemberState();
      if (!pending.size || !account.isSignedIn()) return member;
      const settings = { ...member.settings };
      for (const [patch, playerId] of pending) {
        if (playerId === member.playerId) Object.assign(settings, patch);
      }
      return { ...member, settings };
    },
    subscribe(listener) {
      const unsubscribe = account.subscribe(listener);
      changes.addEventListener('change', listener);
      return () => { unsubscribe(); changes.removeEventListener('change', listener); };
    },
    async saveSettings(patch) {
      pending.set(patch, account.getMemberState().playerId);
      try {
        const saved = account.saveSettings(patch);
        changes.dispatchEvent(new Event('change'));
        return await saved;
      } finally {
        pending.delete(patch);
        changes.dispatchEvent(new Event('change'));
      }
    },
  };
}
