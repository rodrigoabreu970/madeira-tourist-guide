'use strict';

// Version 1 remains plain JSON so local files and future API adapters can use
// the same contract. Unknown facts use null; dates record source consultation.
function createTravelCatalogue(input) {
  function sourcesFor(sources, checkedOn) {
    if (!Array.isArray(sources)) return sources;
    return sources.map(source => source && typeof source === 'object'
      ? { ...source, checkedOn: Object.hasOwn(source, 'checkedOn') ? source.checkedOn : checkedOn ?? null } : source);
  }
  function busOption(option) {
    return { ...option, checkedOn: option.checkedOn ?? null,
      sources: sourcesFor(option.sources ?? [], option.checkedOn) };
  }
  const catalogue = {
    schemaVersion: 1,
    zones: { ...input.zones },
    zoneRegions: { ...input.zoneRegions },
    categories: { ...input.categories },
    transportSites: { ...input.transportSites },
    busFromFunchal: Object.fromEntries(Object.entries(input.busFromFunchal).map(([zone, options]) => [zone, options.map(busOption)])),
    places: input.places.map(place => {
      const checkedOn = place.checkedOn ?? null;
      const access = key => {
        const route = place.access?.[key];
        return route == null ? null : { ...route, origin: route.origin ?? null,
          checkedOn: Object.hasOwn(route, 'checkedOn') ? route.checkedOn : checkedOn, manualOnly: route.manualOnly ?? false,
          noServiceMonthDays: route.noServiceMonthDays ?? [] };
      };
      return {
        ...place,
        kind: place.kind ?? 'place',
        region: input.zoneRegions[place.zone],
        categories: Array.isArray(place.categories) ? [...place.categories] : place.categories,
        accessFrom: place.accessFrom ?? null,
        access: { withoutCar: access('withoutCar'), withCar: access('withCar') },
        coordinates: Array.isArray(place.coordinates) ? [...place.coordinates] : place.coordinates ?? null,
        referenceType: place.referenceType ?? null,
        coordinateSource: place.coordinateSource ?? null,
        checkedOn,
        sources: sourcesFor(place.sources ?? [{ label: 'Informação da visita', url: place.source }], checkedOn),
        opening: place.opening ?? null,
        weekdays: Array.isArray(place.weekdays) ? [...place.weekdays] : place.weekdays ?? null,
        closedMonthDays: place.closedMonthDays ?? [],
        openingWarning: place.openingWarning ?? null,
        paid: place.paid ?? null,
        photo: place.photo ?? null,
        gallery: place.gallery ?? [],
        featured: place.featured ?? false,
        explore: place.explore ?? false,
        rainOnly: place.rainOnly ?? false,
        trail: place.trail ?? false,
        trailDetails: place.trailDetails ?? null,
        suggested: place.suggested ?? false,
        visitedSites: place.visitedSites ?? [],
        rainAlternative: place.rainAlternative ?? null,
        // null delegates to the shared departure-zone connections. An empty
        // list is an explicit override and must not mask that fallback.
        busOptions: place.busOptions == null ? null : place.busOptions.map(busOption)
      };
    })
  };
  const errors = validateTravelCatalogue(catalogue);
  if (errors.length) throw new Error('Catálogo inválido:\n' + errors.join('\n'));
  return catalogue;
}

function validateTravelCatalogue(catalogue) {
  const errors = [];
  const check = (condition, path, message) => { if (!condition) errors.push(path + ': ' + message); };
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const unique = array => new Set(array).size === array.length;
  const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  const monthDay = value => typeof value === 'string' && /^\d{2}-\d{2}$/.test(value) && date('2000-' + value);
  const url = value => {
    try { const parsed = new URL(value); return typeof value === 'string' && parsed.protocol === 'https:' && !!parsed.hostname; }
    catch { return false; }
  };
  const nullableDate = (value, path) => check(value === null || date(value), path, 'esperado null ou data real YYYY-MM-DD');
  function sources(list, path) {
    check(Array.isArray(list) && list.length > 0, path, 'indica pelo menos uma fonte');
    if (!Array.isArray(list)) return;
    list.forEach((source, index) => {
      const key = path + '[' + index + ']';
      check(object(source), key, 'esperado objeto');
      if (!object(source)) return;
      check(text(source.label), key + '.label', 'indica o nome da fonte');
      check(url(source.url), key + '.url', 'esperado URL HTTPS');
      nullableDate(source.checkedOn, key + '.checkedOn');
    });
  }
  function origins(values, path) {
    if (values === undefined) return;
    check(Array.isArray(values) && values.length > 0 && values.every(zone => Object.hasOwn(catalogue.zones, zone)),
      path, 'indica origens existentes');
  }
  function bus(option, path) {
    check(object(option), path, 'esperado objeto');
    if (!object(option)) return;
    for (const key of ['name', 'outbound', 'inbound', 'timetable']) check(text(option[key]), path + '.' + key, 'indica o texto');
    origins(option.origins, path + '.origins');
    nullableDate(option.checkedOn, path + '.checkedOn');
    sources(option.sources, path + '.sources');
  }
  function photo(value, path) {
    check(object(value), path, 'esperado objeto');
    if (!object(value)) return;
    check(typeof value.src === 'string' && /^assets\/photos\/[a-z0-9-]+\.(jpg|webp|png)$/.test(value.src), path + '.src', 'indica um ficheiro local de fotografia');
    check(Number.isInteger(value.width) && value.width > 0 && Number.isInteger(value.height) && value.height > 0, path, 'indica dimensões positivas');
    check(text(value.author) && text(value.sourceLabel), path, 'indica autor e fonte');
    for (const key of ['profile', 'page', 'license']) check(url(value[key]), path + '.' + key, 'esperado URL HTTPS');
    for (const key of ['alt', 'licenseLabel', 'presentationNote']) if (value[key] !== undefined) check(text(value[key]), path + '.' + key, 'esperado texto');
    nullableDate(value.checkedOn, path + '.checkedOn');
  }
  check(object(catalogue), 'catalogue', 'esperado objeto');
  if (!object(catalogue)) return errors;
  check(catalogue.schemaVersion === 1, 'schemaVersion', 'versão não suportada');
  for (const key of ['zones', 'zoneRegions', 'categories', 'transportSites', 'busFromFunchal']) check(object(catalogue[key]), key, 'esperado objeto');
  if (errors.length) return errors;
  for (const [zone, label] of Object.entries(catalogue.zones)) {
    check(text(label), 'zones.' + zone, 'indica o nome da zona');
    check(['north', 'south', 'east', 'west'].includes(catalogue.zoneRegions[zone]), 'zoneRegions.' + zone, 'indica a região');
  }
  for (const [zone, region] of Object.entries(catalogue.zoneRegions)) check(Object.hasOwn(catalogue.zones, zone), 'zoneRegions.' + zone, 'zona inexistente');
  for (const [category, label] of Object.entries(catalogue.categories)) check(text(label), 'categories.' + category, 'indica o nome da categoria');
  for (const [key, value] of Object.entries(catalogue.transportSites)) check(url(value), 'transportSites.' + key, 'esperado URL HTTPS');
  for (const [zone, options] of Object.entries(catalogue.busFromFunchal)) {
    check(Object.hasOwn(catalogue.zones, zone), 'busFromFunchal.' + zone, 'zona inexistente');
    check(Array.isArray(options), 'busFromFunchal.' + zone, 'esperada lista');
    if (Array.isArray(options)) options.forEach((option, index) => bus(option, 'busFromFunchal.' + zone + '[' + index + ']'));
  }
  check(Array.isArray(catalogue.places), 'places', 'esperada lista');
  if (!Array.isArray(catalogue.places)) return errors;
  function validatePlace(place, path) {
    check(object(place), path, 'esperado objeto');
    if (!object(place)) return;
    check(typeof place.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(place.id), path + '.id', 'usa identificador estável em minúsculas');
    check(['place', 'activity'].includes(place.kind), path + '.kind', 'tipo desconhecido');
    check(text(place.title), path + '.title', 'indica o título');
    check(Object.hasOwn(catalogue.zones, place.zone), path + '.zone', 'zona inexistente');
    check(place.region === catalogue.zoneRegions[place.zone], path + '.region', 'região incompatível com a zona');
    check(Array.isArray(place.categories) && place.categories.length > 0, path + '.categories', 'indica pelo menos uma categoria');
    if (Array.isArray(place.categories)) check(unique(place.categories) && place.categories.every(key => Object.hasOwn(catalogue.categories, key)), path + '.categories', 'categorias repetidas ou inexistentes');
    check(place.accessFrom === null || Object.hasOwn(catalogue.zones, place.accessFrom), path + '.accessFrom', 'origem inexistente');
    check(object(place.access), path + '.access', 'esperado objeto');
    for (const key of ['withoutCar', 'withCar']) {
      const route = place.access?.[key], routePath = path + '.access.' + key;
      check(route === null || object(route), routePath, 'usa null para acesso não confirmado');
      if (!object(route)) continue;
      check(['walk', 'car', 'bus', 'cable'].includes(route.mode), routePath + '.mode', 'modo desconhecido');
      check(text(route.directions), routePath + '.directions', 'indica as orientações');
      origins(route.origins, routePath + '.origins');
      check(route.origin === null || Object.hasOwn(catalogue.zones, route.origin), routePath + '.origin', 'origem inexistente');
      nullableDate(route.checkedOn, routePath + '.checkedOn');
      check(typeof route.manualOnly === 'boolean', routePath + '.manualOnly', 'esperado booleano');
      check(Array.isArray(route.noServiceMonthDays) && route.noServiceMonthDays.every(monthDay), routePath + '.noServiceMonthDays', 'esperados dias MM-DD');
    }
    const coordinates = place.coordinates;
    check(coordinates === null || (Array.isArray(coordinates) && coordinates.length === 2
      && coordinates.every(Number.isFinite) && Math.abs(coordinates[0]) <= 90 && Math.abs(coordinates[1]) <= 180), path + '.coordinates', 'usa null ou [latitude, longitude] válidas');
    if (coordinates === null) {
      check(place.referenceType === null && place.coordinateSource === null, path + '.referenceType', 'sem coordenadas, tipo e fonte também devem ser null');
    } else {
      check(['reference', 'locality'].includes(place.referenceType), path + '.referenceType', 'indica o significado do ponto');
      check(url(place.coordinateSource), path + '.coordinateSource', 'indica a fonte das coordenadas');
      check(Array.isArray(place.sources) && place.sources.some(source => source?.url === place.coordinateSource), path + '.coordinateSource', 'a fonte das coordenadas deve pertencer à lista de fontes');
    }
    nullableDate(place.checkedOn, path + '.checkedOn');
    sources(place.sources, path + '.sources');
    check(url(place.source) && Array.isArray(place.sources) && place.sources.some(source => source?.url === place.source), path + '.source', 'a fonte principal deve pertencer à lista de fontes');
    check(place.opening === null || text(place.opening), path + '.opening', 'usa null ou texto de abertura');
    check(place.openingWarning === null || text(place.openingWarning), path + '.openingWarning', 'usa null ou texto de aviso');
    check(place.weekdays === null || (Array.isArray(place.weekdays) && place.weekdays.length > 0 && unique(place.weekdays)
      && place.weekdays.every(day => Number.isInteger(day) && day >= 0 && day <= 6)), path + '.weekdays', 'usa null ou dias únicos entre 0 e 6');
    check(Array.isArray(place.closedMonthDays) && place.closedMonthDays.every(monthDay), path + '.closedMonthDays', 'esperados dias MM-DD');
    check(place.paid === null || typeof place.paid === 'boolean', path + '.paid', 'usa null quando o preço é desconhecido');
    for (const key of ['suggested', 'rainOnly', 'featured', 'explore', 'trail']) check(typeof place[key] === 'boolean', path + '.' + key, 'esperado booleano');
    check(!place.rainOnly || !place.suggested, path + '.suggested', 'uma alternativa exclusiva para chuva não entra nas sugestões principais');
    for (const key of ['morning', 'afternoon']) {
      if (!place.rainOnly || Object.hasOwn(place, key)) check(text(place[key]), path + '.' + key, 'indica o texto da atividade');
    }
    check(Array.isArray(place.visitedSites) && place.visitedSites.every(text), path + '.visitedSites', 'esperada lista de locais visitados');
    check(place.rainAlternative === null || object(place.rainAlternative), path + '.rainAlternative', 'usa null ou alternativa para chuva');
    if (object(place.rainAlternative)) {
      const rain = place.rainAlternative;
      check(text(rain.site) && text(rain.description) && text(rain.linkLabel), path + '.rainAlternative', 'indica local, descrição e nome da ligação');
      check(Array.isArray(rain.names) && rain.names.length > 0 && rain.names.every(text), path + '.rainAlternative.names', 'indica os nomes usados nos textos');
    }
    if (place.photo !== null) photo(place.photo, path + '.photo');
    check(Array.isArray(place.gallery), path + '.gallery', 'esperada lista de fotografias');
    check(place.photo !== null || (Array.isArray(place.gallery) && place.gallery.length === 0), path + '.gallery', 'fotografias adicionais exigem fotografia principal');
    if (Array.isArray(place.gallery)) place.gallery.forEach((value, photoIndex) => photo(value, path + '.gallery[' + photoIndex + ']'));
    check(place.busOptions === null || Array.isArray(place.busOptions), path + '.busOptions', 'usa null ou uma lista de ligações');
    if (Array.isArray(place.busOptions)) place.busOptions.forEach((option, optionIndex) => bus(option, path + '.busOptions[' + optionIndex + ']'));
    check(place.trailDetails === null || object(place.trailDetails), path + '.trailDetails', 'usa null ou uma ficha de percurso');
    if (object(place.trailDetails)) validateTrail(place, path + '.trailDetails');
  }

  function validateTrail(place, path) {
    const trail = place.trailDetails;
    const listedSource = (value, key) => check(url(value) && Array.isArray(place.sources)
      && place.sources.some(source => source?.url === value), key, 'indica uma fonte HTTPS presente na ficha');
    const dated = (value, key) => {
      check(object(value), key, 'esperado objeto datado');
      if (!object(value)) return;
      check(date(value.checkedOn), key + '.checkedOn', 'indica a data real da consulta');
      listedSource(value.source, key + '.source');
    };
    check(place.trail === true, path, 'uma ficha de percurso exige trail: true');
    check(typeof trail.code === 'string' && /^PR \d+(?:\.\d+)?$/.test(trail.code), path + '.code', 'indica o código PR');
    for (const key of ['distanceOneWayKm', 'distanceTotalKm', 'durationMinutes']) {
      check(Number.isFinite(trail[key]) && trail[key] > 0, path + '.' + key, 'indica um valor publicado positivo');
    }
    check(trail.durationScope === null || ['one-way', 'round-trip'].includes(trail.durationScope), path + '.durationScope', 'usa null quando o âmbito da duração é desconhecido');
    for (const key of ['durationNote', 'start', 'end', 'returnDescription']) check(text(trail[key]), path + '.' + key, 'indica o texto publicado e as limitações');
    check(['easy', 'moderate', 'hard'].includes(trail.difficulty), path + '.difficulty', 'indica a dificuldade publicada');
    check(trail.transportNote === null || text(trail.transportNote), path + '.transportNote', 'usa null ou texto de limitações');
    listedSource(trail.characteristicsSource, path + '.characteristicsSource');
    dated(trail.status, path + '.status');
    if (object(trail.status)) {
      check(['open', 'closed', 'restricted'].includes(trail.status.state), path + '.status.state', 'indica o estado consultado');
      nullableDate(trail.status.sourceUpdatedOn, path + '.status.sourceUpdatedOn');
      check(trail.status.sourceUpdatedOn === null || trail.status.sourceUpdatedOn <= trail.status.checkedOn, path + '.status.sourceUpdatedOn', 'a atualização não pode ser posterior à consulta');
    }
    check(Array.isArray(trail.temporaryNotices), path + '.temporaryNotices', 'esperada lista de limitações datadas');
    if (Array.isArray(trail.temporaryNotices)) trail.temporaryNotices.forEach((notice, index) => {
      const key = path + '.temporaryNotices[' + index + ']';
      dated(notice, key);
      if (!object(notice)) return;
      check(['trail', 'road', 'transport'].includes(notice.kind), key + '.kind', 'indica o âmbito da limitação');
      check(text(notice.text), key + '.text', 'indica a limitação');
      for (const field of ['validOn', 'validUntil', 'sourceUpdatedOn']) nullableDate(notice[field], key + '.' + field);
      check(notice.validOn === null || notice.validUntil === null || notice.validUntil >= notice.validOn, key + '.validUntil', 'o fim não pode anteceder o início');
    });
    check(Array.isArray(trail.sourceDifferences), path + '.sourceDifferences', 'esperada lista de divergências');
    if (Array.isArray(trail.sourceDifferences)) trail.sourceDifferences.forEach((difference, index) => {
      const key = path + '.sourceDifferences[' + index + ']';
      check(object(difference), key, 'esperado objeto');
      if (!object(difference)) return;
      check(text(difference.text) && date(difference.checkedOn), key, 'indica a divergência e a data da consulta');
      check(Array.isArray(difference.sources) && difference.sources.length >= 2, key + '.sources', 'indica as fontes divergentes');
      if (Array.isArray(difference.sources)) difference.sources.forEach(source => listedSource(source, key + '.sources'));
    });
    dated(trail.reservation, path + '.reservation');
    if (object(trail.reservation)) {
      listedSource(trail.reservation.rulesSource, path + '.reservation.rulesSource');
      check(trail.reservation.availability === null, path + '.reservation.availability', 'a consulta não confirma disponibilidade');
    }
  }

  const ids = new Set();
  const sundayFields = new Set(['title', 'morning', 'afternoon', 'source', 'sources']);
  catalogue.places.forEach((place, index) => {
    const path = 'places[' + index + ']';
    validatePlace(place, path);
    if (!object(place)) return;
    check(!ids.has(place.id), path + '.id', 'identificador duplicado ' + place.id);
    ids.add(place.id);

    if (place.sunday == null) return;
    const sundayPath = path + '.sunday';
    check(object(place.sunday), sundayPath, 'usa null ou um objeto de substituições para domingo');
    if (!object(place.sunday)) return;
    for (const key of Object.keys(place.sunday)) {
      check(sundayFields.has(key), sundayPath + '.' + key, 'campo não permitido na variante de domingo');
    }
    // Validate the same shallow inheritance used by the itinerary generator.
    validatePlace({ ...place, ...place.sunday }, sundayPath);
  });
  return errors;
}

function auditTravelCatalogue(catalogue) {
  return {
    total: catalogue.places.length,
    withCoordinates: catalogue.places.filter(place => place.coordinates !== null).length,
    withConsultationDate: catalogue.places.filter(place => place.checkedOn !== null).length,
    pending: catalogue.places.flatMap(place => {
      const fields = ['coordinates', 'checkedOn', 'opening', 'paid'].filter(key => place[key] === null);
      return fields.length ? [{ id: place.id, fields }] : [];
    })
  };
}
