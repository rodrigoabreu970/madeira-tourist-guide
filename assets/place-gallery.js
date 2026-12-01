'use strict';

// Keep the selected photograph and pause choice when the language changes.
const placeGalleryState = new Map();
let disposePlaceGalleries = [];

function clearPlaceGalleries() {
  for (const dispose of disposePlaceGalleries) dispose();
  disposePlaceGalleries = [];
}

function createPlaceGallery(place, translate) {
  const photos = [place.photo, ...(place.gallery ?? [])];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!placeGalleryState.has(place.id)) {
    placeGalleryState.set(place.id, { index: 0, paused: motion.matches });
  }
  const state = placeGalleryState.get(place.id);
  const figure = element('figure', '', 'place-photo');
  figure.setAttribute('role', 'group');
  figure.setAttribute('aria-label', translate('Fotografias de {place}', { place: translate(place.title) }));
  figure.dataset.gallery = place.id;
  const viewport = element('div', '', 'photo-viewport');
  const images = photos.map((photo, index) => {
    const img = element('img');
    img.src = photo.src;
    img.alt = translate(photo.alt ?? place.title);
    img.width = photo.width;
    img.height = photo.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    viewport.append(img);
    return img;
  });
  const credit = element('figcaption', '', 'photo-credit');
  const controls = element('div', '', 'photo-controls');
  const previous = element('button', '', 'photo-previous');
  const next = element('button', '', 'photo-next');
  const pause = element('button', '', 'photo-pause');
  const counter = element('span', '', 'photo-counter');
  previous.setAttribute('aria-label', translate('Fotografia anterior'));
  next.setAttribute('aria-label', translate('Fotografia seguinte'));
  for (const button of [previous, pause, next]) button.type = 'button';
  controls.append(previous, counter, pause, next);
  figure.append(viewport, controls, credit);
  controls.hidden = photos.length < 2;
  let timer, disposed = false, hovering = false, focused = false, visible = !('IntersectionObserver' in window);
  let generation = 0;
  let displayedIndex = state.index, previousIndex = null;

  function schedule() {
    clearTimeout(timer);
    if (!disposed && visible && !document.hidden && !hovering && !focused && !state.paused && photos.length > 1) {
      timer = setTimeout(() => show(1, true), 6000);
    }
  }

  function render() {
    if (displayedIndex !== state.index) {
      previousIndex = displayedIndex;
      displayedIndex = state.index;
      figure.classList.toggle('has-transition', true);
    }
    images.forEach((image, index) => {
      image.classList.toggle('is-current', index === state.index);
      image.classList.toggle('is-previous', index === previousIndex);
      image.setAttribute('aria-hidden', String(index !== state.index));
    });
    const photo = photos[state.index];
    credit.replaceChildren(translate('Fotografia') + ' · ', sourceLink(photo.author, photo.profile),
      ' / ', sourceLink(photo.sourceLabel, photo.page));
    if (photo.licenseLabel) credit.append(' · ', sourceLink(translate(photo.licenseLabel), photo.license));
    if (photo.presentationNote) credit.append(' · ', translate(photo.presentationNote));
    counter.textContent = `${state.index + 1} / ${photos.length}`;
    pause.classList.toggle('is-paused', state.paused);
    pause.setAttribute('aria-label', translate(state.paused ? 'Retomar fotografias' : 'Pausar fotografias'));
    schedule();
  }

  async function show(direction, automatic = false) {
    clearTimeout(timer);
    const request = ++generation;
    const target = (state.index + direction + photos.length) % photos.length;
    // Decode before the crossfade: slow or missing files never replace a loaded photo.
    try {
      await images[target].decode();
      if (disposed || request !== generation) return;
      if (automatic && (state.paused || hovering || focused || !visible || document.hidden)) {
        schedule();
        return;
      }
      state.index = target;
      render();
    } catch {
      if (!disposed && request === generation) schedule();
    }
  }

  previous.addEventListener('click', () => show(-1));
  next.addEventListener('click', () => show(1));
  pause.addEventListener('click', () => {
    state.paused = !state.paused;
    render();
  });
  // Keep images and credit links steady while someone is interacting with them.
  figure.addEventListener('focusin', () => { focused = true; schedule(); });
  figure.addEventListener('focusout', event => {
    focused = figure.contains(event.relatedTarget);
    schedule();
  });
  figure.addEventListener('mouseenter', () => { hovering = true; schedule(); });
  figure.addEventListener('mouseleave', () => { hovering = false; schedule(); });
  function onMotionChange() {
    if (motion.matches) state.paused = true;
    render();
  }
  motion.addEventListener('change', onMotionChange);
  document.addEventListener('visibilitychange', schedule);
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  }, { threshold: 0.2 }) : null;
  observer?.observe(figure);
  disposePlaceGalleries.push(() => {
    disposed = true;
    clearTimeout(timer);
    observer?.disconnect();
    motion.removeEventListener('change', onMotionChange);
    document.removeEventListener('visibilitychange', schedule);
  });
  render();
  return figure;
}
