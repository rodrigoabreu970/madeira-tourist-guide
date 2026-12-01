'use strict';

function updateManualTrip(state, trip) {
  state.trip = trip;
  for (const visit of state.visits) {
    if (visit.day > trip.days) visit.day = null;
  }
}

function moveManualVisit(state, visitId, day) {
  const index = state.visits.findIndex(visit => visit.id === visitId);
  if (index < 0) return;
  const [visit] = state.visits.splice(index, 1);
  visit.day = day;
  state.visits.push(visit);
}

function reorderManualVisit(state, visitId, offset) {
  const index = state.visits.findIndex(visit => visit.id === visitId);
  if (index < 0) return;
  const siblings = state.visits.filter(visit => visit.day === state.visits[index].day);
  const target = siblings[siblings.findIndex(visit => visit.id === visitId) + offset];
  if (!target) return;
  const targetIndex = state.visits.indexOf(target);
  [state.visits[index], state.visits[targetIndex]] = [state.visits[targetIndex], state.visits[index]];
}

function manualVisitDetails(place, trip, day, catalogue, translate = formatItineraryText) {
  const date = trip.start === null || day === null ? null : new Date(trip.start + (day - 1) * itineraryDayMs);
  const hasCar = trip.car !== 'none';
  const access = place.access[hasCar ? 'withCar' : 'withoutCar'];
  const base = Object.hasOwn(catalogue.zones, trip.zone) ? trip.zone : 'funchal';
  const destination = place.accessFrom ?? place.zone;
  const warnings = [];

  if (!date) {
    warnings.push('Confirma o horário de abertura para o dia da visita.');
  } else if (!isOpenOn(place, date)) {
    warnings.push(place.closedMonthDays?.includes(date.toISOString().slice(5, 10))
      ? 'O catálogo indica que este local está encerrado nesta data.'
      : 'O catálogo indica que este local está encerrado neste dia da semana.');
  }
  if (date?.getUTCDay() === 0 && place.sunday) {
    warnings.push('O Mercado dos Lavradores encerra ao domingo. Podes manter o passeio pela Zona Velha.');
  }
  if (!access) warnings.push('O catálogo não tem um acesso confirmado para o transporte escolhido.');
  if (place.trail) warnings.push('Confirma o estado do percurso e a reserva nas fontes oficiais antes da visita.');
  if (!hasCar && place.trailDetails?.transportNote) warnings.push(place.trailDetails.transportNote);
  if (place.openingWarning) warnings.push(place.openingWarning);
  if (!hasCar && place.bus?.warning) warnings.push(place.bus.warning);
  if (!hasCar && date && access?.noServiceMonthDays?.includes(date.toISOString().slice(5, 10))) {
    warnings.push('O horário consultado não prevê serviço nesta data. Confirma outra forma de ida e regresso.');
  }
  if (access?.origin && access.origin !== base && !access.origins?.includes(base)) {
    warnings.push(translate('Os acessos desta ficha partem de {origin}. A ligação desde {base} está por confirmar.', {
      origin: catalogue.zones[access.origin], base: catalogue.zones[base]
    }));
  }

  const links = [{ label: translate('Informação da visita'), url: place.source }];
  if (place.trail) {
    links.push(
      { label: translate('Estado do PR no IFCN'), url: catalogue.transportSites.trails },
      { label: translate('Reservas SIMplifica'), url: catalogue.transportSites.booking }
    );
  }
  const availableBuses = place.busOptions ?? catalogue.busFromFunchal[destination] ?? [];
  const busOptions = hasCar ? [] : availableBuses
    .filter(option => option.origins ? option.origins.includes(base) : base === 'funchal')
    .map(option => ({ ...option,
      outbound: translate(option.outbound, { origin: catalogue.zones[base] }),
      inbound: translate(option.inbound, { origin: catalogue.zones[base] })
    }));
  let directions = '';
  if (access) {
    directions = access.origin || busOptions.length ? translate(access.directions)
      : travelDirections(base, destination, hasCar, catalogue.zones, access.directions, translate);
    if (!hasCar && !busOptions.length && (base !== destination || access.mode === 'bus')) {
      links.push({ label: translate('Horários SIGA'), url: catalogue.transportSites.bus });
    }
    if (access.mode === 'cable') links.push({ label: translate('Teleférico'), url: catalogue.transportSites.cable });
  }
  return { warnings: warnings.map(warning => translate(warning)), directions, busOptions, links };
}
