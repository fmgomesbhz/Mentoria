import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Code2,
  CheckCircle2,
  AlertTriangle,
  Server,
  Zap,
  Clock,
  Shield,
  Layers,
  HelpCircle,
  Copy,
  Check,
} from 'lucide-react';
import { MonitoredSystem } from '../types';
import { DeliveryDiretoLogoBadge, IFoodLogoBadge, SaiposLogoBadge, VideoSoftLogoBadge } from './MeatzIcons';

interface VerificationMethodologyModalProps {
  darkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  initialSystemId?: string;
  systems: MonitoredSystem[];
}

export const VerificationMethodologyModal: React.FC<VerificationMethodologyModalProps> = ({
  darkMode,
  isOpen,
  onClose,
  initialSystemId,
  systems,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialSystemId || 'saipos-main');
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const currentSystem = systems.find((s) => s.id === selectedId) || systems[0];

  const getSystemIcon = (id: string) => {
    switch (id) {
      case 'saipos-main':
        return <SaiposLogoBadge size={28} />;
      case 'saipos-cardapio':
        return <span className="bg-[#E67E22] text-white p-1 rounded-lg font-bold text-[10px]">QR</span>;
      case 'ifood-lojas':
        return <IFoodLogoBadge size={28} />;
      case 'delivery-direto':
        return <DeliveryDiretoLogoBadge size={28} />;
      case 'totens-videosoft':
        return <VideoSoftLogoBadge size={28} />;
      default:
        return <Server className="w-5 h-5 text-amber-500" />;
    }
  };

  const getImplementationCodeSnippet = (id: string) => {
    switch (id) {
      case 'saipos-main':
        return `// 1. Verificação Saipos: Heartbeat + Fila de Importação iFood + Lançamento
async function verifySaipos(storeToken: string, storeId: string) {
  // Passo A: Health-check na API Cloud Saipos
  const healthRes = await fetch('https://api.saipos.com/v1/health', {
    headers: { 'Authorization': \`Bearer \${storeToken}\` }
  });
  if (!healthRes.ok) throw new Error('API Saipos indisponível');

  // Passo B: Validação da fila de pedidos iFood integrados
  const queueRes = await fetch(\`https://api.saipos.com/v1/orders/integrations/ifood/queue?store_id=\${storeId}\`, {
    headers: { 'Authorization': \`Bearer \${storeToken}\` }
  });
  const queueData = await queueRes.json();

  // Se houver pedidos pendentes há mais de 10 min, acionar alerta
  const delayedOrders = queueData.orders.filter((o: any) => o.waitingMinutes > 10);
  if (delayedOrders.length > 0) {
    return { status: 'warning', message: \`\${delayedOrders.length} pedidos iFood travados na fila\` };
  }

  return { status: 'operational', message: 'Saipos PDV e fila iFood 100% integrados' };
}`;

      case 'saipos-cardapio':
        return `// 2. Verificação Saipos Cardápio Digital (QR Code das Mesas)
async function verifyCardapioDigital(storeSlug: string) {
  const url = \`https://cardapio.saipos.com/meatz-\${storeSlug}\`;
  const startTime = Date.now();

  const res = await fetch(url, { method: 'GET' });
  const latency = Date.now() - startTime;

  if (res.status !== 200) {
    return { status: 'critical', message: \`Cardápio inacessível (HTTP \${res.status})\` };
  }

  // Verifica se o tempo de resposta está aceitável
  if (latency > 3000) {
    return { status: 'warning', message: \`Cardápio lento: \${latency}ms\` };
  }

  return { status: 'operational', latencyMs: latency, message: 'Cardápio digital online com catálogo ativo' };
}`;

      case 'ifood-lojas':
        return `// 3. Verificação iFood Merchant: Status de Loja + Restrição de Raio
async function verifyIfoodStore(merchantId: string, ifoodToken: string, expectedRadiusKm = 7.0) {
  // Passo A: Status de abertura (AVAILABLE vs PAUSED / CLOSED)
  const statusRes = await fetch(\`https://merchant-api.ifood.com.br/merchant/v1.0/merchants/\${merchantId}/status\`, {
    headers: { 'Authorization': \`Bearer \${ifoodToken}\` }
  });
  const statusData = await statusRes.json();
  const currentStatus = statusData[0]?.operation?.status; // 'AVAILABLE' | 'PAUSED' | 'UNAVAILABLE'

  if (currentStatus === 'PAUSED') {
    return { status: 'warning', message: 'Loja pausada temporariamente por sobrecarga no iFood!' };
  }

  // Passo B: Checagem de Restrição de Área / Polígono de Entrega
  const areaRes = await fetch(\`https://merchant-api.ifood.com.br/merchant/v1.0/merchants/\${merchantId}/delivery-areas\`, {
    headers: { 'Authorization': \`Bearer \${ifoodToken}\` }
  });
  const areaData = await areaRes.json();
  const activeRadius = areaData.maxRadiusKm;

  if (activeRadius < expectedRadiusKm * 0.7) {
    return { status: 'warning', message: \`Raio de entrega reduzido para \${activeRadius}km (Chuva ou falta de entregadores parceiros)\` };
  }

  return { status: 'operational', message: 'Loja aberta no iFood com raio de entrega integral' };
}`;

      case 'delivery-direto':
        return `// 4. Verificação Delivery Direto (App Próprio e Web)
async function verifyDeliveryDireto() {
  const url = 'https://meatz.deliverydireto.com.br/';
  const res = await fetch(url, { method: 'GET' });

  if (!res.ok) {
    return { status: 'critical', message: \`Delivery Direto fora do ar (HTTP \${res.status})\` };
  }

  // Validação da API de catálogo e frete
  const apiRes = await fetch('https://api.deliverydireto.com.br/v1/stores/meatz/status');
  const apiData = await apiRes.json();

  if (!apiData.acceptingOrders) {
    return { status: 'warning', message: 'Delivery Direto marcado como não aceitando pedidos!' };
  }

  return { status: 'operational', message: 'Site e checkout próprio online e transacionando' };
}`;

      case 'totens-videosoft':
        return `// 5. Verificação Totens VideoSoft (Terminais de Autoatendimento)
async function verifyTotemKiosks(storeIpRange: string) {
  // Telemetria local coletada pelo VideoSoft VTM Manager
  const telemetry = await fetch('https://api.videosoft.com.br/v2/kiosks/meatz/telemetry');
  const kiosks = await telemetry.json();

  for (const totem of kiosks) {
    // A. Heartbeat da máquina
    if (Date.now() - totem.lastPingTimestamp > 180000) {
      return { status: 'critical', message: \`Totem \${totem.id} desconectado da rede há > 3 min\` };
    }
    // B. Sensor de papel da impressora térmica
    if (totem.printerStatus === 'PAPER_OUT') {
      return { status: 'critical', message: \`Totem \${totem.id} sem papel de cupom! Bloqueando pedidos.\` };
    }
    if (totem.printerStatus === 'PAPER_LOW') {
      return { status: 'warning', message: \`Totem \${totem.id} com pouco papel de cupom\` };
    }
    // C. PinPad TEF
    if (!totem.tefConnected) {
      return { status: 'critical', message: \`Totem \${totem.id} com leitor de cartão (TEF) desconectado\` };
    }
  }

  return { status: 'operational', message: 'Todos os totens respondendo com impressora e TEF OK' };
}`;

      default:
        return '';
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(getImplementationCodeSnippet(currentSystem.id));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs">
      <div
        className={`w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border ${
          darkMode ? 'bg-[#291215] border-[#471E24] text-amber-50' : 'bg-white border-amber-900/20 text-[#2D1316]'
        }`}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between bg-black/[0.02] dark:bg-black/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E67E22]/15 text-[#E67E22]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif text-stone-950 dark:text-amber-50">
                Métodos de Verificação Técnica · Meatz Burger
              </h3>
              <p className="text-xs text-stone-700 dark:text-amber-200/60 font-medium">
                Detalhamento dos 5 métodos de validação automatizada solicitados para o dashboard.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-stone-600 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer font-bold"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Systems Nav Tabs */}
        <div className="flex items-center gap-2 p-3 border-b border-black/5 dark:border-white/5 overflow-x-auto scrollbar-none bg-stone-50 dark:bg-black/10">
          {systems.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedId === s.id
                  ? 'bg-[#E67E22] text-white shadow-xs font-black'
                  : 'bg-white dark:bg-white/5 text-stone-900 dark:text-amber-100/80 hover:bg-stone-100 border border-stone-200 dark:border-transparent'
              }`}
            >
              {getSystemIcon(s.id)}
              <span>{s.shortName}</span>
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Overview Callout */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <h4 className="text-sm font-bold text-amber-950 dark:text-amber-300 mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#E67E22]" />
              <span>Visão Geral do Método: {currentSystem.name}</span>
            </h4>
            <p className="text-xs leading-relaxed text-stone-900 dark:text-amber-100/90 font-medium">
              {currentSystem.verificationMethodology.overview}
            </p>
          </div>

          {/* Grid with 2 Columns: Tools & Endpoints vs Failure Thresholds */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-2xl border ${
                darkMode ? 'bg-black/20 border-white/5' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <h5 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-amber-200/60 mb-2 flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-sky-600" />
                <span>Endpoints & Ferramentas Inspecionadas</span>
              </h5>
              <ul className="space-y-1.5 text-xs font-mono">
                {currentSystem.verificationMethodology.endpointsOrTools.map((e, idx) => (
                  <li key={idx} className="p-1.5 rounded bg-black/5 dark:bg-white/5 text-[11px] break-all font-bold text-stone-900 dark:text-amber-100">
                    {e}
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                darkMode ? 'bg-black/20 border-white/5' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <h5 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-amber-200/60 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Gatilhos de Alerta (Thresholds)</span>
              </h5>
              <ul className="space-y-1.5 text-xs">
                {currentSystem.verificationMethodology.failureThresholds.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-stone-900 dark:text-amber-100/90 font-medium">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Code Implementation Example */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-stone-900 dark:text-amber-200 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#E67E22]" />
                <span>Exemplo de Implementação do Agente de Verificação</span>
              </span>

              <button
                onClick={copyCode}
                className="flex items-center gap-1 text-[11px] font-bold text-stone-700 hover:text-stone-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copiado!' : 'Copiar Código'}</span>
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-stone-900 text-stone-100 text-[11px] font-mono overflow-x-auto leading-relaxed border border-stone-800">
              {getImplementationCodeSnippet(currentSystem.id)}
            </pre>
          </div>

          {/* Troubleshooting Guide */}
          <div
            className={`p-4 rounded-2xl border ${
              darkMode ? 'bg-emerald-950/20 border-emerald-800/30' : 'bg-emerald-50/70 border-emerald-300'
            }`}
          >
            <h5 className="text-xs font-bold text-emerald-950 dark:text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Plano de Ação para a Equipe de Suporte Meatz</span>
            </h5>
            <ol className="space-y-1.5 text-xs text-stone-900 dark:text-amber-100/90 list-decimal list-inside font-medium">
              {currentSystem.verificationMethodology.howToFix.map((fix, idx) => (
                <li key={idx} className="leading-relaxed">
                  {fix}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between bg-black/[0.02] dark:bg-black/20 text-xs text-stone-700 font-medium">
          <span>
            Frequência recomendada: <strong className="text-stone-950 font-bold">{currentSystem.verificationMethodology.triggerFrequency}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#E67E22] text-white font-bold hover:bg-[#D35400] transition-colors cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
