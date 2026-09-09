# Guia do Projeto Claude: Central de Monitoramento Meatz Burger

Este arquivo (`CLAUDE.md`) orienta assistentes de IA (como o Claude.ai) e desenvolvedores para manter a integridade arquitetural, padrões de código e diretrizes do projeto ao continuar a edição.

---

## 1. Visão Geral do Projeto

A **Central de Monitoramento Meatz Burger** é um dashboard full-stack em tempo real para monitorar a integridade, latência e estabilidade dos 5 sistemas operacionais críticos e da conectividade de internet nas **20 lojas** da rede Meatz Burger.

### Sistemas Monitorados:
1. **Saipos - PDV & Gestão** (`saipos-main`): Caixa, fechamento, emissão fiscal e status de contingência.
2. **Saipos - Cardápio Digital (QR Code & Mesas)** (`saipos-cardapio`): Cardápios de autoatendimento via QR code nas mesas.
3. **iFood - Integração & Lojas** (`ifood-lojas`): Status das 20 lojas no iFood, polling de eventos, sincronização de cardápios.
4. **Delivery Direto** (`delivery-direto`): App proprietário e web app de delivery, catálogo e checkout.
5. **Totens VideoSoft** (`totens-videosoft`): Kiosks de autoatendimento físico nas lojas, impressoras térmicas e pinpads TEF.
6. **Conectividade & Internet das Lojas** (`store-internet`): Telemetria de fibra óptica principal e contingência 4G.

---

## 2. Tecnologias Utilizadas

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React (ícones), Recharts (gráficos de latência).
- **Backend:** Node.js, Express, TSX, esbuild (bundle CJS de produção).
- **Tooling:** Vite 6, TypeScript 5.8+.

---

## 3. Comandos Úteis

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento (Frontend Vite + Backend Express em porta 3000)
npm run dev

# Verificar erros de tipos e lint
npm run lint

# Build de produção (Vite bundle + esbuild server.cjs)
npm run build

# Executar build compilado de produção
npm run start
```

---

## 4. Estrutura do Código

```
├── CLAUDE.md                    # Este guia de contexto para Claude.ai
├── README.md                    # Documentação geral e guia de execução
├── server.ts                    # Servidor Express com rotas REST e middleware Vite
├── index.html                   # HTML base com fontes e títulos sincronizados
├── package.json                 # Dependências e scripts de execução
├── src/
│   ├── main.tsx                 # Entrypoint React
│   ├── App.tsx                  # Componente raiz, gerenciamento de estado e navegação
│   ├── types.ts                 # Interfaces TypeScript do domínio
│   ├── data/
│   │   ├── storesData.ts        # Base oficial das 20 lojas cadastradas (IDs, UF, Cidades)
│   │   └── mockSystems.ts       # Estados iniciais, métricas, credenciais e logs
│   └── components/
│       ├── Header.tsx           # Barra superior com logo, relógio, status e botão do menu
│       ├── Sidebar.tsx          # Menu lateral recolhível (expandido/ícones)
│       ├── QuickStatusOverview.tsx # Painel Rápido (Cards em 2 colunas no topo)
│       ├── SystemCard.tsx       # Card detalhado de cada sistema com telemetria
│       ├── UnitFilterBar.tsx    # Filtros por Estado (UF), Cidade e Loja
│       ├── AlertsBanner.tsx     # Ocorrências ativas, marcar lido e WhatsApp
│       ├── StoreManagerTab.tsx  # Gestão de lojas no modal Admin (CRUD e ativação)
│       ├── AdminConfigModal.tsx # Modal de configurações, rotinas, credenciais e lojas
│       ├── StoreInternetMonitor.tsx # Monitor específico de links de internet
│       ├── WhatsAppSupportModal.tsx # Despacho formatado de alertas para WhatsApp
│       ├── LatencyHistoryChart.tsx  # Gráficos históricos de latência
│       ├── VerificationLogsTable.tsx # Tabela de auditoria e logs
│       └── MeatzIcons.tsx       # Badges dos logos dos sistemas
```

---

## 5. Diretrizes de Design e UX

- **Identidade Meatz Burger:**
  - Cor primária/destaque: Âmbar/Laranja Meatz (`#E67E22`, `#D35400`, `amber-500`).
  - Paleta escura: Fundo rico estilo burgueria noturna (`#1C0D0F`, `#291215`, `#32161A`).
  - Paleta clara: Fundo off-white com bordas suaves (`#FDFBF7`, `amber-900/15`).
  - Sem gradientes artificiais ou bordas fluorescentes exageradas.
- **Tipografia:**
  - Títulos com fonte serifada refinada (`font-serif font-black`).
  - Métricas e códigos com fonte monoespaçada (`font-mono font-bold`).
- **Painel Rápido (`QuickStatusOverview.tsx`):**
  - Os cards de status dos sistemas devem permanecer no **topo da página** em layout de **duas colunas** (`grid-cols-1 md:grid-cols-2`).
  - Cada card exibe badge de status proeminente, grade de 4 métricas, chips de checagens e botão direto para diagnóstico.
- **Alerta "Marcar como Lido":**
  - O alerta permanece ativo (`resolved: false`) nos painéis e banners, mas tem `isRead: true`, removendo o badge vermelho de não lido e o contador do cabeçalho.

---

## 6. Endpoints do Backend (`server.ts`)

- `GET /api/systems`: Retorna os 5 sistemas monitorados com suas métricas.
- `POST /api/verify`: Dispara rotina de verificação imediata (de todos ou de um sistema).
- `GET /api/alerts`: Retorna alertas e ocorrências ativas.
- `POST /api/alerts/:id/resolve`: Resolve um alerta.
- `POST /api/alerts/:id/read`: Alterna o estado de lido/não lido de um alerta.
- `POST /api/alerts/mark-all-read`: Marca todos os alertas ativos como lidos.
- `GET /api/units`: Lista todas as lojas cadastradas.
- `POST /api/units`: Cadastra uma nova loja.
- `PUT /api/units/:id/toggle`: Ativa ou desativa uma loja.
- `DELETE /api/units/:id`: Exclui uma loja.
- `GET /api/credentials` & `POST /api/credentials`: Gerenciamento de chaves de API e Merchant IDs.
- `GET /api/internet`: Retorna status de conectividade das lojas.
