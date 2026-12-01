'use strict';

const form = document.querySelector('#trip-form');
const formView = document.querySelector('#form-view');
const resultView = document.querySelector('#result-view');
const formError = document.querySelector('#form-error');
const dateFields = document.querySelector('#date-fields');
const durationField = document.querySelector('#duration-field');
const zoneField = document.querySelector('#zone-field');
const otherZoneField = document.querySelector('#other-zone-field');
const exampleTrip = { days: 4, people: 2, car: 'none', lodging: 'yes', zone: 'funchal' };
const languageSelect = document.querySelector('#language');
const supportedLanguages = Array.from(languageSelect.options, option => option.value);
const staticText = Array.from(document.querySelectorAll('[data-i18n]'), node => [node, node.textContent]);
const description = document.querySelector('meta[name="description"]');
const brand = document.querySelector('.brand');
const languagePreference = 'madeira-guide-language';
let language, translate, justDate, weekday, shortDate, dayList, plurals;
let currentTrip;
let currentError;
let heroGallery;

function initialLanguage() {
  try {
    const saved = localStorage.getItem(languagePreference);
    if (supportedLanguages.includes(saved)) return saved;
  } catch {
    // Language selection still works when browser storage is unavailable.
  }
  for (const preferred of navigator.languages ?? []) {
    const base = preferred.toLowerCase().split('-')[0];
    const match = supportedLanguages.find(locale => locale.split('-')[0] === base);
    if (match) return match;
  }
  return 'pt-PT';
}

function updateLanguage(locale) {
  language = locale;
  translate = translatorFor(locale);
  justDate = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  shortDate = new Intl.DateTimeFormat(locale, {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'
  });
  weekday = new Intl.DateTimeFormat(locale, {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'
  });
  dayList = new Intl.ListFormat(locale);
  plurals = new Intl.PluralRules(locale);
  document.documentElement.lang = locale;
  description.content = translate('Descobre locais e percursos na Madeira e planeia a tua viagem à ilha.');
  brand.setAttribute('aria-label', translate('Tourist Guide Madeira, início'));
  document.querySelector('.header-nav').setAttribute('aria-label', translate('Navegação principal'));
  for (const [node, source] of staticText) node.textContent = translate(source);
  languageSelect.value = locale;
  const languageOption = languageSelect.selectedOptions[0];
  document.querySelector('#language-current').textContent = languageOption.textContent.split(' ')[0];
  document.querySelector('#language-label').textContent = translate('Idioma') + ' · ' + languageOption.textContent;
  heroGallery?.updateLanguage(translate);
  renderFeaturedPlaces();
  applyPlannerMode();
  renderManualPlanner();
  if (!formError.hidden) formError.textContent = translate(currentError);
  if (!resultView.hidden) {
    const selectedDay = document.querySelector('#rain-day').selectedIndex;
    renderTrip(currentTrip, generateItinerary(currentTrip, travelCatalogue, translate), selectedDay);
  }
}

function updateFields() {
  const usesDates = form.elements.mode.value === 'dates';
  const hasLodging = form.elements.lodging.value === 'yes';
  const usesOtherZone = hasLodging && form.elements.zone.value === 'other';

  durationField.hidden = usesDates;
  form.elements.days.disabled = usesDates;
  dateFields.hidden = !usesDates;
  for (const input of [form.elements.start, form.elements.end]) {
    input.disabled = !usesDates;
    input.required = usesDates;
  }

  zoneField.hidden = !hasLodging;
  form.elements.zone.disabled = !hasLodging;
  otherZoneField.hidden = !usesOtherZone;
  form.elements.otherZone.disabled = !usesOtherZone;
  form.elements.otherZone.required = usesOtherZone;
  document.querySelector('#lodging-hint').hidden = hasLodging;
}

function readTrip() {
  const values = new FormData(form);
  const hasDates = values.get('mode') === 'dates';
  const start = hasDates ? form.elements.start.valueAsNumber : null;
  const end = hasDates ? form.elements.end.valueAsNumber : null;
  if (hasDates && (!Number.isFinite(start) || !Number.isFinite(end))) {
    throw new Error('Indica o primeiro e o último dia.');
  }
  const days = hasDates ? (end - start) / itineraryDayMs + 1 : Number(values.get('days'));
  if (hasDates && Number.isFinite(days) && days < 1) {
    throw new Error('O último dia tem de ser igual ou posterior ao primeiro.');
  }
  if (!Number.isInteger(days) || days < 1 || days > 7) {
    throw new Error('Escolhe uma viagem de 1 a 7 dias, a contar com o primeiro e o último dia.');
  }

  const people = Number(values.get('people'));
  if (!Number.isInteger(people) || people < 1 || people > 30) {
    throw new Error('Indica entre 1 e 30 pessoas.');
  }

  const zone = values.get('zone') ?? 'funchal';
  const otherZone = (values.get('otherZone') ?? '').trim();
  if (zone === 'other' && !otherZone) {
    throw new Error('Escreve a zona do alojamento.');
  }

  return {
    days, people, start, end, zone, otherZone,
    hasLodging: values.get('lodging') === 'yes',
    car: values.get('car'),
    interests: values.getAll('interest')
  };
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function line(label, value, className) {
  const paragraph = element('p', '', className);
  paragraph.append(element('strong', label + ' · '), value);
  return paragraph;
}

function sourceLink(label, url) {
  const link = element('a', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function renderFeaturedPlaces() {
  renderExploreCatalogue();
}

function renderLinks(links) {
  const paragraph = element('p', '', 'day-links');
  paragraph.append(...links.map(link => sourceLink(link.label + ' ↗', link.url)));
  return paragraph;
}

function renderPlaceFacts(place, { includeAccess = false, showFee = true, trip = manualState.trip } = {}) {
  const facts = element('div', '', 'place-facts');
  facts.dataset.placeDetails = place.id;
  if (place.paid && showFee) facts.append(element('p', translate('Entrada paga. Consulta o preço atualizado na fonte oficial.'), 'helper'));
  const details = element('details');
  details.append(element('summary', translate('Informações do local')));
  details.append(line(translate('Zona'), travelCatalogue.zones[place.zone]));
  details.append(line(translate('Abertura'), translate(place.opening)));
  const coordinates = place.coordinates.map(value => value.toFixed(6)).join(', ');
  const map = sourceLink(translate('Ver ponto de referência no mapa'),
    'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(coordinates));
  details.append(element('p', translate(place.referenceType === 'locality'
    ? 'Estas coordenadas representam a localidade; não confirmam uma entrada ou estacionamento.'
    : 'Ponto de referência do Visit Madeira; não confirma uma entrada ou estacionamento.'), 'helper'));
  details.append(element('p', coordinates), map);
  const checkedOn = element('time', shortDate.format(new Date(place.checkedOn)));
  checkedOn.dateTime = place.checkedOn;
  const [before, after] = translate('Fontes oficiais consultadas em {date}.').split('{date}');
  const sources = element('p', before, 'helper');
  sources.append(checkedOn, after);
  details.append(sources, renderLinks(place.sources));
  if (includeAccess) {
    const access = manualVisitDetails(place, trip, exploreTargetDay(trip), travelCatalogue, translate);
    details.append(line(translate('Como chegar'), access.directions, 'transport'));
    for (const option of access.busOptions) details.append(renderBusOption(option));
  }
  facts.append(details);
  return facts;
}

// Disclosure state belongs to this page session; it never changes trip choices.
const trailDisclosureState = new Map();

function renderTrailOverview(place, access, trip, day = 1) {
  const trail = place.trailDetails;
  const overview = element('div', '', 'trail-overview');
  const metrics = element('div', '', 'trail-metrics');
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const difficulty = { easy: 'Fácil', moderate: 'Média', hard: 'Difícil' };
  metrics.append(line(translate('Distância total publicada'), number.format(trail.distanceTotalKm) + ' km'),
    line(translate('Dificuldade'), translate(difficulty[trail.difficulty])));
  overview.append(metrics);
  const status = { open: 'Aberto na consulta', closed: 'Encerrado na consulta', restricted: 'Condicionado na consulta' };
  overview.append(element('p', translate(status[trail.status.state]) + ' · ' + shortDate.format(new Date(trail.status.checkedOn)), 'helper'));
  const essential = element('div', '', 'trail-essential notice');
  essential.append(element('p', translate('Reconfirma o estado, os acessos e a reserva antes de sair. Disponibilidade não garantida.')));
  const summaries = {
    balcoes: '801/860: nem todas as viagens passam no Ribeiro Frio; caminhada desde a paragem por confirmar.',
    'levada-25-fontes': 'Regresso pelo bypass segundo o IFCN; circulação divergente no Visit Madeira. ER105 condicionada no Lombo do Mouro; aproximação rodoviária por confirmar.',
    'ponta-sao-lourenco': 'Desvios temporários sinalizados; extensão adicional e fim por confirmar.'
  };
  if (place.id !== 'balcoes' || trip.car === 'none') essential.append(element('p', translate(summaries[place.id])));
  // The specific access warnings above/below supersede generic reminders in the compact view.
  const genericWarnings = [
    'Confirma o estado do percurso e a reserva nas fontes oficiais antes da visita.',
    'Confirma o horário de abertura para o dia da visita.'
  ];
  if (trip.car === 'none' && ['balcoes', 'levada-25-fontes'].includes(place.id)) {
    genericWarnings.push('O catálogo não tem um acesso confirmado para o transporte escolhido.');
  }
  for (const warning of access.warnings.filter(value => !genericWarnings.some(text => translate(text) === value))) {
    essential.append(element('p', warning));
  }
  const visitDate = trip.start == null || day == null ? null : new Date(trip.start + (day - 1) * itineraryDayMs).toISOString().slice(0, 10);
  if (trip.car === 'none' && trip.zone === 'funchal' && (!visitDate || visitDate === '2026-11-22')
    && trail.temporaryNotices.some(notice => notice.kind === 'transport' && notice.validOn === '2026-11-22')) {
    essential.append(element('p', translate('Funchal: paragens alteradas em 22/11/2026 (08:00–18:30). Reconfirma os avisos SIGA.')));
  }
  overview.append(essential);
  return overview;
}

function renderTrailDisclosure(place, { trip = manualState.trip, day = 1, stateKey = place.id, access = null } = {}) {
  const details = element('details', '', 'trail-details');
  const summary = element('summary');
  const label = element('span');
  const syncLabel = () => { label.textContent = translate(details.open ? 'Ocultar detalhes' : 'Ver detalhes'); };
  summary.append(label);
  details.open = trailDisclosureState.get(stateKey) === true;
  syncLabel();
  details.addEventListener('toggle', () => {
    if (!details.isConnected) return;
    trailDisclosureState.set(stateKey, details.open);
    syncLabel();
  });
  details.append(summary, element('p', translate(place.morning)), renderTrailFacts(place, { trip }));
  const transport = access ?? manualVisitDetails(place, trip, day, travelCatalogue, translate);
  for (const warning of transport.warnings) details.append(element('p', warning, 'notice'));
  if (transport.directions) details.append(line(translate('Como chegar'), transport.directions, 'transport'));
  details.append(...transport.busOptions.map(renderBusOption), renderLinks(transport.links));
  return details;
}

function renderTrailFacts(place, { includeAccess = false, trip = manualState.trip } = {}) {
  const trail = place.trailDetails;
  const facts = element('section', '', 'trail-profile');
  facts.dataset.trail = trail.code;
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const distance = value => number.format(value) + ' km';
  const duration = Math.floor(trail.durationMinutes / 60) + 'h' + String(trail.durationMinutes % 60).padStart(2, '0');
  const difficulty = { easy: 'Fácil', moderate: 'Média', hard: 'Difícil' };
  facts.append(
    element('h4', trail.code + ' · ' + translate('Características publicadas')),
    line(translate('Distância por sentido'), distance(trail.distanceOneWayKm)),
    line(translate('Distância total publicada'), distance(trail.distanceTotalKm)),
    line(translate('Duração publicada'), duration),
    element('p', translate(trail.durationNote), 'helper'),
    line(translate('Dificuldade'), translate(difficulty[trail.difficulty])),
    line(translate('Início'), translate(trail.start)),
    line(translate('Fim da ida'), translate(trail.end)),
    line(translate('Regresso a pé'), translate(trail.returnDescription)),
    sourceLink(translate('Informação da visita'), trail.characteristicsSource)
  );
  const status = { open: 'Aberto na consulta', closed: 'Encerrado na consulta', restricted: 'Condicionado na consulta' };
  facts.append(
    element('h4', translate('Estado consultado')),
    element('p', translate(status[trail.status.state])),
    line(translate('Data da consulta'), shortDate.format(new Date(trail.status.checkedOn))),
    line(translate('Atualização da listagem IFCN'), trail.status.sourceUpdatedOn === null ? translate('Por confirmar') : shortDate.format(new Date(trail.status.sourceUpdatedOn))),
    element('p', translate('Estado registado na consulta, sem atualização em tempo real. Reconfirma antes de sair.'), 'helper'),
    sourceLink(translate('Estado do PR no IFCN'), trail.status.source)
  );
  if (trail.temporaryNotices.length) facts.append(element('h4', translate('Avisos datados')));
  const noticeKinds = { trail: 'Condição do percurso', road: 'Condição rodoviária', transport: 'Condição de transporte' };
  for (const notice of trail.temporaryNotices) {
    const card = element('div', '', 'notice trail-notice');
    card.append(element('strong', translate(noticeKinds[notice.kind])), element('p', translate(notice.text)),
      line(translate('Data da consulta'), shortDate.format(new Date(notice.checkedOn))));
    if (notice.validOn) card.append(line(translate('Aplicação em'), shortDate.format(new Date(notice.validOn))));
    if (notice.sourceUpdatedOn) card.append(line(translate('Data publicada pela fonte'), shortDate.format(new Date(notice.sourceUpdatedOn))));
    card.append(sourceLink(translate('Fonte oficial do aviso'), notice.source));
    facts.append(card);
  }
  for (const difference of trail.sourceDifferences) {
    const card = element('div', '', 'notice');
    card.append(element('strong', translate('Divergência entre fontes')), element('p', translate(difference.text)),
      line(translate('Data da consulta'), shortDate.format(new Date(difference.checkedOn))),
      renderLinks(difference.sources.map((url, index) => ({ label: translate(index === 0 ? 'IFCN' : 'Visit Madeira'), url }))));
    facts.append(card);
  }
  facts.append(
    element('h4', translate('Reserva e disponibilidade')),
    element('p', translate('O IFCN exige reserva no SIMplifica, incluindo o registo de quem beneficia de isenção. Podem aplicar-se taxas oficiais.')),
    element('p', translate('A consulta não garante vagas nem transporte disponível. Confirma a disponibilidade e a reserva para a data e hora pretendidas.'), 'notice'),
    line(translate('Data da consulta'), shortDate.format(new Date(trail.reservation.checkedOn))),
    renderLinks([{ label: translate('Reservas SIMplifica'), url: trail.reservation.source },
      { label: translate('Regras de reserva e taxas'), url: trail.reservation.rulesSource }])
  );
  if (includeAccess) {
    const access = manualVisitDetails(place, trip, exploreTargetDay(trip), travelCatalogue, translate);
    if (access.directions) facts.append(line(translate('Como chegar'), access.directions, 'transport'));
    facts.append(...access.busOptions.map(renderBusOption));
  }
  return facts;
}

function renderBusOption(option) {
  const card = element('section', '', 'bus-option');
  const checkedOn = element('time', shortDate.format(new Date(option.checkedOn)));
  checkedOn.dateTime = option.checkedOn;
  const [beforeDate, afterDate] = translate('Fontes oficiais consultadas em {date}.').split('{date}');
  const sources = element('p', beforeDate, 'helper');
  sources.append(checkedOn, afterDate);
  card.append(
    element('h4', translate(option.name)),
    line(translate('Ida'), translate(option.outbound)),
    line(translate('Regresso'), translate(option.inbound)),
    element('p', translate(option.timetable), 'helper'),
    sources,
    renderLinks(option.sources.map(link => ({ ...link, label: translate(link.label) })))
  );
  return card;
}

function renderDay(day, index) {
  const item = element('li', '', 'day');
  const meta = element('div', '', 'day-meta');
  meta.append(element('strong', translate('Dia {number}', { number: index + 1 })));
  if (day.date) meta.append(element('small', weekday.format(day.date)));

  const content = element('div', '', 'day-content');
  content.append(
    element('h3', day.title),
    line(translate('Manhã'), day.morning),
    line(translate('Tarde'), day.afternoon),
    line(translate('Como chegar'), day.directions, 'transport')
  );
  if (day.busOptions.length) {
    const options = element('div', '', 'bus-options');
    options.append(...day.busOptions.map(renderBusOption));
    content.append(options);
  }
  const place = travelCatalogue.places.find(place => place.id === day.placeId);
  if (place?.trailDetails) content.append(renderTrailFacts(place, { trip: currentTrip }));
  content.append(renderLinks(day.links));
  item.append(meta, content);
  return item;
}

function renderRain(itinerary, selectedDay) {
  const dayPicker = document.querySelector('#rain-day');
  const rainPlan = document.querySelector('#rain-plan');
  document.querySelector('#rain-day-field').hidden = itinerary.days.length === 1;
  dayPicker.replaceChildren(...itinerary.days.map((day, index) => {
    const label = translate('Dia {number}', { number: index + 1 });
    return element('option', day.date ? label + ' · ' + weekday.format(day.date) : label);
  }));
  dayPicker.selectedIndex = selectedDay;

  function showRainOption() {
    const rain = itinerary.rainByDay[dayPicker.selectedIndex];
    if (!rain) {
      rainPlan.replaceChildren(element('p', translate('O catálogo não tem uma alternativa para chuva adequada para este dia.')));
      return;
    }

    rainPlan.replaceChildren(
      element('p', rain.description),
      line(translate('Como chegar'), rain.directions, 'transport'),
      renderLinks(rain.links)
    );
    if (rain.plannedDays.length) {
      const days = dayList.format(rain.plannedDays.map(day => translate('dia {number}', { number: day })));
      rainPlan.append(element('p', translate('Este local já aparece no roteiro ({days}).', { days }), 'helper'));
    }
    if (itinerary.days[dayPicker.selectedIndex].date === null) {
      rainPlan.append(element('p', translate('Confirma o horário de abertura para o dia da visita.'), 'helper'));
    }
  }

  dayPicker.onchange = showRainOption;
  showRainOption();
}

function renderTrip(trip, itinerary, selectedDay = 0) {
  const transportLabel = { none: 'Sem carro', own: 'Com carro', rent: 'Carro de aluguer' };
  const lodgingLabel = trip.hasLodging ? travelCatalogue.zones[trip.zone] ?? trip.otherZone : translate('Alojamento por definir');
  const people = { one: '{number} pessoa', few: '{number} pessoas (few)' };
  const tags = [
    translate(trip.days === 1 ? '{number} dia' : '{number} dias', { number: trip.days }),
    translate(people[plurals.select(trip.people)] ?? '{number} pessoas', { number: trip.people }),
    translate(transportLabel[trip.car]),
    lodgingLabel,
    ...trip.interests.map(interest => translate(interestNames[interest]))
  ];
  document.querySelector('#summary').replaceChildren(...tags.map(tag => element('li', tag)));
  document.querySelector('#date-summary').textContent = trip.start === null
    ? ''
    : trip.days === 1
      ? justDate.format(trip.start)
      : language === 'pt-PT' ? justDate.format(trip.start) + ' a ' + justDate.format(trip.end)
        : justDate.formatRange(trip.start, trip.end);

  const travelNote = document.querySelector('#travel-note');
  travelNote.textContent = itinerary.notes.join(' ');
  travelNote.hidden = !itinerary.notes.length;

  document.querySelector('#itinerary').replaceChildren(...itinerary.days.map(renderDay));
  renderRain(itinerary, selectedDay);
  formView.hidden = true;
  resultView.hidden = false;
}

function showHeading(selector) {
  const heading = document.querySelector(selector);
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

form.addEventListener('input', () => { formError.hidden = true; });
form.addEventListener('change', updateFields);
form.noValidate = true;
form.addEventListener('submit', event => {
  event.preventDefault();
  if (plannerMode() === 'manual') {
    if (syncManualTrip()) {
      manualState.message = 'Viagem atualizada.';
      renderManualPlanner();
      document.querySelector('#manual-title').scrollIntoView({ block: 'start' });
    }
    return;
  }
  let trip;
  let itinerary;
  try {
    trip = readTrip();
    itinerary = generateItinerary(trip, travelCatalogue, translate);
  } catch (error) {
    currentError = error.message;
    formError.textContent = translate(currentError);
    formError.hidden = false;
    return;
  }
  currentTrip = trip;
  formError.hidden = true;
  renderTrip(trip, itinerary);
  showHeading('#result-title');
});

document.querySelector('#example-button').addEventListener('click', () => {
  document.querySelector('[name="planner-mode"][value="suggested"]').checked = true;
  applyPlannerMode();
  form.reset();
  for (const [field, value] of Object.entries(exampleTrip)) form.elements[field].value = value;
  updateFields();
  formError.hidden = true;
  form.requestSubmit();
});

document.querySelector('#edit-button').addEventListener('click', () => {
  resultView.hidden = true;
  formView.hidden = false;
  showHeading('#form-title');
});

for (const link of document.querySelectorAll('a[href="#planeador"]')) {
  link.addEventListener('click', () => {
    resultView.hidden = true;
    formView.hidden = false;
  });
}

initializeManualPlanner();
initializeExplore();
updateFields();
updateLanguage(initialLanguage());
heroGallery = createHeroGallery(document.querySelector('.hero'), heroPhotos, translate);
languageSelect.addEventListener('change', () => {
  updateLanguage(languageSelect.value);
  try {
    localStorage.setItem(languagePreference, language);
  } catch {
    // The choice applies to the current page even if it cannot be saved.
  }
});
