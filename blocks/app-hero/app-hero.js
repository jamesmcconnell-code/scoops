/*
 * App Hero block
 *
 * Authoring (a table named "App Hero" in the doc), one cell per row:
 *   Row 1: app icon image
 *   Row 2: H1 (italic words render in royal blue), a short paragraph,
 *          and buttons (bold link = primary, italic link = secondary)
 *   Row 3: product image (e.g. the three-phone screenshot)
 */
export default function decorate(block) {
  const rows = [...block.children];
  const roles = ['icon', 'content', 'media'];

  rows.forEach((row, i) => {
    const cell = row.firstElementChild || row;
    const hasPicture = cell.querySelector('picture');
    const hasText = cell.textContent.trim().length > 0;

    let role = roles[i] || 'content';
    if (i === 0 && hasPicture && !hasText) role = 'icon';
    else if (hasText) role = 'content';
    else if (hasPicture) role = 'media';

    row.classList.add(`app-hero-${role}`);

    if (role === 'icon') {
      const img = cell.querySelector('img');
      if (img) {
        if (!img.alt) img.alt = 'Scoops app icon';
        img.loading = 'eager';
      }
    }

    if (role === 'media') {
      const img = cell.querySelector('img');
      if (img) {
        if (!img.alt) img.alt = 'Scoops app screens on iPhone';
        img.loading = 'eager';
        img.setAttribute('fetchpriority', 'high');
      }
    }

    if (role === 'content') {
      const buttons = [...cell.querySelectorAll('p.button-wrapper')];
      if (buttons.length) {
        const group = document.createElement('div');
        group.className = 'app-hero-actions';
        buttons[0].before(group);
        buttons.forEach((b) => group.append(b));
      }
    }
  });
}
