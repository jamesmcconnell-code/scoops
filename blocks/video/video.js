/*
 * Video block + phone-frame video links.
 *
 * Authoring (Google Docs):
 *   1. Anywhere in a block or section, add a link to an .mp4 file.
 *      The link text becomes the caption, e.g. "Amount, category, done."
 *   2. Or use a standalone "Video" block table:
 *        | Video                       |
 *        | <link to .mp4>  (caption)   |
 *
 * Every .mp4 link becomes a muted, looping, autoplaying video shown inside
 * an iPhone frame, with the link text as a short caption underneath.
 * Videos only load and play while on screen, and they respect
 * prefers-reduced-motion (paused, with a play button).
 */

const MP4 = /\.mp4($|\?)/i;

function videoSrc(href) {
  try {
    const url = new URL(href, window.location.href);
    // Links authored against the preview/live hosts resolve on any domain.
    if (/\.aem\.(page|live)$/.test(url.hostname) || url.hostname === window.location.hostname) {
      return url.pathname + url.search;
    }
    return url.href;
  } catch (e) {
    return href;
  }
}

function captionFrom(a) {
  const text = (a.textContent || '').trim();
  if (!text || MP4.test(text) || /^https?:\/\//i.test(text)) return '';
  return text;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let observer;
function watch(video) {
  if (!('IntersectionObserver' in window)) {
    video.src = video.dataset.src;
    if (!reducedMotion()) video.play().catch(() => {});
    return;
  }
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          if (!target.src) target.src = target.dataset.src;
          if (!reducedMotion() && !target.dataset.userPaused) target.play().catch(() => {});
        } else if (!target.paused) {
          target.pause();
        }
      });
    }, { rootMargin: '200px 0px' });
  }
  observer.observe(video);
}

export function buildPhoneVideo(href, caption) {
  const figure = document.createElement('figure');
  figure.className = 'phone-video';

  const phone = document.createElement('div');
  phone.className = 'phone-video-device';

  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('preload', 'none');
  video.setAttribute('disablepictureinpicture', '');
  video.dataset.src = videoSrc(href);
  if (caption) video.setAttribute('aria-label', caption);
  else video.setAttribute('aria-hidden', 'true');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'phone-video-toggle';
  toggle.setAttribute('aria-label', 'Pause demo');
  const sync = () => {
    const paused = video.paused;
    toggle.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play demo' : 'Pause demo');
  };
  toggle.addEventListener('click', () => {
    if (!video.src) video.src = video.dataset.src;
    if (video.paused) {
      delete video.dataset.userPaused;
      video.play().catch(() => {});
    } else {
      video.dataset.userPaused = 'true';
      video.pause();
    }
  });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);

  phone.append(video, toggle);
  figure.append(phone);

  if (caption) {
    const figcaption = document.createElement('figcaption');
    figcaption.textContent = caption;
    figure.append(figcaption);
  }

  watch(video);
  sync();
  return figure;
}

/**
 * Turns every link to an .mp4 inside `root` into a phone-framed video.
 * Call from decorateMain() in scripts/scripts.js.
 */
export function decoratePhoneVideos(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    if (!MP4.test(a.getAttribute('href'))) return;
    if (a.closest('.phone-video')) return;
    const figure = buildPhoneVideo(a.href, captionFrom(a));
    const parent = a.parentElement;
    // Replace the whole paragraph when the link is its only content.
    if (parent && parent.tagName === 'P' && parent.textContent.trim() === a.textContent.trim()) {
      parent.replaceWith(figure);
    } else {
      a.replaceWith(figure);
    }
    // Lets the containing cell lay out text and phone side by side.
    const cell = figure.parentElement;
    if (cell && cell !== root && !cell.classList.contains('has-phone-video')) {
      cell.classList.add('has-phone-video');
      const text = document.createElement('div');
      text.className = 'phone-video-text';
      [...cell.children].forEach((el) => {
        if (!el.classList.contains('phone-video')) text.append(el);
      });
      if (text.children.length) cell.prepend(text);
    }
  });
}

export default function decorate(block) {
  const link = block.querySelector('a[href]');
  if (!link) return;
  const figure = buildPhoneVideo(link.href, captionFrom(link));
  block.textContent = '';
  block.append(figure);
}
