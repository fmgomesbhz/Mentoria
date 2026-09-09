import { StoreInternetStatus, StoreUnit } from '../types';

export interface StoreSeedData {
  id: string; // Store ID from spreadsheet
  name: string;
  state: string;
  city: string;
  address: string;
  schedule: string;
  phoneWhatsApp: string;
  ispName: string;
}

export const OFFICIAL_20_STORES: StoreSeedData[] = [
  {
    id: '88624',
    name: 'Meatz Burger - Pampulha',
    state: 'MG',
    city: 'Belo Horizonte',
    address: 'Av. Portugal, 2800 - Pampulha',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 31 99876-0001',
    ispName: 'Claro Fibra 600 Mbps (IP Fixo)',
  },
  {
    id: '418',
    name: 'Meatz Burger - Buritis',
    state: 'MG',
    city: 'Belo Horizonte',
    address: 'Av. Prof. Mário Werneck, 1920 - Buritis',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 31 99876-0002',
    ispName: 'Algar Telecom Fibra 600 Mbps',
  },
  {
    id: '1276',
    name: 'Meatz Burger - Castelo',
    state: 'MG',
    city: 'Belo Horizonte',
    address: 'Av. dos Engenheiros, 545 - Castelo',
    schedule: '17:30 - 23:45',
    phoneWhatsApp: '+55 31 99876-0003',
    ispName: 'Vivo Fibra 500 Mbps',
  },
  {
    id: '886',
    name: 'Meatz Burger - Centro Sul',
    state: 'MG',
    city: 'Belo Horizonte',
    address: 'Rua Fernandes Tourinho, 363 - Centro Sul',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 31 99876-0004',
    ispName: 'Claro Fibra 600 Mbps',
  },
  {
    id: '1867',
    name: 'Meatz Burger - Cidade Nova',
    state: 'MG',
    city: 'Belo Horizonte',
    address: 'Rua Alberto Cintra, 385 - Cidade Nova',
    schedule: '17:30 - 23:30',
    phoneWhatsApp: '+55 31 99876-0005',
    ispName: 'Vivo Fibra 600 Mbps',
  },
  {
    id: '4387',
    name: 'Meatz Burger - Aguas Claras',
    state: 'DF',
    city: 'Brasília',
    address: 'Rua 36 Sul, Lote 12 - Águas Claras',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 61 99876-0006',
    ispName: 'Claro Fibra 500 Mbps',
  },
  {
    id: '937',
    name: 'Meatz Burger - Asa Norte',
    state: 'DF',
    city: 'Brasília',
    address: 'CLN 311 Bloco D - Asa Norte',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 61 99876-0007',
    ispName: 'Vivo Fibra 600 Mbps',
  },
  {
    id: '873',
    name: 'Meatz Burger - Asa Sul',
    state: 'DF',
    city: 'Brasília',
    address: 'CLS 105 Bloco B - Asa Sul',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 61 99876-0008',
    ispName: 'Vivo Fibra 500 Mbps',
  },
  {
    id: '5572',
    name: 'Meatz Burger - Ceilândia',
    state: 'DF',
    city: 'Brasília',
    address: 'QNM 18 Conjunto F - Ceilândia Centro',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 61 99876-0009',
    ispName: 'Claro Fibra 400 Mbps',
  },
  {
    id: '4952',
    name: 'Meatz Burger - Guara',
    state: 'DF',
    city: 'Brasília',
    address: 'QE 15 Bloco A - Guará II',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 61 99876-0010',
    ispName: 'Vivo Fibra 500 Mbps',
  },
  {
    id: '43828',
    name: 'Meatz Burger - Lago Sul',
    state: 'DF',
    city: 'Brasília',
    address: 'SHIS QI 11 Bloco O - Lago Sul',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 61 99876-0011',
    ispName: 'Claro Fibra 750 Mbps Dedicada',
  },
  {
    id: '725',
    name: 'Meatz Burger - Sudoeste',
    state: 'DF',
    city: 'Brasília',
    address: 'CLSW 301 Bloco C - Sudoeste',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 61 99876-0012',
    ispName: 'Claro Fibra 500 Mbps',
  },
  {
    id: '3946',
    name: 'Meatz Burger - Contagem',
    state: 'MG',
    city: 'Contagem',
    address: 'Av. José Faria da Rocha, 2600 - Eldorado, Contagem',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 31 99876-0013',
    ispName: 'Algar Telecom Fibra 500 Mbps',
  },
  {
    id: '9506',
    name: 'Meatz Burger - Fortaleza',
    state: 'CE',
    city: 'Fortaleza',
    address: 'Av. Dom Luís, 1200 - Aldeota, Fortaleza',
    schedule: '17:00 - 23:45',
    phoneWhatsApp: '+55 85 99876-0014',
    ispName: 'Brisanet Fibra 1 Gbps',
  },
  {
    id: '4466',
    name: 'Meatz Burger - Goiânia',
    state: 'GO',
    city: 'Goiânia',
    address: 'Rua T-37, 2900 - Setor Bueno, Goiânia',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 62 99876-0015',
    ispName: 'Claro Fibra 600 Mbps',
  },
  {
    id: '970',
    name: 'Meatz Burger - Niterói',
    state: 'RJ',
    city: 'Niterói',
    address: 'Rua Cel. Moreira César, 241 - Icaraí, Niterói',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 21 99876-0016',
    ispName: 'Vivo Fibra 500 Mbps',
  },
  {
    id: '1868',
    name: 'Meatz Burger - Barra da Tijuca',
    state: 'RJ',
    city: 'Rio de Janeiro',
    address: 'Av. Olegário Maciel, 450 - Barra da Tijuca',
    schedule: '11:30 - 23:45',
    phoneWhatsApp: '+55 21 99876-0017',
    ispName: 'Claro Fibra 750 Mbps',
  },
  {
    id: '19197',
    name: 'Meatz Burger - Botafogo',
    state: 'RJ',
    city: 'Rio de Janeiro',
    address: 'Rua Nelson Mandela, 100 - Botafogo',
    schedule: '11:30 - 23:30',
    phoneWhatsApp: '+55 21 99876-0018',
    ispName: 'Vivo Fibra 600 Mbps',
  },
  {
    id: '19198',
    name: 'Meatz Burger - Recreio',
    state: 'RJ',
    city: 'Rio de Janeiro',
    address: 'Av. das Américas, 16100 - Recreio dos Bandeirantes',
    schedule: '17:00 - 23:30',
    phoneWhatsApp: '+55 21 99876-0019',
    ispName: 'Claro Fibra 500 Mbps',
  },
  {
    id: '92469',
    name: 'Meatz Burger - São Paulo',
    state: 'SP',
    city: 'São Paulo',
    address: 'Rua dos Pinheiros, 610 - Pinheiros, São Paulo',
    schedule: '11:30 - 23:45',
    phoneWhatsApp: '+55 11 99876-0020',
    ispName: 'Vivo Fibra 1 Gbps Dedicada',
  },
];

export const INITIAL_MEATZ_UNITS: StoreUnit[] = OFFICIAL_20_STORES.map((s) => ({
  id: `unit-${s.id}`,
  storeId: s.id,
  name: s.name,
  city: s.city,
  state: s.state,
  address: s.address,
  schedule: s.schedule,
  isOpenNow: true,
  isActive: true,
  phoneWhatsApp: s.phoneWhatsApp,
}));

export const INITIAL_20_STORE_INTERNET: StoreInternetStatus[] = OFFICIAL_20_STORES.map((s, index) => {
  // Simulate warning jitter for a couple of stores (e.g. Ceilândia or Guará)
  const isWarning = s.id === '5572';
  const status: 'online' | 'warning' | 'offline' = isWarning ? 'warning' : 'online';
  const latencyMs = isWarning ? 142 : 14 + (index % 7) * 2;
  const packetLossPercent = isWarning ? 2.8 : 0;
  const lastHeartbeat = new Date(Date.now() - (isWarning ? 95 : 20 + (index % 5) * 6) * 1000).toISOString();

  return {
    unitId: `unit-${s.id}`,
    unitName: s.name,
    city: s.city,
    state: s.state,
    status,
    lastHeartbeat,
    latencyMs,
    packetLossPercent,
    ispName: s.ispName,
    localIp: `192.168.${10 + (index % 20)}.${15 + (index % 10)}`,
    gatewayIp: `192.168.${10 + (index % 20)}.1`,
    hasBackup4G: s.state === 'DF' || s.state === 'SP' || index % 2 === 0,
    uninterruptedUptime: isWarning ? '98.2% (4 dias)' : '99.9% (35 dias)',
    notes: isWarning
      ? 'Oscilação moderada no sinal de rádio/fibra nos últimos minutos.'
      : 'Link primário operando com 100% de estabilidade e baixa latência.',
    history: [
      { time: '17:30', latencyMs: latencyMs - 2, status },
      { time: '17:31', latencyMs: latencyMs + 1, status },
      { time: '17:32', latencyMs: latencyMs - 1, status },
      { time: '17:33', latencyMs: latencyMs + 3, status },
      { time: '17:34', latencyMs, status },
    ],
  };
});
