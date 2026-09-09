import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BellRing,
  Clock,
  Zap,
  Activity,
  ArrowRight,
  RotateCw,
  ShieldCheck,
  ShieldAlert,
  Wifi,
} from 'lucide-react';
import { MonitoredSystem, SystemAlert, SystemId } from '../types';
import {
  DeliveryDiretoLogoBadge,
  IFoodLogoBadge,
  SaiposLogoBadge,
  VideoSoftLogoBadge,
} from './MeatzIcons';

interface TopStatusSummaryBarProps {
  darkMode: boolean;
  systems: MonitoredSystem[];
  alerts: SystemAlert[];
  selectedSystemId: SystemId | 'all';
  onSelectSystem: (id: SystemId | 'all') => void;
  onOpenAlertsForSystem: (systemId: SystemId) => void;
  onTriggerCheck: (systemId?: string) => void;
  isChecking: boolean;
  lastExecutionTime: string;
  onNavigateToInternet?: () => void;
}

export const TopStatusSummaryBar: React.FC<TopStatusSummaryBarProps> = ({
  darkMode,
  systems,
  alerts,
  selectedSystemId,
  onSelectSystem,
  onOpenAlertsForSystem,
  onTriggerCheck,
  isChecking,
  lastExecutionTime,
  onNavigateToInternet,
}) => {
  // Count active unresolved alerts per system
  const activeAlerts = alerts.filter((a) => !a.resolved);
  const alertsBySystem: Record<string, SystemAlert[]> = {};
  activeAlerts.forEach((alert) => {
    if (!alertsBySystem[alert.systemId]) alertsBySystem[alert.systemId] = [];
    alertsBySystem[alert.systemId].push(alert);
  });

  const totalOperational = systems.filter((s) => s.overallStatus === 'operational').length;
  const totalWarning = systems.filter((s) => s.overallStatus !== 'operational').length;

  const getSystemIcon = (id: string) => {
    switch (id) {
      case 'saipos-main':
        return <SaiposLogoBadge size={28} />;
      case 'saipos-cardapio':
        return (
          <div className="w-7 h-7 rounded-xl bg-[#E67E22] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            QR
          </div>
        );
      case 'ifood-lojas':
        return <IFoodLogoBadge size={28} />;
      case 'delivery-direto':
        return <DeliveryDiretoLogoBadge size={28} />;
      case 'totens-videosoft':
        return <VideoSoftLogoBadge size={28} />;
      default:
        return <Activity className="w-5 h-5 text-amber-500" />;
    }
  };

  const formatLastCollected = (isoString?: string) => {
    if (!isoString) return '--:--';
    const d = new Date(isoString);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <section
      id="top-status-summary-dashboard"
      className={`rounded-2xl p-4 sm:p-5 border shadow-sm transition-all mb-6 ${
        darkMode
          ? 'bg-[#291215] border-[#471E24] text-amber-50'
          : 'bg-white border-amber-900/15 text-[#2D1316]'
      }`}
    >
      {/* Top Header Strip: Global health gauge + timestamp + quick recheck */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-4 border-b border-black/5 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div
            className={`w-3.5 h-3.5 rounded-full ${
              totalWarning === 0
                ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                : 'bg-red-500 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.8)]'
            }`}
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold font-serif tracking-tight flex items-center gap-1.5">
                <span>Resumo Executivo dos 5 Sistemas Meatz</span>
              </h2>
              {totalWarning === 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  100% dos Sistemas Operando
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 dark:text-red-300 bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-full">
                  <ShieldAlert className="w-3 h-3" />
                  {totalWarning} {totalWarning === 1 ? 'Sistema Requer Atenção' : 'Sistemas Requerem Atenção'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-700 dark:text-amber-200/60 mt-0.5 font-medium">
              Sinalização em tempo real (Verde = Normal / Vermelho = Alerta) com identificação de chamados pendentes de revisão.
            </p>
          </div>
        </div>

        {/* Global Stats + Action */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-black/30 border border-stone-300 dark:border-white/5 font-mono text-[11px] text-stone-800 dark:text-amber-200 font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#E67E22]" />
            <span>Última Coleta Geral:</span>
            <strong className="text-stone-950 dark:text-white font-black">
              {formatLastCollected(lastExecutionTime)}
            </strong>
          </div>

          <button
            id="btn-top-summary-internet"
            onClick={onNavigateToInternet}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-black/30 dark:hover:bg-black/50 border border-stone-300 dark:border-white/10 text-stone-900 dark:text-amber-100 font-black text-xs transition-all cursor-pointer"
            title="Acessar monitoramento de link de internet das 8 lojas Meatz"
          >
            <Wifi className="w-3.5 h-3.5 text-emerald-600" />
            <span>Infra de Internet (Lojas)</span>
          </button>

          <button
            id="btn-quick-recheck-all"
            onClick={() => onTriggerCheck()}
            disabled={isChecking}
            title="Atualizar telemetria e coletar status de todos os sistemas agora"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white font-bold text-xs shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            <span>{isChecking ? 'Coletando...' : 'Coletar Status Agora'}</span>
          </button>
        </div>
      </div>

      {/* 5 Systems Status Tiles Grid (Green vs Red Signaling) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {systems.map((sys) => {
          const isOperational = sys.overallStatus === 'operational';
          const sysAlerts = alertsBySystem[sys.id] || [];
          const hasUnreviewedAlert = sysAlerts.length > 0;
          const isSelected = selectedSystemId === sys.id;

          // Latency average from current checks
          const avgLatency =
            sys.checks.length > 0
              ? Math.round(sys.checks.reduce((acc, c) => acc + c.latencyMs, 0) / sys.checks.length)
              : 0;

          return (
            <div
              key={sys.id}
              id={`top-status-card-${sys.id}`}
              className={`relative rounded-xl p-3.5 border transition-all flex flex-col justify-between cursor-pointer ${
                isSelected
                  ? 'ring-2 ring-[#E67E22] shadow-md'
                  : 'hover:shadow-xs'
              } ${
                isOperational
                  ? darkMode
                    ? 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400'
                    : 'bg-emerald-50/50 border-emerald-300 hover:border-emerald-400'
                  : darkMode
                  ? 'bg-red-950/30 border-red-500/50 hover:border-red-400'
                  : 'bg-red-50/70 border-red-300 hover:border-red-400'
              }`}
              onClick={() => onSelectSystem(isSelected ? 'all' : sys.id)}
            >
              {/* Alert Badge Indicator (Ícone que identifica se há alerta a ser revisado) */}
              {hasUnreviewedAlert && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenAlertsForSystem(sys.id);
                  }}
                  title={`${sysAlerts.length} alerta(s) pendente(s) de revisão neste sistema. Clique para abrir.`}
                  className="absolute -top-2.5 -right-2.5 z-10 flex items-center gap-1 bg-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full shadow-lg border border-white/20 animate-bounce cursor-pointer hover:bg-red-700 transition-colors"
                >
                  <BellRing className="w-3 h-3 text-white" />
                  <span>{sysAlerts.length} A REVISAR</span>
                </div>
              )}

              {/* Card Header: Icon + Name + Green/Red Signal Beacon */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="shrink-0">{getSystemIcon(sys.id)}</div>

                  {/* SINALIZAÇÃO VERDE OU VERMELHA */}
                  <div className="flex items-center gap-1.5">
                    {isOperational ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-950 dark:text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 rounded-md">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shadow-[0_0_6px_#10B981]" />
                        VERDE · OK
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-red-950 dark:text-red-300 bg-red-500/20 border border-red-500/40 px-2 py-0.5 rounded-md animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-red-500 inline-block shadow-[0_0_6px_#EF4444]" />
                        VERMELHO
                      </span>
                    )}
                  </div>
                </div>

                {/* System Title */}
                <h3 className="text-xs font-bold font-serif leading-snug line-clamp-1 text-stone-950 dark:text-amber-50">
                  {sys.shortName}
                </h3>
                <p className="text-[10px] text-stone-900 dark:text-amber-200/60 line-clamp-1 mt-0.5 font-bold">
                  {sys.name.split('-')[1] || sys.name}
                </p>
              </div>

              {/* Card Body: Último Status Coletado */}
              <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 space-y-1 text-[11px] font-mono">
                <div className="flex items-center justify-between text-stone-900 dark:text-amber-200/70">
                  <span className="text-[10px] uppercase font-sans text-stone-900 font-extrabold">Última Coleta:</span>
                  <span className="font-black text-stone-950 dark:text-amber-100">
                    {formatLastCollected(sys.lastVerifiedAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-stone-900 dark:text-amber-200/70">
                  <span className="text-[10px] uppercase font-sans text-stone-900 font-extrabold">Latência / SLA:</span>
                  <span
                    className={`font-black ${
                      avgLatency < 250
                        ? 'text-emerald-950 dark:text-emerald-400'
                        : avgLatency < 500
                        ? 'text-amber-950 dark:text-amber-400'
                        : 'text-red-950 dark:text-red-400'
                    }`}
                  >
                    {avgLatency}ms
                  </span>
                </div>

                {/* Status Diagnostic Message */}
                <div
                  className={`mt-1.5 p-1.5 rounded-lg text-[10px] font-sans font-medium line-clamp-2 leading-tight ${
                    isOperational
                      ? 'bg-emerald-500/15 text-emerald-950 dark:text-emerald-200 border border-emerald-500/25'
                      : 'bg-red-500/20 text-red-950 dark:text-red-200 border border-red-500/30'
                  }`}
                >
                  {isOperational ? (
                    <span className="flex items-center gap-1 font-bold">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span>{sys.checks[0]?.message || 'Sistema operando normalmente.'}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 font-black">
                      <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
                      <span>{sys.checks.find((c) => c.status !== 'operational')?.message || 'Instabilidade detectada.'}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Quick Action: Filter or Review Alert */}
              <div className="mt-2.5 pt-2 border-t border-black/10 dark:border-white/5 flex items-center justify-between text-[10px]">
                {hasUnreviewedAlert ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenAlertsForSystem(sys.id);
                    }}
                    className="w-full py-1 px-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-xs"
                  >
                    <AlertTriangle className="w-3 h-3 text-amber-200" />
                    <span>Revisar {sysAlerts.length} Alerta(s)</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between w-full text-stone-900 dark:text-amber-200/60 hover:text-[#E67E22] font-bold">
                    <span className="font-sans">
                      {isSelected ? 'Filtro Ativo' : 'Ver Detalhes'}
                    </span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
