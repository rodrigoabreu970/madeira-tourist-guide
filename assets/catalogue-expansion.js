'use strict';

// Research supplied and checked on 2026-11-18; this is a local snapshot, not live data.
const catalogueResearchDate = '2026-11-18';
const researchedPlaces = [
  {
    id: 'piscinas-porto-moniz', title: 'Piscinas Naturais do Porto Moniz', zone: 'porto-moniz',
    photo: {
      src: 'assets/photos/porto-moniz-bex-walton.jpg', width: 1600, height: 1200,
      alt: 'Piscinas e rochas vulcânicas no complexo do Porto Moniz.',
      author: 'Bex Walton', profile: 'https://www.flickr.com/photos/bexwalton/', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Beautiful_natural_swimming_pools_at_Porto_Moniz_(52893162830).jpg',
      license: 'https://creativecommons.org/licenses/by/2.0/', licenseLabel: 'CC BY 2.0', presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    categories: ['mar', 'natureza'], coordinates: [32.868721, -17.170657], referenceType: 'reference', paid: true,
    description: 'Piscinas de rocha vulcânica com água do mar renovada naturalmente e infraestruturas de apoio aos banhistas.',
    opening: 'Todo o ano: 09:00–17:00 no inverno e 09:00–19:00 no verão. Mudança de horário e encerramentos temporários por confirmar.',
    car: 'Desde o Funchal, segue pelo eixo Ribeira Brava–São Vicente–Porto Moniz. Há estacionamento no complexo; condições e preço por confirmar.',
    bus: {
      name: '340 / 341 · SIGA Rodoeste',
      outbound: '340: Funchal → Porto Moniz. O horário publicado apresenta ida diária.',
      inbound: '341: Porto Moniz → Funchal. Partida publicada às 17:00 nos dias úteis e às 17:30 aos sábados, domingos e feriados.',
      timetable: 'Antiga carreira 139. Não há serviço a 25 de dezembro. Confirma a partida para a data da visita.',
      noServiceMonthDays: ['12-25']
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-norte/porto-moniz/piscinas-naturais-do-porto-moniz' },
      { label: 'Câmara Municipal do Porto Moniz', url: 'https://www.portomoniz.pt/pt/visitantes/pontos-de-interesse/praias' },
      { label: 'SIGA · 340/341', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/A7986371-1A86-40CF-BD74-2B02A9B7BC6E.pdf' }
    ]
  },
  {
    id: 'ponta-delgada', title: 'Ponta Delgada', zone: 'sao-vicente',
    photo: {
      src: 'assets/photos/ponta-delgada-justinramahlo.jpg', width: 1600, height: 1200,
      alt: 'Vista da localidade de Ponta Delgada, na Madeira.',
      author: 'Justinramahlo', profile: 'https://en.wikipedia.org/wiki/User:Justinramahlo', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Ponta_Delgada,_S%C3%A3o_Vicente,_Madeira_Island.jpg',
      license: 'https://commons.wikimedia.org/wiki/File:Ponta_Delgada,_S%C3%A3o_Vicente,_Madeira_Island.jpg#Licensing', licenseLabel: 'Domínio público', presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    categories: ['natureza', 'cultura'], coordinates: [32.828597, -16.985829], referenceType: 'locality',
    description: 'Localidade costeira de encostas verdes e terrenos cultivados, com património tradicional e uma ligação histórica ao mar.',
    opening: 'Visita aos exteriores da localidade, sem horário geral publicado. Casa-museu, igreja e complexo balnear exigem confirmação separada.',
    car: 'Desde o Funchal, segue por Ribeira Brava e São Vicente até Ponta Delgada. Estacionamento junto ao ponto de referência por confirmar.',
    bus: {
      name: 'Antiga 6 · SIGA Rodoeste',
      outbound: 'O horário da antiga carreira 6 confirma passagem em Ponta Delgada no sentido de ida desde o Funchal.',
      inbound: 'O mesmo documento confirma passagem no sentido de regresso ao Funchal. A correspondência de cada partida com a nova numeração está por confirmar.',
      timetable: 'A SIGA distribui a antiga 6 por várias linhas, incluindo 304/305 e 310/311. Há diferenças entre dias úteis, período escolar e fins de semana.',
      warning: 'Ponta Delgada: a correspondência das partidas com os números atuais está por confirmar. Consulta o horário da antiga 6 e confirma a viagem com o operador.',
      manualOnly: true
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-norte/sao-vicente/ponta-delgada/' },
      { label: 'SIGA · 6', url: 'https://siga.madeira.gov.pt/horarios/2004' },
      { label: 'SIGA · 6 · PDF', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/rod_6.pdf' }
    ]
  },
  {
    id: 'casas-santana', title: 'Núcleo de Casas Típicas de Santana', zone: 'santana',
    photo: {
      src: 'assets/photos/santana-simo-rasanen.jpg', width: 1600, height: 1066,
      alt: 'Casas de colmo no Núcleo de Casas Típicas de Santana.',
      author: 'Simo Räsänen', profile: 'https://commons.wikimedia.org/wiki/User:Ximonic', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Casas_de_Santana_traditional_houses_in_Santana,_Madeira,_2023_May.jpg',
      license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseLabel: 'CC BY-SA 4.0', presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    categories: ['cultura'], coordinates: [32.805662, -16.882589], referenceType: 'reference',
    description: 'Casas tradicionais com coberturas de colmo, preservadas como testemunho da arquitetura local e adaptadas à venda de produtos regionais.',
    opening: 'Distingue a visita aos exteriores da entrada nas casas. Horários dos interiores, lojas e condições de entrada por confirmar.',
    car: 'Desde o Funchal, segue por Machico e Faial até ao centro de Santana, junto à Câmara Municipal. Estacionamento dedicado ao núcleo por confirmar.',
    bus: {
      name: '801 · CAM',
      outbound: '801: Funchal → Santana, antiga 56. Consulta a viagem de ida no horário oficial.',
      inbound: 'Consulta a ligação Santana → Funchal e confirma a partida para o dia da visita.',
      timetable: 'Há tabelas distintas para dias úteis, sábados e domingos e feriados.'
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-norte/santana/casas-de-santana' },
      { label: 'Câmara Municipal de Santana', url: 'https://www.cm-santana.com/visitar/o-que-fazer/patrimonio-e-cultura' },
      { label: 'SIGA · 801', url: 'https://siga.madeira.gov.pt/horarios/5000' }
    ]
  },
  {
    id: 'museu-etnografico', title: 'Museu Etnográfico da Madeira', zone: 'ribeira-brava',
    photo: {
      src: 'assets/photos/museu-etnografico-paulo-sp.jpg', width: 1600, height: 1200,
      alt: 'Exposição de uma mercearia tradicional no Museu Etnográfico da Madeira.',
      author: 'Paulo SP/ Wikimedia', profile: 'https://commons.wikimedia.org/wiki/User:DarwIn', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Museu_Etnogr%C3%A1fico_da_Madeira,_Ribeira_Brava,_Madeira_-_2023-01-14_-_DSC00101.jpg',
      license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseLabel: 'CC BY-SA 4.0', presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    categories: ['cultura'], coordinates: [32.673011, -17.063466], referenceType: 'reference', paid: true,
    weekdays: [2, 3, 4, 5, 6], closedMonthDays: ['06-29'],
    description: 'Museu num antigo engenho, com coleções sobre atividades produtivas, transportes, vida doméstica e comércio tradicional madeirense.',
    opening: 'Terça a sexta: 09:30–17:00. Sábado: 10:00–12:30 e 13:30–17:30. Encerra aos domingos, segundas e feriados, incluindo 29 de junho.',
    openingWarning: 'O Museu Etnográfico encerra também em feriados. Confirma se a data da visita é feriado antes de sair.',
    car: 'Desde o Funchal, segue pela via rápida até à Ribeira Brava e à Rua de São Francisco, n.º 24. Estacionamento próprio por confirmar.',
    bus: {
      name: '200 · SIGA Rodoeste',
      outbound: '200: Funchal → Ribeira Brava pela via rápida, antiga 7.',
      inbound: '200: Ribeira Brava → Funchal. Confirma a partida para a data da visita.',
      timetable: 'Há tabelas distintas para dias úteis, sábados e domingos e feriados.'
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-oeste/ribeira-brava/museu-etnografico-da-madeira/' },
      { label: 'Direção Regional da Cultura', url: 'https://cultura.madeira.gov.pt/index.php/museu-etnografico-da-madeira' },
      { label: 'SIGA · 200', url: 'https://siga.madeira.gov.pt/horarios/2006' }
    ]
  },
  {
    id: 'praia-ponta-sol', title: 'Praia da Ponta do Sol', zone: 'ponta-do-sol',
    photo: {
      src: 'assets/photos/ponta-sol-herbert-wie.jpg', width: 1600, height: 1066,
      alt: 'Praia de calhau e frente marítima da Ponta do Sol.',
      author: 'Herbert wie', profile: 'https://meta.wikimedia.org/wiki/Special:CentralAuth/Herbert%20wie', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:0_Panorama_view_Ponta_do_Sol_Madeira.jpg',
      license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseLabel: 'CC BY-SA 4.0', presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    categories: ['mar'], coordinates: [32.679817, -17.104915], referenceType: 'reference',
    description: 'Praia de calhau rolado com cerca de 160 metros, numa pequena enseada entre as escarpas da vila.',
    opening: 'Sem horário geral publicado. Horários, época de funcionamento e vigilância dos serviços de apoio por confirmar.',
    car: 'Desde o Funchal, segue por Ribeira Brava até à Ponta do Sol. Há estacionamento nas imediações; preço e disponibilidade por confirmar.',
    bus: {
      name: '380 / 381 · SIGA Rodoeste',
      outbound: '380: Funchal → Ponta do Sol, via Calheta. O horário inclui passagem diária na Ponta do Sol.',
      inbound: '381: Ponta do Sol → Funchal. O regresso difere entre dias úteis e fins de semana e feriados.',
      timetable: 'Existem também 320/321 e 322/323, com calendários próprios. Não há serviço 380/381 a 25 de dezembro. Confirma a partida no horário oficial.',
      noServiceMonthDays: ['12-25']
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-oeste/ponta-do-sol/praia-da-ponta-do-sol/' },
      { label: 'SIGA · 380/381', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/6B1E0B53-B03C-4ED6-96C5-B7A43462413E.pdf' },
      { label: 'SIGA · 320/321 · 322/323', url: 'https://siga.madeira.gov.pt/horarios/2003' }
    ]
  },
  {
    id: 'jardim-do-mar', title: 'Jardim do Mar', zone: 'calheta',
    photo: {
      src: 'assets/photos/jardim-mar-michael-gaylard.jpg', width: 1067, height: 800,
      alt: 'Passeio marítimo do Jardim do Mar junto ao Atlântico.',
      author: 'Michael Gaylard', profile: 'https://www.flickr.com/photos/16564965@N04/', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Madeira_Jardim_do_Mar_(54241063585).jpg',
      license: 'https://creativecommons.org/licenses/by/2.0/', licenseLabel: 'CC BY 2.0', presentationNote: 'Recorte', checkedOn: '2026-11-18'
    },
    categories: ['natureza', 'cultura'], coordinates: [32.737781, -17.211325], referenceType: 'locality',
    description: 'Localidade numa fajã entre escarpas e o Atlântico, com ruelas estreitas, casario tradicional e forte ligação ao surf.',
    opening: 'Sem horário geral publicado para os exteriores da localidade. Abertura da igreja e condições atuais da frente marítima por confirmar.',
    car: 'Desde o Funchal, segue pela Calheta até ao Jardim do Mar. Localização, capacidade e preço do estacionamento por confirmar.',
    bus: {
      name: '380 / 381 · SIGA Rodoeste',
      outbound: '380: Funchal → Jardim do Mar, com passagem publicada em dias úteis e ao fim de semana.',
      inbound: '381: regresso direto aos sábados, domingos e feriados, com passagem aproximada às 17:05. Nos dias úteis, essa viagem não passa pelo Jardim do Mar.',
      timetable: 'O regresso em dias úteis, incluindo uma alternativa com transbordo, está por confirmar. Não há serviço a 25 de dezembro.',
      warning: 'Jardim do Mar: não há uma ida e volta diária garantida nesta ficha. Nos dias úteis, a 381 consultada não passa no regresso; uma alternativa com transbordo está por confirmar.',
      manualOnly: true, noServiceMonthDays: ['12-25']
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-oeste/calheta/jardim-do-mar/' },
      { label: 'SIGA · 380/381', url: 'https://siga.madeira.gov.pt/horarios/2009' },
      { label: 'SIGA · 380/381 · PDF', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/6B1E0B53-B03C-4ED6-96C5-B7A43462413E.pdf' }
    ]
  },
  {
    id: 'praia-palmeiras', title: 'Praia das Palmeiras', zone: 'santa-cruz',
    photo: {
      src: 'assets/photos/palmeiras-vitor-oliveira.jpg', width: 1600, height: 1067,
      alt: 'Pontão, palmeiras e edifícios junto à Praia das Palmeiras, em Santa Cruz.',
      author: 'Vitor Oliveira', profile: 'https://www.flickr.com/people/21446942@N00', sourceLabel: 'Wikimedia Commons',
      page: 'https://commons.wikimedia.org/wiki/File:Santa_Cruz_-_Portugal_(51936035140).jpg',
      license: 'https://creativecommons.org/licenses/by-sa/2.0/', licenseLabel: 'CC BY-SA 2.0', presentationNote: 'Recorte', checkedOn: '2026-11-30'
    },
    categories: ['mar'], coordinates: [32.687868, -16.790997], referenceType: 'reference',
    description: 'Zona balnear urbana com praia de calhau rolado, piscinas para adultos e crianças e equipamentos de apoio.',
    opening: 'Horários e calendário das piscinas e da vigilância por confirmar. Não assumir que todos os serviços funcionam durante todo o ano.',
    car: 'Desde o Funchal, segue pela VR1 até ao centro de Santa Cruz e ao mercado municipal. Estacionamento específico e preço por confirmar.',
    bus: {
      name: 'Expresso · CAM',
      outbound: 'Serviço Expresso/Via Rápida: Funchal → Santa Cruz → Machico. Não foi confirmado um número único para este serviço.',
      inbound: 'O horário publica ligações Santa Cruz → Funchal. Confirma a viagem de regresso para a data da visita.',
      timetable: 'Há tabelas distintas por tipo de dia. Confirma partidas e eventuais desvios nos horários e avisos oficiais.'
    },
    sources: [
      { label: 'Visit Madeira', url: 'https://visitmadeira.com/pt/onde-ir/madeira/costa-este/santa-cruz/praia-das-palmeiras/' },
      { label: 'SIGA · Expresso', url: 'https://siga.madeira.gov.pt/horarios/4021' },
      { label: 'SIGA · Expresso · PDF', url: 'https://siga.madeira.gov.pt/storage/horarios_pdf/FC7C67CB-F2C9-413C-ACF2-CAE88280CCBD.pdf' }
    ]
  }
].map(place => ({
  ...place,
  explore: true,
  // First integration: available for manual selection while full access is reviewed.
  suggested: false,
  checkedOn: catalogueResearchDate,
  morning: place.description,
  afternoon: 'Faz a visita ao teu ritmo e organiza o regresso de acordo com os horários confirmados.',
  source: place.sources[0].url,
  coordinateSource: place.sources[0].url,
  sources: place.sources.map(source => ({ ...source, checkedOn: catalogueResearchDate })),
  access: {
    withCar: { origin: 'funchal', mode: 'car', directions: place.car },
    withoutCar: {
      origin: 'funchal', mode: 'bus',
      directions: 'A ligação à localidade está publicada. A paragem mais próxima da entrada e o percurso a pé até ao local estão por confirmar.',
      manualOnly: place.bus.manualOnly ?? false,
      noServiceMonthDays: place.bus.noServiceMonthDays ?? []
    }
  },
  busOptions: [{ ...place.bus, checkedOn: catalogueResearchDate,
    sources: [
      ...place.sources.filter(source => source.url.includes('siga.madeira.gov.pt')).map(source => ({ ...source, checkedOn: catalogueResearchDate })),
      { label: 'Avisos SIGA em vigor', url: 'https://siga.madeira.gov.pt/avisos', checkedOn: catalogueResearchDate }
    ] }]
}));
