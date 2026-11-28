/*
 * Features block
 *
 * Authoring (a table named "Features" in the doc): one row per feature.
 * Each row has one cell with an H3 title and a short paragraph.
 * An optional small image (icon) at the top of the cell is shown above the title.
 */
export default function decorate(block) {
  const list = document.createElement('ul');
  list.className = 'features-list';

  [...block.children].forEach((row, i) => {
    const li = document.createElement('li');
    li.className = 'features-item';
    const cells = [...row.children];
    cells.forEach((cell) => {
      while (cell.firstChild) li.append(cell.firstChild);
    });

    const pic = li.querySelector('picture');
    if (pic) {
      const wrap = pic.closest('p') || pic;
      wrap.classList.add('features-icon');
    } else {
      const badge = document.createElement('span');
      badge.className = 'features-number';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = String(i + 1).padStart(2, '0');
      li.prepend(badge);
    }

    list.append(li);
  });

  block.replaceChildren(list);
}
