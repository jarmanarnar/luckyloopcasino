export function createGameDetailsCard(identity, chevron, panel) {
  const doc = panel.ownerDocument;
  const card = doc.createElement('div');
  card.className = 'game-details-card';
  const header = doc.createElement('div');
  header.className = 'game-details-summary';
  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.className = 'game-details-disclosure';
  toggle.setAttribute('aria-label', 'Game details');
  toggle.setAttribute('aria-controls', panel.id);
  toggle.setAttribute('aria-expanded', String(!panel.hidden));
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  });
  toggle.append(chevron);
  header.append(identity, toggle);
  card.append(header, panel);
  return card;
}
