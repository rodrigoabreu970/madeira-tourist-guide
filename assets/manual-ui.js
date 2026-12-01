'use strict';

const manualState = {
  trip: { days: 4, people: 2, start: null, end: null, car: 'none', hasLodging: true, zone: 'funchal', interests: [] },
  visits: [],
  nextId: 1,
  addDay: 1,
  message: null
};

function plannerMode() {
  return document.querySelector('[name="planner-mode"]:checked').value;
}

function applyPlannerMode() {
  const manual = plannerMode() === 'manual';
  document.querySelector('#manual-view').hidden = !manual;
  document.querySelector('#interests-field').hidden = manual;
  document.querySelector('.example').hidden = manual;
  document.querySelector('#submit-label').textContent = translate(manual ? 'Atualizar viagem' : 'Sugerir um roteiro');
}

function syncManualTrip() {
  try {
    updateManualTrip(manualState, readTrip());
    formError.hidden = true;
    if (manualState.addDay > manualState.trip.days) manualState.addDay = 1;
    return true;
  } catch (error) {
    currentError = error.message;
    formError.textContent = translate(currentError);
    formError.hidden = false;
    return false;
  }
}

function manualDayLabel(day) {
  if (day === null) return translate('Por distribuir');
  const label = translate('Dia {number}', { number: day });
  if (manualState.trip.start === null) return label;
  return label + ' · ' + weekday.format(new Date(manualState.trip.start + (day - 1) * itineraryDayMs));
}

function manualDayOptions(includeUnassigned = false) {
  const days = Array.from({ length: manualState.trip.days }, (_, index) => index + 1);
  if (includeUnassigned) days.unshift(null);
  return days.map(day => {
    const option = element('option', manualDayLabel(day));
    option.value = day === null ? '' : day;
    return option;
  });
}

function addManualPlace(placeId, { stayInExplore = false } = {}) {
  if (!syncManualTrip()) {
    document.querySelector('[name="planner-mode"][value="manual"]').checked = true;
    applyPlannerMode();
    formView.hidden = false;
    resultView.hidden = true;
    showHeading('#form-title');
    return;
  }
  manualState.visits.push({ id: manualState.nextId++, placeId, day: manualState.addDay });
  manualState.message = 'Visita adicionada ao roteiro.';
  document.querySelector('[name="planner-mode"][value="manual"]').checked = true;
  formView.hidden = false;
  resultView.hidden = true;
  applyPlannerMode();
  renderManualPlanner();
  if (stayInExplore) {
    exploreState.message = placeId;
    updateExploreSelection();
    return;
  }
  location.hash = 'planeador';
  const heading = document.querySelector('#manual-title');
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

function renderManualCatalogue() {
  const query = matchableText(document.querySelector('#manual-search').value).trim();
  const places = travelCatalogue.places.filter(place => !place.rainOnly).filter(place => {
    const searchable = [translate(place.title), place.title, travelCatalogue.zones[place.zone] ?? place.zone,
      ...place.categories.map(category => translate(interestNames[category]))].join(' ');
    return matchableText(searchable).includes(query);
  });
  const list = document.querySelector('#manual-options');
  list.replaceChildren(...places.map(place => {
    const row = element('li');
    row.append(element('span', translate(place.title)));
    const button = element('button', translate('Adicionar'), 'secondary');
    button.type = 'button';
    button.dataset.addPlace = place.id;
    button.setAttribute('aria-label', translate('Adicionar {place}', { place: translate(place.title) }));
    row.append(button);
    return row;
  }));
  if (!places.length) list.append(element('li', translate('Nenhum local encontrado.')));
}

function renderManualPhoto(place) {
  const figure = element('figure', '', 'manual-photo');
  const image = element('img');
  image.src = place.photo.src;
  image.alt = translate(place.photo.alt ?? place.title);
  image.loading = 'lazy';
  const credit = element('figcaption');
  credit.append(sourceLink(place.photo.author, place.photo.page));
  if (place.photo.license) {
    const label = place.photo.licenseLabel?.trim() || (new URL(place.photo.license).hostname.replace(/^www\./, '') === 'unsplash.com'
      ? 'Licença Unsplash' : 'Licença da fotografia');
    credit.append(' · ', sourceLink(translate(label), place.photo.license));
  }
  if (place.photo.presentationNote) credit.append(' · ', translate(place.photo.presentationNote));
  figure.append(image, credit);
  return figure;
}

function renderManualVisit(visit, index, visits) {
  const place = travelCatalogue.places.find(place => place.id === visit.placeId);
  const details = manualVisitDetails(place, manualState.trip, visit.day, travelCatalogue, translate);
  const item = element('li', '', 'manual-visit');
  item.dataset.visitId = visit.id;
  item.append(element('h4', translate(place.title)));
  if (place.photo) item.append(renderManualPhoto(place));
  if (!place.trailDetails) item.append(element('p', translate(place.morning)));
  const controls = element('div', '', 'visit-controls');
  const moveLabel = element('label', '', 'field');
  const moveSelect = element('select');
  moveSelect.dataset.moveVisit = visit.id;
  moveSelect.setAttribute('aria-label', translate('Mover {place} para', { place: translate(place.title) }));
  moveSelect.append(...manualDayOptions(true));
  moveSelect.value = visit.day ?? '';
  moveLabel.append(element('span', translate('Mover para')), moveSelect);
  controls.append(moveLabel);

  for (const [action, label, disabled] of [
    ['up', 'Subir', index === 0],
    ['down', 'Descer', index === visits.length - 1],
    ['remove', 'Remover', false]
  ]) {
    const button = element('button', translate(label), 'secondary');
    button.type = 'button';
    button.dataset.visitAction = action;
    button.dataset.visit = visit.id;
    button.disabled = disabled;
    button.setAttribute('aria-label', translate(label) + ' · ' + translate(place.title));
    controls.append(button);
  }
  item.append(controls);
  if (place.trailDetails) {
    item.append(renderTrailOverview(place, details, manualState.trip, visit.day),
      renderTrailDisclosure(place, { trip: manualState.trip, day: visit.day, access: details, stateKey: 'manual:' + visit.id }));
    return item;
  }
  for (const warning of details.warnings) item.append(element('p', warning, 'notice'));
  if (place.coordinates) item.append(renderPlaceFacts(place));
  if (details.directions) item.append(line(translate('Como chegar'), details.directions, 'transport'));
  if (details.busOptions.length) {
    const options = element('div', '', 'bus-options');
    options.append(...details.busOptions.map(renderBusOption));
    item.append(options);
  }
  item.append(renderLinks(details.links));
  return item;
}

function renderManualDays() {
  const container = document.querySelector('#manual-days');
  container.hidden = manualState.visits.length === 0;
  document.querySelector('#manual-empty').hidden = manualState.visits.length > 0;
  const days = Array.from({ length: manualState.trip.days }, (_, index) => index + 1);
  if (manualState.visits.some(visit => visit.day === null)) days.push(null);
  container.replaceChildren(...days.map(day => {
    const section = element('section', '', 'panel manual-day');
    section.dataset.day = day ?? '';
    const heading = element('h3', manualDayLabel(day));
    heading.tabIndex = -1;
    section.append(heading);
    const visits = manualState.visits.filter(visit => visit.day === day);
    const list = element('ol', '', 'manual-visits');
    list.append(...visits.map((visit, index) => renderManualVisit(visit, index, visits)));
    section.append(list);
    if (!visits.length) section.append(element('p', translate('Ainda sem visitas.'), 'helper'));
    if (day === null) {
      section.append(element('p', translate('Estas visitas ainda não têm dia. Escolhe um dia para cada uma.'), 'notice'));
    }
    return section;
  }));
}

function renderManualPlanner() {
  const addDay = document.querySelector('#manual-add-day');
  addDay.replaceChildren(...manualDayOptions());
  addDay.value = manualState.addDay;
  renderManualCatalogue();
  renderManualDays();
  document.querySelector('#manual-status').textContent = manualState.message ? translate(manualState.message) : '';
  updateExploreSelection();
}

function initializeManualPlanner() {
  for (const mode of document.querySelectorAll('[name="planner-mode"]')) {
    mode.addEventListener('change', () => {
      resultView.hidden = true;
      formView.hidden = false;
      if (plannerMode() === 'manual') syncManualTrip();
      applyPlannerMode();
      renderManualPlanner();
    });
  }
  document.querySelector('#manual-search').addEventListener('input', renderManualCatalogue);
  document.querySelector('#manual-add-day').addEventListener('change', event => {
    manualState.addDay = Number(event.target.value);
    renderFeaturedPlaces();
  });
  document.querySelector('#manual-options').addEventListener('click', event => {
    const button = event.target.closest('[data-add-place]');
    if (button) addManualPlace(button.dataset.addPlace);
  });
  document.querySelector('#manual-days').addEventListener('change', event => {
    const select = event.target.closest('[data-move-visit]');
    if (!select) return;
    const id = Number(select.dataset.moveVisit);
    moveManualVisit(manualState, id, select.value === '' ? null : Number(select.value));
    manualState.message = 'Visita movida.';
    renderManualPlanner();
    document.querySelector('[data-move-visit="' + id + '"]').focus({ preventScroll: true });
  });
  document.querySelector('#manual-days').addEventListener('click', event => {
    const button = event.target.closest('[data-visit-action]');
    if (!button) return;
    const id = Number(button.dataset.visit);
    const action = button.dataset.visitAction;
    const visit = manualState.visits.find(visit => visit.id === id);
    const day = visit.day;
    if (action === 'remove') {
      manualState.visits = manualState.visits.filter(visit => visit.id !== id);
      manualState.message = 'Visita removida.';
    } else {
      reorderManualVisit(manualState, id, action === 'up' ? -1 : 1);
      manualState.message = 'Ordem atualizada.';
    }
    renderManualPlanner();
    const visitControl = action === 'remove'
      ? document.querySelector('[data-day="' + (day ?? '') + '"] h3')
      : document.querySelector('[data-move-visit="' + id + '"]');
    const focus = manualState.visits.length ? visitControl ?? document.querySelector('#manual-title')
      : document.querySelector('#manual-title');
    focus.focus({ preventScroll: true });
  });
}
