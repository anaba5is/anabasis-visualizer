import { campaignAdministration } from './campaign-administration.mjs?v=scholarly';
import { html, link } from './dom.mjs';

export function createAdministrationPanel(panel, { onFocus, onClose, fallbackFocus }) {
  const heading = panel.querySelector('h2');
  const directory = panel.querySelector('select');
  const detail = panel.querySelector('.administration-detail');
  const close = panel.querySelector('button');
  const entries = new Map(campaignAdministration.map(entry => [entry.id, entry]));
  let opener;

  for (const [kind, label] of [['province', 'Regions'], ['seat', 'Cities and seats']]) {
    const group = html('optgroup');
    group.label = label;
    for (const entry of campaignAdministration) {
      if (entry.kind !== kind) continue;
      const option = html('option', '', entry.name);
      option.value = entry.id;
      group.append(option);
    }
    directory.append(group);
  }

  function select(id) {
    const entry = entries.get(id);
    directory.value = entry.id;
    const geographicBasis = entry.kind === 'province' ? 'Approximate regional anchor' : 'City location';
    const title = html('h3', '', entry.name);
    const meta = html('p', 'administration-basis', geographicBasis);
    const office = html('p', 'administration-office', entry.office);
    const description = html('p', '', entry.note);
    const citations = html('div', 'administration-citations');
    citations.append(link(entry.citation, entry.source));
    if (entry.locationSource) citations.append(link('Site record', entry.locationSource));
    detail.replaceChildren(meta, title, office);
    if (entry.authority) detail.append(html('p', 'administration-authority', entry.authority));
    detail.append(description, citations);
    onFocus(entry);
  }

  function dismiss(restoreFocus = true) {
    if (panel.hidden) return;
    panel.hidden = true;
    onClose(restoreFocus);
    if (restoreFocus) {
      const target = opener?.getClientRects().length ? opener : fallbackFocus();
      target.focus({ preventScroll: true });
    }
    opener = undefined;
  }

  directory.addEventListener('change', () => select(directory.value));
  close.addEventListener('click', () => dismiss());
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  });

  return {
    open(id, trigger) {
      if (!entries.has(id)) return;
      if (panel.hidden) {
        opener = trigger;
        panel.hidden = false;
      }
      select(id);
      heading.focus({ preventScroll: true });
    },
    dismiss,
  };
}
