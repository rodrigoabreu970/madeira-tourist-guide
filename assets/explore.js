'use strict';

const exploreState = { region: 'all', category: 'all', message: null, openPlaces: new Set() };

function explorePlacesFor(catalogue, filters = exploreState) {
  return catalogue.places.filter(place => !place.rainOnly && (place.featured || place.explore))
    .filter(place => filters.region === 'all' || catalogue.zoneRegions[place.zone] === filters.region)
    .filter(place => filters.category === 'all' || place.categories.includes(filters.category));
}

function exploreTrip() {
  try { return readTrip(); } catch { return manualState.trip; }
}

function exploreTargetDay(trip) {
  return manualState.addDay <= trip.days ? manualState.addDay : 1;
}

function renderExploreCatalogue() {
  clearPlaceGalleries();
  const list = document.querySelector('#featured-places');
  const places = explorePlacesFor(travelCatalogue);
  const trip = exploreTrip();
  const day = exploreTargetDay(trip);
  document.querySelector('#explore-region').value = exploreState.region;
  document.querySelector('#explore-category').value = exploreState.category;
  document.querySelector('#explore-count').textContent = translate('Resultados: {count}', { count: places.length });
  document.querySelector('#explore-empty').hidden = places.length > 0;
  list.replaceChildren(...places.map(place => {
    const card = element('li', '', 'explore-card');
    card.dataset.explorePlace = place.id;
    const title = translate(place.title);
    if (place.photo) card.append(createPlaceGallery(place, translate));
    const body = element('div', '', 'explore-card-body');
    body.append(
      element('p', travelCatalogue.zones[place.zone] + ' · ' + place.categories.map(category => translate(interestNames[category])).join(' / '), 'explore-category'),
      element('h3', (place.trailDetails && !place.title.startsWith(place.trailDetails.code) ? place.trailDetails.code + ' · ' : '') + title)
    );
    if (!place.trailDetails) body.append(element('p', translate(place.morning)));
    if (place.paid) body.append(element('p', translate('Entrada paga. Consulta o preço atualizado na fonte oficial.'), 'helper'));
    // Opening details remain available in the disclosure. Visit warnings stay visible.
    const access = manualVisitDetails(place, trip, day, travelCatalogue, translate);
    const warnings = access.warnings
      .filter(warning => warning !== translate('Confirma o horário de abertura para o dia da visita.'));
    if (!place.trailDetails) for (const warning of warnings) body.append(element('p', warning, 'notice'));
    if (place.trailDetails) {
      body.append(renderTrailOverview(place, access, trip, day), renderTrailDisclosure(place, { trip, day, access, stateKey: 'explore:' + place.id }));
    } else if (place.coordinates) {
      const facts = renderPlaceFacts(place, { includeAccess: true, showFee: false, trip });
      const details = facts.querySelector('details');
      details.open = exploreState.openPlaces.has(place.id);
      details.addEventListener('toggle', () => {
        if (!details.isConnected) return;
        if (details.open) exploreState.openPlaces.add(place.id);
        else exploreState.openPlaces.delete(place.id);
      });
      body.append(facts);
    } else {
      const label = translate('Informação da visita');
      const link = sourceLink(label, place.source);
      link.setAttribute('aria-label', label + ' · ' + title);
      body.append(link);
    }
    const added = element('p', translate('Adicionado ao roteiro'), 'helper explore-added');
    added.hidden = true;
    const add = element('button', '', 'secondary explore-add');
    add.type = 'button';
    add.dataset.addPlace = place.id;
    add.addEventListener('click', () => {
      if (manualState.visits.some(visit => visit.placeId === place.id)) openExploreTrip();
      else addManualPlace(place.id, { stayInExplore: true });
    });
    if (place.trailDetails) {
      body.querySelector('.trail-metrics').after(added, add);
    } else body.append(added, add);
    card.append(body);
    return card;
  }));
  updateExploreSelection();
}

function updateExploreSelection() {
  const selection = document.querySelector('#explore-selection');
  if (!selection) return;
  selection.hidden = manualState.visits.length === 0;
  document.querySelector('#header-view-trip').hidden = manualState.visits.length === 0;
  document.querySelector('#header-trip-count').textContent = manualState.visits.length;
  document.querySelector('#header-view-trip').setAttribute('aria-label', translate('Ver o meu roteiro') + ' · '
    + translate('Visitas no roteiro: {count}', { count: manualState.visits.length }));
  document.querySelector('#explore-selection-count').textContent = translate('Visitas no roteiro: {count}', { count: manualState.visits.length });
  const messagePlace = travelCatalogue.places.find(place => place.id === exploreState.message);
  const messageIsCurrent = manualState.visits.some(visit => visit.placeId === exploreState.message);
  document.querySelector('#explore-status').textContent = messagePlace && messageIsCurrent
    ? translate('Visita adicionada ao roteiro.') + ' ' + translate(messagePlace.title) : '';
  for (const card of document.querySelectorAll('[data-explore-place]')) {
    const selected = manualState.visits.some(visit => visit.placeId === card.dataset.explorePlace);
    const add = card.querySelector('.explore-add');
    const place = travelCatalogue.places.find(place => place.id === card.dataset.explorePlace);
    card.dataset.selected = String(selected);
    card.querySelector('.explore-added').hidden = !selected;
    add.textContent = translate(selected ? 'Ver no roteiro' : 'Adicionar ao roteiro');
    add.setAttribute('aria-label', selected ? translate('Ver no roteiro') + ' · ' + translate(place.title)
      : translate('Adicionar {place}', { place: translate(place.title) }));
  }
}

function openExploreTrip() {
  document.querySelector('[name="planner-mode"][value="manual"]').checked = true;
  resultView.hidden = true;
  formView.hidden = false;
  applyPlannerMode();
  renderManualPlanner();
  location.hash = 'planeador';
  const heading = document.querySelector('#manual-title');
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

function initializeExplore() {
  for (const [selector, key] of [['#explore-region', 'region'], ['#explore-category', 'category']]) {
    document.querySelector(selector).addEventListener('change', event => {
      exploreState[key] = event.target.value;
      renderExploreCatalogue();
    });
  }
  for (const reset of document.querySelectorAll('[data-reset-explore]')) {
    reset.addEventListener('click', () => {
      exploreState.region = 'all';
      exploreState.category = 'all';
      renderExploreCatalogue();
      document.querySelector('#explore-region').focus({ preventScroll: true });
    });
  }
  document.querySelector('#explore-view-trip').addEventListener('click', event => {
    event.preventDefault();
    openExploreTrip();
  });
  document.querySelector('#header-view-trip').addEventListener('click', event => {
    event.preventDefault();
    openExploreTrip();
  });
  form.addEventListener('change', renderExploreCatalogue);
  for (const link of document.querySelectorAll('a[href="#explorar"]')) {
    link.addEventListener('click', renderExploreCatalogue);
  }
}
