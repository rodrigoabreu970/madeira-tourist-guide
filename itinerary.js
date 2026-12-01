'use strict';

const itineraryDayMs = 24 * 60 * 60 * 1000;

function isOpenOn(place, date) {
  if (!date) return true;
  if (place.closedMonthDays?.includes(date.toISOString().slice(5, 10))) return false;
  return !place.weekdays || place.weekdays.includes(date.getUTCDay());
}

function matchableText(text) {
  const words = text.normalize('NFC').toLocaleLowerCase('pt-PT').match(/[\p{L}\p{N}]+/gu) ?? [];
  return ' ' + words.join(' ') + ' ';
}

function formatItineraryText(message, values = {}) {
  return message.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

function generateItinerary(trip, catalogue, translate = formatItineraryText) {
  const { zones, places, transportSites, busFromFunchal } = catalogue;
  const base = Object.hasOwn(zones, trip.zone) ? trip.zone : 'funchal';
  const hasCar = trip.car !== 'none';
  const accessKey = hasCar ? 'withCar' : 'withoutCar';
  const options = places
    .filter(place => !place.rainOnly && place.suggested !== false && place.access[accessKey])
    .map(place => {
      const matches = place.categories.filter(category => trip.interests.includes(category)).length;
      const nearby = base !== 'funchal' && place.zone === base ? 2 : 0;
      const score = nearby + matches * 3 - (place.access.withoutCar ? 0 : 1);
      return { place, score };
    })
    .sort((first, second) => second.score - first.score)
    .map(option => option.place);

  const days = Array.from({ length: trip.days }, (_, index) => {
    const date = trip.start === null ? null : new Date(trip.start + index * itineraryDayMs);
    const dayOfWeek = date?.getUTCDay();
    const position = options.findIndex(place => isOpenOn(place, date));
    if (position < 0) {
      throw new Error('O catálogo tem poucas sugestões para esta viagem. Experimenta reduzir o número de dias.');
    }

    const [place] = options.splice(position, 1);
    const scheduled = dayOfWeek === 0 ? { ...place, ...place.sunday } : place;
    const access = scheduled.access[accessKey];
    const destination = scheduled.accessFrom ?? scheduled.zone;
    const busOptions = !hasCar && base === 'funchal' ? busFromFunchal[destination] ?? [] : [];
    const links = [{ label: 'Informação da visita', url: scheduled.source }];

    if (!hasCar && !busOptions.length && (base !== destination || access.mode !== 'walk') && scheduled.source !== transportSites.bus) {
      links.push({ label: 'Horários SIGA', url: transportSites.bus });
    }
    if (access.mode === 'cable') links.push({ label: 'Teleférico', url: transportSites.cable });
    if (scheduled.trail) {
      links.push(
        { label: 'Estado do PR no IFCN', url: transportSites.trails },
        { label: 'Reservas SIMplifica', url: transportSites.booking }
      );
    }

    return {
      date, placeId: scheduled.id, title: scheduled.title, morning: scheduled.morning,
      afternoon: access.afternoon ?? scheduled.afternoon,
      directions: busOptions.length ? translate(access.directions)
        : travelDirections(base, destination, hasCar, zones, access.directions, translate),
      busOptions, links, visitedSites: scheduled.visitedSites ?? []
    };
  });

  const rainOptions = places.filter(place => place.rainAlternative && place.access[accessKey]);
  const activityText = days.map(day => [day.title, day.morning, day.afternoon].map(matchableText));
  const rainPlaces = rainOptions.map(place => {
    const { site, names } = place.rainAlternative;
    const aliases = names.map(matchableText);
    const plannedDays = [];
    days.forEach((day, index) => {
      if (day.visitedSites.includes(site) || aliases.some(name =>
        activityText[index].some(text => text.includes(name)))) {
        plannedDays.push(index + 1);
      }
    });
    return { place, plannedDays };
  });

  const rainByDay = days.map((day, index) => {
    const valid = rainPlaces.filter(({ place, plannedDays }) =>
      isOpenOn(place, day.date) && !plannedDays.includes(index + 1));
    const alternative = valid.find(option => option.plannedDays.length === 0) ?? valid[0];
    if (!alternative) return null;

    const { place, plannedDays } = alternative;
    const destination = place.accessFrom ?? place.zone;
    const links = [{ label: place.rainAlternative.linkLabel, url: place.source }];
    if (base !== destination && !hasCar) links.push({ label: 'Horários SIGA', url: transportSites.bus });
    return {
      description: translate(place.rainAlternative.description),
      directions: travelDirections(base, destination, hasCar, zones, place.access[accessKey].directions, translate),
      links: links.map(link => ({ ...link, label: translate(link.label) })), plannedDays
    };
  });

  const notes = [];
  if (!trip.hasLodging) {
    notes.push('O roteiro parte do centro do Funchal, que podes usar como referência ao escolher o alojamento.');
  } else if (trip.zone === 'other') {
    notes.push('O roteiro parte do centro do Funchal. Confirma como chegar à baixa desde o teu alojamento.');
  }
  if (trip.car === 'rent') notes.push('O roteiro assume que o carro já foi levantado antes da primeira saída.');
  if (trip.people > 5) {
    notes.push(hasCar
      ? 'Para este grupo, confirma que há lugares para todos. Pode ser preciso um veículo maior ou mais de um carro.'
      : 'Para este grupo, confirma lugares no autocarro e pede uma mesa com antecedência para refeições em conjunto.');
  }
  if (!hasCar && trip.interests.includes('levadas')
      && !places.some(place => place.categories.includes('levadas') && place.access.withoutCar)) {
    notes.push('O trilho deste catálogo pressupõe carro. Este roteiro inclui as opções acessíveis a pé ou de transporte público.');
  }

  // Match rain alternatives against the original catalogue text before translating.
  const localizedDays = days.map(day => ({
    ...day,
    title: translate(day.title),
    morning: translate(day.morning),
    afternoon: translate(day.afternoon),
    links: day.links.map(link => ({ ...link, label: translate(link.label) }))
  }));
  return { days: localizedDays, rainByDay, notes: notes.map(note => translate(note)) };
}

function travelDirections(from, to, hasCar, zones, localDirections, translate = formatItineraryText) {
  const local = translate(localDirections);
  if (from === to) return local;

  const route = { origin: zones[from], destination: zones[to] };
  if (hasCar) return translate('Segue de carro desde {origin} até {destination}.', route) + ' ' + local;
  if (from === 'funchal' || to === 'funchal') {
    return translate('Apanha o autocarro SIGA entre {origin} e {destination} e confirma onde sair e a hora do regresso.', route)
      + ' ' + local;
  }
  return translate('Vai de autocarro SIGA desde {origin} até ao Funchal e faz a ligação para {destination}. Confirma as ligações de ida e volta.', route)
    + ' ' + local;
}
