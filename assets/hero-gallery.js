'use strict';

// New photographs reserved for the hero. Sources and selection are documented
// in assets/photos/README.md, independently of the place-card photographs.
const heroPhotos = [
  {
    src: 'assets/photos/hero-sao-lourenco-colin-watts.jpg', mobileSrc: 'assets/photos/hero-sao-lourenco-colin-watts-mobile.jpg', width: 2400,
    location: 'Ponta de São Lourenço', author: 'Colin Watts', profile: 'https://unsplash.com/@colinwatts', sourceLabel: 'Unsplash',
    page: 'https://unsplash.com/photos/a-view-of-the-ocean-from-the-top-of-a-mountain-2fWZ9jsoIe0', position: '62% 58%'
  },
  {
    src: 'assets/photos/hero-fanal-hans.jpg', mobileSrc: 'assets/photos/hero-fanal-hans-mobile.jpg', width: 2250,
    location: 'Floresta do Fanal', author: 'Hans', profile: 'https://unsplash.com/@hansphoto', sourceLabel: 'Unsplash',
    page: 'https://unsplash.com/photos/an-aerial-view-of-a-foggy-field-with-trees-Ke1haOmqjdM', position: '50% 80%'
  },
  {
    src: 'assets/photos/hero-seixal-maciej-marko.jpg', mobileSrc: 'assets/photos/hero-seixal-maciej-marko-mobile.jpg', width: 2400,
    location: 'Seixal', author: 'Maciej Marko', profile: 'https://unsplash.com/@maciaasty_', sourceLabel: 'Unsplash',
    page: 'https://unsplash.com/photos/a-coastal-village-nestled-between-mountains-and-ocean-7GvfDTYf5RA', position: '50% 66%'
  },
  {
    src: 'assets/photos/hero-arieiro-colin-watts.jpg', mobileSrc: 'assets/photos/hero-arieiro-colin-watts-mobile.jpg', width: 2400,
    location: 'Pico do Arieiro', author: 'Colin Watts', profile: 'https://unsplash.com/@colinwatts', sourceLabel: 'Unsplash',
    page: 'https://unsplash.com/photos/a-star-trail-is-seen-in-the-sky-above-mountains-BsnjRtNUWfQ', position: '50% 70%'
  },
  {
    src: 'assets/photos/hero-janela-colin-watts.jpg', mobileSrc: 'assets/photos/hero-janela-colin-watts-mobile.jpg', width: 2400,
    location: 'Ribeira da Janela', author: 'Colin Watts', profile: 'https://unsplash.com/@colinwatts', sourceLabel: 'Unsplash',
    page: 'https://unsplash.com/photos/a-long-exposure-of-a-star-trail-over-the-ocean-9gcQav0Nqzg', position: '50% 62%'
  }
];

function createHeroGallery(root, photos, translate) {
  const images = Array.from(root.querySelectorAll('.hero-background img'));
  const credits = root.querySelector('.image-credit');
  const pause = root.querySelector('.hero-pause');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const failed = new Set();
  let current = 0, activeLayer = 0, generation = 0;
  let paused = false, visible = !('IntersectionObserver' in window), interacting = false;
  let disposed = false, rotationTimer, transitionTimer;

  function nextIndex() {
    for (let offset = 1; offset < photos.length; offset++) {
      const candidate = (current + offset) % photos.length;
      if (!failed.has(candidate)) return candidate;
    }
    return null;
  }

  function canRotate() {
    return !disposed && !paused && !motion.matches && visible && !document.hidden && !interacting && nextIndex() !== null;
  }

  function prepareNext() {
    const next = nextIndex();
    if (disposed || motion.matches || next === null) return;
    const image = images[1 - activeLayer];
    image.srcset = `${photos[next].mobileSrc} 960w, ${photos[next].src} ${photos[next].width}w`;
    image.sizes = '(max-width: 700px) calc(100vw - 24px), (max-width: 1480px) calc(100vw - 40px), 1440px';
    image.src = photos[next].src;
    image.style.objectPosition = photos[next].position;
  }

  function renderCredits() {
    // Every credit occupies the same grid cell. The longest reserves space so
    // changing photo never moves the title, buttons or the next section.
    credits.replaceChildren(...photos.map((photo, index) => {
      const credit = document.createElement('span');
      credit.className = 'hero-credit';
      credit.classList.toggle('is-current', index === current);
      credit.setAttribute('aria-hidden', String(index !== current));
      credit.inert = index !== current;
      const link = (label, url) => {
        const node = document.createElement('a');
        node.textContent = label;
        node.href = url;
        node.target = '_blank';
        node.rel = 'noopener';
        return node;
      };
      credit.append(translate(photo.location) + ' · ', link(photo.author, photo.profile), ' / ', link(photo.sourceLabel, photo.page));
      if (photo.licenseLabel) credit.append(' · ', link(translate(photo.licenseLabel), photo.license));
      if (photo.presentationNote) credit.append(' · ', translate(photo.presentationNote));
      return credit;
    }));
    pause.hidden = motion.matches || photos.length < 2;
    pause.classList.toggle('is-paused', paused);
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', translate(paused ? 'Retomar fotografias' : 'Pausar fotografias'));
    root.dataset.heroPhoto = String(current + 1);
  }

  function schedule() {
    clearTimeout(rotationTimer);
    if (canRotate()) rotationTimer = setTimeout(rotate, 15000);
  }

  function refresh() {
    generation++;
    schedule();
  }

  async function rotate() {
    if (!canRotate()) return;
    const request = ++generation;
    const next = nextIndex();
    const incoming = images[1 - activeLayer];
    prepareNext();
    try {
      // A missing or slow image cannot replace a successfully displayed one.
      await incoming.decode();
      if (request !== generation || !canRotate()) return;
      const outgoing = images[activeLayer];
      outgoing.className = 'is-previous';
      incoming.className = 'is-current';
      activeLayer = 1 - activeLayer;
      current = next;
      renderCredits();
      clearTimeout(transitionTimer);
      transitionTimer = setTimeout(() => {
        outgoing.className = '';
        prepareNext();
      }, 2000);
    } catch {
      if (request !== generation || disposed) return;
      failed.add(next);
      prepareNext();
    }
    if (request === generation) schedule();
  }

  function onPause() {
    paused = !paused;
    renderCredits();
    refresh();
  }
  function onMotionChange() {
    renderCredits();
    prepareNext();
    refresh();
  }
  function onEnter() { interacting = true; refresh(); }
  function onLeave(event) {
    interacting = credits.matches(':hover') || credits.contains(event.relatedTarget)
      || (event.type !== 'focusout' && credits.contains(document.activeElement));
    refresh();
  }

  pause.addEventListener('click', onPause);
  credits.addEventListener('mouseenter', onEnter);
  credits.addEventListener('mouseleave', onLeave);
  credits.addEventListener('focusin', onEnter);
  credits.addEventListener('focusout', onLeave);
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', onMotionChange);
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    refresh();
  }) : null;
  observer?.observe(root);
  renderCredits();
  prepareNext();
  schedule();

  return {
    updateLanguage(nextTranslate) {
      translate = nextTranslate;
      renderCredits();
    },
    dispose() {
      disposed = true;
      generation++;
      clearTimeout(rotationTimer);
      clearTimeout(transitionTimer);
      observer?.disconnect();
      pause.removeEventListener('click', onPause);
      credits.removeEventListener('mouseenter', onEnter);
      credits.removeEventListener('mouseleave', onLeave);
      credits.removeEventListener('focusin', onEnter);
      credits.removeEventListener('focusout', onLeave);
      document.removeEventListener('visibilitychange', refresh);
      motion.removeEventListener('change', onMotionChange);
    }
  };
}
