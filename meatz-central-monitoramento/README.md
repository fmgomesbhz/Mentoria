# Central de Monitoramento de Sistemas - Meatz Burger

Dashboard full-stack moderno em tempo real para monitorar a saúde operacional, latência e estabilidade dos 5 sistemas críticos e da conectividade de internet nas **20 lojas** da rede Meatz Burger.

---

## 🍔 Sistemas Monitorados

| Sistema | Tipo | Descrição |
|---|---|---|
| **Saipos - PDV & Gestão** | Caixa & ERP | Emissão fiscal (NFC-e), fechamento de caixa, contingência e sincronização de pedidos. |
| **Saipos - Cardápio Digital** | Mesas & QR | Cardápio de autoatendimento via QR code nas mesas das lojas físicas. |
| **iFood - Integração & Lojas** | Marketplace | Sincronização de cardápios, polling de eventos e status aberto/fechado nas 20 lojas. |
| **Delivery Direto** | Canal Próprio | App e Web App próprio de delivery, pedidos diretos e checkout. |
| **Totens VideoSoft** | Autoatendimento | Terminais touch de autoatendimento, pinpads TEF e impressoras térmicas. |
| **Conectividade & Internet** | Infraestrutura | Links dedicados de fibra óptica com contingência automática via rede móvel 4G. |

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos:
- Node.js 18+ (ou Bun / Yarn / pnpm)

### Instalação e Execução:
```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o ambiente de desenvolvimento (Frontend + Backend integrados)
npm run dev

# O sistema estará acessível em http://localhost:3000
```

### Build para Produção:
```bash
# Compila os arquivos estáticos com Vite e o backend com esbuild
npm run build

# Executa o servidor de produção compilado
npm run start
```

---

## 🛠️ Como Continuar Editando no Claude.ai (ou outra ferramenta de IA)

Para continuar o desenvolvimento desta aplicação no **Claude.ai**:

1. **Exportar o Projeto do Google AI Studio:**
   - No canto superior direito da tela do AI Studio, clique no ícone de **Configurações / Menu** (três pontos ou ícone de engrenagem).
   - Selecione **"Export to GitHub"** (para criar um repositório no seu GitHub) ou **"Download ZIP"** (para baixar todo o código em um arquivo compactado).

2. **Importar no Claude.ai:**
   - Acesse [claude.ai](https://claude.ai).
   - Abra a seção **"Projects"** (Projetos) e crie um novo projeto, por exemplo: `Meatz - Central de Monitoramento`.
   - Na aba **"Project Knowledge"** (Conhecimento do Projeto), faça o upload do arquivo ZIP descompactado ou envie os arquivos principais (`CLAUDE.md`, `package.json`, `server.ts`, `src/App.tsx`, etc.).
   - O arquivo **`CLAUDE.md`** incluído na raiz do projeto já orienta o Claude automaticamente sobre toda a arquitetura, regras de negócio das 20 lojas, padrões de cores e endpoints.

---

## 🏬 Lojas Cadastradas (20 Unidades)

1. **88624** - Meatz Burger Pampulha (Belo Horizonte - MG)
2. **418** - Meatz Burger Buritis (Belo Horizonte - MG)
3. **1276** - Meatz Burger Castelo (Belo Horizonte - MG)
4. **886** - Meatz Burger Centro Sul (Belo Horizonte - MG)
5. **1867** - Meatz Burger Cidade Nova (Belo Horizonte - MG)
6. **4387** - Meatz Burger Águas Claras (Brasília - DF)
7. **937** - Meatz Burger Asa Norte (Brasília - DF)
8. **873** - Meatz Burger Asa Sul (Brasília - DF)
9. **5572** - Meatz Burger Ceilândia (Brasília - DF)
10. **4952** - Meatz Burger Guará (Brasília - DF)
11. **43828** - Meatz Burger Lago Sul (Brasília - DF)
12. **725** - Meatz Burger Sudoeste (Brasília - DF)
13. **3946** - Meatz Burger Contagem (Contagem - MG)
14. **9506** - Meatz Burger Fortaleza (Fortaleza - CE)
15. **4466** - Meatz Burger Goiânia (Goiânia - GO)
16. **970** - Meatz Burger Niterói (Niterói - RJ)
17. **1868** - Meatz Burger Barra da Tijuca (Rio de Janeiro - RJ)
18. **19197** - Meatz Burger Botafogo (Rio de Janeiro - RJ)
19. **19198** - Meatz Burger Recreio (Rio de Janeiro - RJ)
20. **92469** - Meatz Burger São Paulo (São Paulo - SP)

---

## 💻 Estrutura de Pastas

```
├── CLAUDE.md                    # Instruções e diretrizes de IA para Claude.ai
├── README.md                    # Este arquivo
├── server.ts                    # Backend Node/Express com APIs REST
├── package.json                 # Dependências e scripts
├── src/
│   ├── App.tsx                  # Estado global e navegação
│   ├── types.ts                 # Definições TypeScript
│   ├── data/
│   │   ├── storesData.ts        # Dados das 20 lojas
│   │   └── mockSystems.ts       # Configurações iniciais
│   └── components/
│       ├── QuickStatusOverview.tsx  # Painel Rápido (Cards em 2 colunas)
│       ├── UnitFilterBar.tsx        # Filtros UF, Cidade e Loja
│       ├── SystemCard.tsx           # Detalhes de cada sistema
│       ├── StoreManagerTab.tsx      # Cadastro e gestão de lojas
│       ├── AdminConfigModal.tsx     # Configurações de rotinas e credenciais
│       ├── AlertsBanner.tsx         # Painel de incidentes
│       └── WhatsAppSupportModal.tsx # Disparo de ocorrências via WhatsApp
```
