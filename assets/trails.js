'use strict';

// Research supplied on 2026-11-22. These are dated observations, not live states.
const trailResearchDate = '2026-11-22';
const trailStateSource = 'https://ifcn.madeira.gov.pt/pt/atividades-de-natureza/percursos-pedestres-recomendados/percursos-pedestres-recomendados.html';
const trailBookingSource = 'https://simplifica.madeira.gov.pt/services/78-82-259';
const trailBookingRules = 'https://ifcn.madeira.gov.pt/pt/atividades-de-natureza/percursos-pedestres-recomendados/faq-s-taxas-percursos-pedestres-classificados.html';
const trailBusNotices = 'https://siga.madeira.gov.pt/avisos';
const funchalTrailNotice = {
  kind: 'transport', validOn: '2026-11-22', sourceUpdatedOn: null,
  text: 'Em 22/11/2026, das 08:00 às 18:30 (Atlantic/Madeira), a SIGA anunciou alterações às paragens no Funchal devido ao Supermoto, nas redes Santana e Machico/Santa Cruz.',
  source: trailBusNotices
};

const trailPlaces = [
  {
    id: 'balcoes', title: 'Vereda dos Balcões e Ribeiro Frio', zone: 'ribeiro-frio', accessFrom: 'funchal',
    categories: ['levadas', 'natureza'], trail: true,
    morning: 'Percorre a Vereda dos Balcões desde o Ribeiro Frio até ao miradouro, após confirmar o estado e a reserva.',
    afternoon: 'Regressa pelo mesmo caminho ao Ribeiro Frio e confirma o transporte de regresso.',
    access: {
      withoutCar: null,
      withCar: { origin: 'funchal', mode: 'car', directions: 'Acesso ao Ribeiro Frio pela ER103. O regresso pedonal termina no mesmo ponto. Local de estacionamento, capacidade e tarifas por confirmar.' }
    },
    busOptions: [{
      name: '801 / 860 · CAM/SIGA',
      outbound: 'Desde o Funchal, consulta as viagens da 801 via Poiso com passagem na coluna «Ribeiro Frio». Algumas viagens usam o túnel do Porto da Cruz e não passam ali.',
      inbound: 'Consulta a coluna «Ribeiro Frio» no sentido do Funchal: 801 em dias úteis e 860 ao fim de semana. Confirma a viagem concreta de regresso.',
      timetable: 'O percurso entre a paragem e a entrada está por confirmar. A retoma dos trajetos habituais anunciada em 19/11/2026 não confirma uma partida específica.',
      sources: [{ label: 'CAM/SIGA · Rede Santana', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/44398B04-BC0E-4791-902D-7802101575ED.pdf' }]
    }],
    trailDetails: {
      code: 'PR 11', distanceOneWayKm: 1.5, distanceTotalKm: 3, durationMinutes: 90, durationScope: null,
      durationNote: 'Duração publicada. O âmbito relativamente à ida e volta não foi explicitado na pesquisa.',
      difficulty: 'easy', start: 'ER103, Ribeiro Frio', end: 'Miradouro dos Balcões',
      returnDescription: 'Percurso linear, com regresso pelo mesmo caminho até ao Ribeiro Frio.',
      temporaryNotices: [
        { kind: 'road', validOn: null, sourceUpdatedOn: '2026-11-19', text: 'A CAM anunciou em 19/11/2026 a reabertura do troço Poiso–Ribeiro Frio e a retoma dos trajetos habituais. Confirma os avisos e a partida pretendida.', source: trailBusNotices },
        funchalTrailNotice
      ],
      sourceDifferences: []
    },
    sources: [{ label: 'Visit Madeira · PR 11', url: 'https://visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-11-vereda-dos-balcoes/' }]
  },
  {
    id: 'levada-25-fontes', title: 'PR 6 · Levada das 25 Fontes', zone: 'rabacal', accessFrom: 'funchal',
    categories: ['levadas', 'natureza'], trail: true, explore: true, suggested: false,
    morning: 'Conhece a Levada das 25 Fontes a partir do Rabaçal, após confirmar a circulação, a reserva e a ida e volta.',
    afternoon: 'Regressa ao Rabaçal pelo bypass indicado pelo IFCN e respeita a circulação controlada.',
    access: {
      withoutCar: null,
      withCar: { origin: 'funchal', mode: 'car', directions: 'O acesso publicado é Rabaçal, ER105. A aproximação rodoviária completa não foi validada. Estacionamento, transporte local, horários e preços por confirmar.' }
    },
    busOptions: [],
    trailDetails: {
      code: 'PR 6', distanceOneWayKm: 4.3, distanceTotalKm: 8.6, durationMinutes: 180, durationScope: null,
      durationNote: 'A ficha não esclarece se as 3h00 abrangem os 8,6 km de ida e volta. O tempo total permanece por confirmar.',
      difficulty: 'moderate', start: 'Rabaçal, ER105', end: '25 Fontes',
      returnDescription: 'Ida e volta ao Rabaçal, com regresso parcialmente diferente pelo bypass indicado pelo IFCN.',
      transportNote: 'Não foi confirmada uma ligação regular de autocarro até ao início. Transporte contratado exige entrega e recolha acordadas; fornecedores, horários, preços e disponibilidade por confirmar.',
      temporaryNotices: [
        { kind: 'trail', validOn: null, sourceUpdatedOn: '2026-11-18', text: 'Na consulta, o IFCN indicava ida pela levada e regresso pelo bypass, em circulação controlada.', source: trailStateSource },
        { kind: 'road', validOn: null, sourceUpdatedOn: '2026-11-18', text: 'A informação regional consultada indicava a ER105 encerrada entre a Encumeada e o Paul da Serra, no Lombo do Mouro. A aproximação pela Encumeada fica por confirmar; uma alternativa rodoviária completa não foi validada.', source: 'https://www.madeira.gov.pt/drprgop/pesquisar/ctl/ReadInformcao/mid/3186/InformacaoId/136562/UnidadeOrganicaId/52/LiveSearch/Informa%C3%A7%C3%A3o%20utentes' }
      ],
      sourceDifferences: [{ text: 'O Visit Madeira indicava circulação temporária nos dois sentidos. A listagem do IFCN indicava regresso pelo bypass. Usa a indicação do IFCN como referência e reconfirma antes da caminhada.', sources: [trailStateSource, 'https://www.visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-6-levada-das-25-fontes/'] }]
    },
    sources: [{ label: 'Visit Madeira · PR 6', url: 'https://www.visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-6-levada-das-25-fontes/' }]
  },
  {
    id: 'ponta-sao-lourenco', title: 'PR 8 · Vereda da Ponta de São Lourenço', zone: 'machico', accessFrom: 'funchal',
    categories: ['levadas', 'natureza'], trail: true, explore: true, suggested: false,
    morning: 'Percorre a Vereda da Ponta de São Lourenço a partir da Baía d’Abra, após confirmar o estado, a reserva e os transportes.',
    afternoon: 'Regressa à Baía d’Abra, respeitando os desvios sinalizados e a viagem de regresso reconfirmada.',
    access: {
      withoutCar: { origin: 'funchal', origins: ['funchal', 'machico'], mode: 'bus', manualOnly: true, directions: 'A 702, antiga 113, publica ligações Funchal/Machico–Caniçal–Baía d’Abra. Confirma a coluna «Baía d’Abra» nos dois sentidos; algumas viagens terminam no Caniçal e outras incluem transbordo.' },
      withCar: { origin: 'funchal', mode: 'car', directions: 'O destino rodoviário publicado é Baía d’Abra. Regressa a pé ao mesmo local. Condições do estacionamento, capacidade e tarifas por confirmar.' }
    },
    busOptions: [{
      name: '702 · CAM · Baía d’Abra', origins: ['funchal', 'machico'],
      outbound: 'Desde {origin}, consulta a ligação da 702 na coluna «Baía d’Abra». Confirma a paragem de embarque, se a viagem chega ao início e se inclui transbordo.',
      inbound: 'Desde Baía d’Abra, confirma a ligação de regresso a {origin}. Há tabelas diferentes para dias úteis, sábados e domingos/feriados.',
      timetable: 'O PDF conserva um calendário escolar de 2024. Existe um calendário CAM 2026/2027 separado. As horas adequadas à visita e a ida e volta devem ser reconfirmadas.',
      sources: [
        { label: 'CAM/SIGA · 702 · Baía d’Abra', url: 'https://siga.madeira.gov.pt/horarios/4007' },
        { label: 'Calendário CAM 2026/2027', url: 'https://siga.madeira.gov.pt/noticias/show/2082' }
      ]
    }],
    trailDetails: {
      code: 'PR 8', distanceOneWayKm: 4, distanceTotalKm: 8, durationMinutes: 150, durationScope: null,
      durationNote: 'A fonte não esclarece se as 2h30 abrangem os 8 km completos. O tempo total de ida e regresso está por confirmar.',
      difficulty: 'moderate', start: 'Baía d’Abra', end: 'Casa do Sardinha (Visit Madeira) / Cais do Sardinha (IFCN)',
      returnDescription: 'Percurso linear, com regresso à Baía d’Abra.',
      transportNote: 'A ligação publicada conserva um calendário escolar de 2024. Reconfirma as horas concretas e a ida e volta antes de organizar a visita.',
      temporaryNotices: [
        { kind: 'trail', validOn: null, sourceUpdatedOn: null, text: 'O Visit Madeira assinalava pequenos desvios temporários sinalizados. A extensão adicional e a data de fim ficaram por confirmar.', source: 'https://www.visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-8-vereda-da-ponta-de-sao-lourenco/' },
        funchalTrailNotice
      ],
      sourceDifferences: [{ text: 'O Visit Madeira identifica o fim da ida como Casa do Sardinha; a listagem do IFCN usa Cais do Sardinha. As duas designações são conservadas na ficha.', sources: [trailStateSource, 'https://www.visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-8-vereda-da-ponta-de-sao-lourenco/'] }]
    },
    sources: [{ label: 'Visit Madeira · PR 8', url: 'https://www.visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-8-vereda-da-ponta-de-sao-lourenco/' }]
  }
].map(place => {
  const source = place.sources[0].url;
  const busOptions = place.busOptions.map(option => ({ ...option, checkedOn: trailResearchDate,
    sources: [...option.sources, { label: 'Avisos SIGA', url: trailBusNotices }].map(item => ({ ...item, checkedOn: trailResearchDate })) }));
  const sources = [...place.sources, { label: 'IFCN · Estado consultado', url: trailStateSource },
    { label: 'SIMplifica · Reservas', url: trailBookingSource }, { label: 'IFCN · Reserva e taxas', url: trailBookingRules },
    ...busOptions.flatMap(option => option.sources),
    ...place.trailDetails.temporaryNotices.map(notice => ({ label: 'Fonte da limitação', url: notice.source }))];
  return { ...place, source, checkedOn: trailResearchDate, busOptions,
    sources: sources.filter((item, index) => sources.findIndex(other => other.url === item.url) === index)
      .map(item => ({ ...item, checkedOn: trailResearchDate })),
    trailDetails: { ...place.trailDetails, transportNote: place.trailDetails.transportNote ?? null, characteristicsSource: source,
      status: { state: 'open', checkedOn: trailResearchDate, sourceUpdatedOn: '2026-11-18', source: trailStateSource },
      temporaryNotices: place.trailDetails.temporaryNotices.map(notice => ({ ...notice, checkedOn: trailResearchDate, validUntil: null })),
      sourceDifferences: place.trailDetails.sourceDifferences.map(difference => ({ ...difference, checkedOn: trailResearchDate })),
      reservation: { source: trailBookingSource, rulesSource: trailBookingRules, checkedOn: trailResearchDate, availability: null }
    }
  };
});
