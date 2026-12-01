'use strict';

const transportSites = {
  bus: 'https://siga.madeira.gov.pt/horarios',
  cable: 'https://madeiracablecar.com/como-chegar/',
  trails: 'https://ifcn.madeira.gov.pt/pt/atividades-de-natureza/percursos-pedestres-recomendados/percursos-pedestres-recomendados.html',
  booking: 'https://simplifica.madeira.gov.pt/services/78-82-259'
};

const busFromFunchal = {
  camara: [
    {
      name: '001 · Horários do Funchal',
      outbound: 'Embarca na Avenida do Mar, EEM (11), e sai na Ponta da Laranjeira (871). Da paragem ao centro de Câmara de Lobos são cerca de 1 km a pé.',
      inbound: 'Apanha a 001 na Ponta da Laranjeira no sentido Centro. Escolhe uma viagem que passe pela Avenida do Mar, EEM (11). As ligações diretas ao Monte estão assinaladas no PDF e saltam essa paragem.',
      timetable: 'Consulta o quadro para dias úteis, sábados ou domingos e feriados, conforme a data da visita.',
      checkedOn: '2026-11-14',
      sources: [
        { label: 'Horário e mapa da 001', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/BD5AE3DD-8974-49CD-853F-13BDA258230F.pdf' },
        { label: 'Percurso a pé indicado pelo operador', url: 'https://www.horariosdofunchal.pt/index.php/a-visitar?poi_id=71' }
      ]
    },
    {
      name: '237 · SIGA Rodoeste (alternativa)',
      outbound: 'Procura a 237, Funchal–Estreito via Covão, e escolhe uma viagem marcada com a), que passa pelo centro de Câmara de Lobos. A paragem exata de embarque no Funchal está por confirmar.',
      inbound: 'Usa a Cabine de Câmara de Lobos como referência para regressar ao Funchal. A hora de passagem na Cabine está por confirmar.',
      timetable: 'Há menos opções ao fim de semana. O calendário Rodoeste indica ausência de serviço a 25/12/2026. Confirma as partidas para a data da visita.',
      checkedOn: '2026-11-14',
      sources: [
        { label: 'Horário da 237', url: 'https://siga.madeira.gov.pt/horarios/2016' },
        { label: 'Paragem da Cabine', url: 'https://www.rodoeste.com.pt/assets/front/pdf/schedules/locality/CAMARA%20DE%20LOBOS.pdf' },
        { label: 'Calendário Rodoeste', url: 'https://siga.madeira.gov.pt/noticias/show/2080' }
      ]
    }
  ],
  machico: [
    {
      name: '702 · CAM',
      outbound: 'Embarca no Edifício 2000, na Avenida Calouste Gulbenkian, e sai na Estação de Camionagem de Machico, na Rua 9 de Outubro de 1903.',
      inbound: 'Embarca na mesma estação e escolhe uma viagem com chegada indicada na coluna «Funchal». O aviso da CAM identifica a Avenida do Mar e o Edifício 2000 no regresso. As paragens intermédias dependem da variante e estão por confirmar.',
      timetable: 'O PDF tem quadros para dias úteis, sábados e domingos e feriados. Há menos partidas no quadro de domingos e feriados. Confirma as partidas para a data da visita no horário, no calendário e nos avisos da CAM.',
      checkedOn: '2026-11-14',
      sources: [
        { label: 'Horário da 702', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/sam_113.pdf' },
        { label: 'Paragens no Funchal', url: 'https://siga.madeira.gov.pt/avisos/show/6051' },
        { label: 'Estação de Machico no itinerário', url: 'https://siga.madeira.gov.pt/avisos/show/6071' },
        { label: 'Calendário CAM', url: 'https://siga.madeira.gov.pt/noticias/show/2082' },
        { label: 'Avisos SIGA em vigor', url: 'https://siga.madeira.gov.pt/avisos' }
      ]
    }
  ]
};

const zones = {
  funchal: 'Funchal',
  camara: 'Câmara de Lobos',
  machico: 'Machico',
  'ribeiro-frio': 'Ribeiro Frio',
  rabacal: 'Rabaçal',
  'porto-moniz': 'Porto Moniz',
  'sao-vicente': 'São Vicente',
  santana: 'Santana',
  'ribeira-brava': 'Ribeira Brava',
  'ponta-do-sol': 'Ponta do Sol',
  calheta: 'Calheta',
  'santa-cruz': 'Santa Cruz'
};

const interestNames = {
  natureza: 'Natureza',
  cultura: 'Cultura',
  gastronomia: 'Gastronomia',
  mar: 'Mar e praias',
  levadas: 'Levadas e trilhos'
};

// Regions belong to the data contract and are shared by every consumer.
const zoneRegions = {
  funchal: 'south', camara: 'south', machico: 'east', 'ribeiro-frio': 'north', rabacal: 'west',
  'porto-moniz': 'north', 'sao-vicente': 'north', santana: 'north',
  'ribeira-brava': 'west', 'ponta-do-sol': 'west', calheta: 'west', 'santa-cruz': 'east'
};

// As indicações de acesso partem da zona do local ou da zona de referência em accessFrom.
// visitedSites identifica locais visitados. names inclui os nomes usados no texto do roteiro.
const places = [
  {
    id: 'zona-velha',
    title: 'Zona Velha e Mercado dos Lavradores', zone: 'funchal',
    categories: ['cultura', 'gastronomia'],
    morning: 'Começa no Mercado dos Lavradores e percorre a Rua de Santa Maria.',
    afternoon: 'Passa pelo Forte de São Tiago e termina com um passeio junto à marina.',
    access: {
      withoutCar: { mode: 'walk', directions: 'A pé a partir do centro do Funchal, pelo Largo dos Lavradores.' },
      withCar: { mode: 'walk', directions: 'A pé a partir do centro do Funchal, pelo Largo dos Lavradores.' }
    },
    source: 'https://www.visitmadeira.com/pt/o-que-fazer/apaixonados-por-cultura/patrimonio/monumentos-e-arquitetura/mercado-dos-lavradores/',
    sunday: {
      title: 'Zona Velha e frente marítima',
      morning: 'Percorre a Rua de Santa Maria e o Jardim do Almirante Reis. O Mercado dos Lavradores encerra ao domingo.'
    }
  },
  {
    id: 'monte',
    title: 'Monte e Jardim Tropical', zone: 'funchal',
    photo: {
      src: 'assets/photos/monte-jardim-camaradelobos.jpg', width: 1600, height: 900,
      alt: 'Vegetação, caminhos e pontes nos jardins do Monte Palace Madeira.',
      author: 'CamaraDeLobos', profile: 'https://commons.wikimedia.org/wiki/User:CamaraDeLobos',
      sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Monte_Palace_Tropical_Garden_08_2026.jpg',
      license: 'https://creativecommons.org/licenses/by/4.0/', licenseLabel: 'CC BY 4.0',
      presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    gallery: [{
      src: 'assets/photos/monte-lago-muffinn.jpg', width: 1600, height: 1066,
      alt: 'Lago e cascata nos jardins do Monte Palace Madeira.',
      author: 'muffinn', profile: 'https://www.flickr.com/people/26445715@N00',
      sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Madeira_-_Monte_Palace_(33365132521).jpg',
      license: 'https://creativecommons.org/licenses/by/2.0/', licenseLabel: 'CC BY 2.0',
      presentationNote: 'Recorte', checkedOn: '2026-11-18'
    }],
    featured: true,
    categories: ['natureza', 'cultura'],
    morning: 'Sobe ao Monte e percorre os jardins do Monte Palace Madeira.',
    afternoon: 'Vê o largo da Igreja de Nossa Senhora do Monte antes de descer à cidade.',
    access: {
      withoutCar: { mode: 'cable', directions: 'Apanha o teleférico junto ao Jardim do Almirante Reis e desce na mesma linha. Também podes consultar os autocarros para o Monte.' },
      withCar: { mode: 'car', directions: 'Segue de carro do centro do Funchal até ao Monte e procura estacionamento na zona do jardim.' }
    },
    source: 'https://www.montepalace.com/visita/'
  },
  {
    id: 'camara-lobos',
    title: 'Baía de Câmara de Lobos', zone: 'camara',
    photo: {
      src: 'assets/photos/camara-piotr-musiol.jpg', width: 960, height: 638,
      author: 'Piotr Musioł', profile: 'https://unsplash.com/@szamanm', sourceLabel: 'Unsplash',
      page: 'https://unsplash.com/photos/green-and-yellow-boat-on-body-of-water-during-daytime-EIYYMqFHatE',
      license: 'https://unsplash.com/license', checkedOn: '2026-11-18'
    },
    gallery: [{
      src: 'assets/photos/camara-porto-asurnipal.jpg', width: 1600, height: 1200,
      alt: 'Barcos de pesca e casario junto à baía de Câmara de Lobos.',
      author: 'Asurnipal', profile: 'https://commons.wikimedia.org/wiki/User:Asurnipal',
      sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Madeira-Camara_de_Lobos-harbour-02ASD.jpg',
      license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseLabel: 'CC BY-SA 4.0',
      presentationNote: 'Recorte', checkedOn: '2026-11-18'
    }],
    featured: true,
    categories: ['mar', 'gastronomia'],
    morning: 'Passeia à volta da baía e descobre os barcos de pesca junto ao cais.',
    afternoon: 'Almoça pela vila e percorre um troço da promenade junto ao mar.',
    access: {
      withoutCar: { mode: 'walk', directions: 'No centro de Câmara de Lobos, segue a pé até à baía. Faz a promenade e volta pelo mesmo caminho.' },
      withCar: { mode: 'walk', directions: 'No centro de Câmara de Lobos, segue a pé até à baía. Faz a promenade e volta pelo mesmo caminho.' }
    },
    source: 'https://www.visitmadeira.com/pt/onde-ir/madeira/pontos-de-interesse-em-camara-de-lobos/'
  },
  {
    id: 'machico',
    title: 'Baía e centro de Machico', zone: 'machico',
    categories: ['mar', 'cultura'],
    morning: 'Começa junto ao Forte de Nossa Senhora do Amparo e segue para a baía.',
    afternoon: 'Passeia pela marginal até à Praia da Banda d’Além.',
    access: {
      withoutCar: { mode: 'walk', directions: 'A partir do centro de Machico, faz todo o percurso a pé até à praia.' },
      withCar: { mode: 'walk', directions: 'A partir do centro de Machico, faz todo o percurso a pé até à praia.' }
    },
    source: 'https://www.visitmadeira.com/pt/onde-ir/madeira/pontos-de-interesse-em-machico/'
  },
  {
    id: 'atelier-vicentes',
    title: 'Arte e fotografia no Funchal', zone: 'funchal',
    categories: ['cultura'],
    weekdays: [2, 3, 4, 5, 6],
    visitedSites: ['atelier-vicentes'],
    rainAlternative: {
      site: 'atelier-vicentes',
      names: ['Atelier Vicente’s', 'Atelier Vicentes', 'Museu de Fotografia da Madeira'],
      description: 'Visita o Museu de Fotografia da Madeira – Atelier Vicente’s e faz uma pausa numa pastelaria da baixa.',
      linkLabel: 'Horários do museu'
    },
    morning: 'Explora o antigo estúdio do Museu de Fotografia da Madeira – Atelier Vicente’s.',
    afternoon: 'Passeia pela Avenida Arriaga e pelo Jardim Municipal.',
    access: {
      withoutCar: { mode: 'walk', directions: 'A pé pela Rua da Carreira e pela Avenida Arriaga, no centro da cidade.' },
      withCar: { mode: 'walk', directions: 'A pé pela Rua da Carreira e pela Avenida Arriaga, no centro da cidade.' }
    },
    source: 'https://cultura.madeira.gov.pt/museu-de-fotografia-da-madeira-atelier-vicente-s'
  },
  {
    id: 'lido',
    title: 'Lido e Praia Formosa', zone: 'funchal',
    categories: ['mar', 'natureza'],
    morning: 'Segue até à zona do Lido e passeia pela frente marítima.',
    afternoon: 'Apanha um autocarro para a Praia Formosa e regressa ao centro de autocarro.',
    access: {
      withoutCar: { mode: 'bus', directions: 'Consulta o SIGA para as ligações do centro do Funchal ao Lido e à Praia Formosa, incluindo o regresso.' },
      withCar: { mode: 'car', directions: 'Segue para o Lido e depois para a Praia Formosa de carro. Faz cada passeio a pé a partir do estacionamento.', afternoon: 'Segue de carro até à Praia Formosa e passeia junto à praia.' }
    },
    source: 'https://siga.madeira.gov.pt/horarios'
  },
  {
    id: 'sabores',
    title: 'Sabores do centro do Funchal', zone: 'funchal',
    categories: ['gastronomia'],
    morning: 'Procura uma padaria no centro para experimentar uma especialidade regional.',
    afternoon: 'Faz um almoço madeirense na baixa e passa pelo Jardim Municipal.',
    access: {
      withoutCar: { mode: 'walk', directions: 'Faz o percurso a pé, entre a Avenida Arriaga e as ruas pedonais da baixa.' },
      withCar: { mode: 'walk', directions: 'Faz o percurso a pé, entre a Avenida Arriaga e as ruas pedonais da baixa.' }
    },
    source: 'https://visitmadeira.com/pt/o-que-fazer/apreciadores-de-gastronomia-e-vinho/'
  },
  {
    id: 'balcoes',
    title: 'Vereda dos Balcões e Ribeiro Frio', zone: 'ribeiro-frio', accessFrom: 'funchal',
    photo: {
      src: 'assets/photos/balcoes-sofia-vila-flor.jpg', width: 960, height: 1281,
      author: 'Sofia Vila Flor', profile: 'https://unsplash.com/@sofiavilaflor', sourceLabel: 'Unsplash',
      page: 'https://unsplash.com/photos/a-view-of-the-mountains-and-valleys-from-the-top-of-a-hill-3PtSy7_WGqY',
      license: 'https://unsplash.com/license', checkedOn: '2026-11-18'
    },
    gallery: [{
      src: 'assets/photos/balcoes-vale-ximonic.jpg', width: 1600, height: 931,
      alt: 'Montanhas e vale verde vistos do miradouro dos Balcões.',
      author: 'Ximonic (Simo Räsänen)', profile: 'https://commons.wikimedia.org/wiki/User:Ximonic',
      sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Nogueira_valley_view_from_Balc%C3%B5es,_S%C3%A3o_Roque_do_Faial,_Santana,_Madeira,_2023_May.jpg',
      license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseLabel: 'CC BY-SA 4.0',
      presentationNote: 'Recorte', checkedOn: '2026-11-18'
    }],
    featured: true,
    categories: ['levadas', 'natureza'], trail: true,
    morning: 'Visita o Ribeiro Frio e, se o PR 11 estiver aberto e a reserva estiver confirmada quando exigida, faz a Vereda dos Balcões.',
    afternoon: 'Regressa pelo mesmo caminho e faz uma pausa no Ribeiro Frio.',
    access: {
      withoutCar: null,
      withCar: { mode: 'car', directions: 'Segue de carro pela ER103 até ao início do percurso no Ribeiro Frio. A caminhada é feita a pé.' }
    },
    source: 'https://visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/atividades/caminhadas/pr-11-vereda-dos-balcoes/'
  },
  {
    id: 'cabo-girao',
    title: 'Miradouro do Cabo Girão', zone: 'camara',
    categories: ['natureza', 'mar'],
    morning: 'Sobe ao miradouro do Cabo Girão para ver a costa sul do alto da falésia.',
    afternoon: 'Desce até ao centro de Câmara de Lobos e passeia pela baía.',
    access: {
      withoutCar: null,
      withCar: { mode: 'car', directions: 'Usa o carro para subir ao miradouro e para descer ao centro de Câmara de Lobos.' }
    },
    source: 'https://www.visitmadeira.com/pt/o-que-fazer/exploradores-da-natureza/miradouros/'
  },
  {
    id: 'se-funchal',
    title: 'Sé do Funchal e Jardim Municipal', zone: 'funchal',
    categories: ['cultura', 'natureza'],
    visitedSites: ['se-do-funchal'],
    rainAlternative: {
      site: 'se-do-funchal',
      names: ['Sé', 'Catedral do Funchal'],
      description: 'Visita o interior da Sé do Funchal e faz uma pausa numa pastelaria da baixa.',
      linkLabel: 'Horários da Sé'
    },
    morning: 'Passa pela Sé e explora a Praça do Município e as ruas antigas da baixa.',
    afternoon: 'Faz uma pausa no Jardim Municipal e passeia pela Avenida Arriaga.',
    access: {
      withoutCar: { mode: 'walk', directions: 'Faz todo o percurso a pé a partir do centro do Funchal.' },
      withCar: { mode: 'walk', directions: 'Faz todo o percurso a pé a partir do centro do Funchal.' }
    },
    source: 'https://visitmadeira.com/pt/o-que-fazer/apaixonados-por-cultura/patrimonio/monumentos-e-arquitetura/se-do-funchal/'
  },
  {
    id: 'quinta-cruzes',
    zone: 'funchal', rainOnly: true,
    title: 'Museu da Quinta das Cruzes', categories: ['cultura'],
    weekdays: [2, 3, 4, 5, 6],
    rainAlternative: {
      site: 'quinta-das-cruzes',
      names: ['Quinta das Cruzes'],
      description: 'Visita as salas do Museu da Quinta das Cruzes, na Calçada do Pico, e explora a coleção de artes decorativas.',
      linkLabel: 'Horários do Museu da Quinta das Cruzes'
    },
    access: {
      withoutCar: { mode: 'walk', directions: 'Segue a pé desde o centro do Funchal até à Calçada do Pico, n.º 1.' },
      withCar: { mode: 'walk', directions: 'Segue a pé desde o centro do Funchal até à Calçada do Pico, n.º 1.' }
    },
    source: 'https://cultura.madeira.gov.pt/museu-quinta-das-cruzes'
  }
];

const travelCatalogue = createTravelCatalogue({
  zones,
  zoneRegions,
  categories: interestNames,
  places: [
    ...places.map(place => ({ ...place, ...trailPlaces.find(trail => trail.id === place.id), kind: place.rainOnly ? 'place' : 'activity', suggested: !place.rainOnly })),
    ...researchedPlaces.map(place => ({ ...place, kind: 'place' })),
    ...trailPlaces.filter(place => place.id !== 'balcoes').map(place => ({ ...place, kind: 'place', suggested: false }))
  ],
  transportSites,
  busFromFunchal
});
