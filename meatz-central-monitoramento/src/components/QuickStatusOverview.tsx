import React, { useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
  Wifi,
  Clock,
  ShieldCheck,
  Activity,
  Check,
  Radio,
  Zap,
} from 'lucide-react';
import { MonitoredSystem, SystemAlert, SystemId, StoreInternetStatus, StoreUnit } from '../types';
import {
  DeliveryDiretoLogoBadge,
  IFoodLogoBadge,
  SaiposLogoBadge,
  VideoSoftLogoBadge,
} from './MeatzIcons';
import { UnitFilterBar } from './UnitFilterBar';
import { AlertsBanner } from './AlertsBanner';

interface QuickStatusOverviewProps {
  darkMode: boolean;
  systems: MonitoredSystem[];
  alerts: SystemAlert[];
  storeInternet: StoreInternetStatus[];
  units: StoreUnit[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
  selectedState: string;
  onSelectState: (state: string) => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  onNavigateToDetails: (systemId?: SystemId) => void;
  onNavigateToInternet: () => void;
  onTriggerCheck: () => void;
  isChecking: boolean;
  lastCheckedTime?: string | null;
  onResolveAlert?: (id: string) => void;
  onToggleReadAlert?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onOpenWhatsAppAlert?: (alert: SystemAlert) => void;
}

export const QuickStatusOverview: React.FC<QuickStatusOverviewProps> = ({
  darkMode,
  systems,
  alerts,
  storeInternet,
  units,
  selectedUnitId,
  onSelectUnit,
  selectedState,
  onSelectState,
  selectedCity,
  onSelectCity,
  onNavigateToDetails,
  onNavigateToInternet,
  onTriggerCheck,
  isChecking,
  lastCheckedTime,
  onResolveAlert,
  onToggleReadAlert,
  onMarkAllAsRead,
  onOpenWhatsAppAlert,
}) => {
  const getSystemIcon = (id: SystemId) => {
    switch (id) {
      case 'saipos-main':
        return <SaiposLogoBadge size={40} />;
      case 'saipos-cardapio':
        return (
          <div className="w-10 h-10 rounded-xl bg-[#E67E22] flex items-center justify-center text-white shadow-xs font-bold text-base">
            QR
          </div>
        );
      case 'ifood-lojas':
        return <IFoodLogoBadge size={40} />;
      case 'delivery-direto':
        return <DeliveryDiretoLogoBadge size={40} />;
      case 'totens-videosoft':
        return <VideoSoftLogoBadge size={40} />;
      default:
        return null;
    }
  };

  // Filter units matching current state, city, and unit selections
  const filteredUnits = useMemo(() => {
    return units.filter((u) => {
      if (selectedState !== 'all' && u.state.toUpperCase() !== selectedState.toUpperCase()) {
        return false;
      }
      if (selectedCity !== 'all' && u.city !== selectedCity) {
        return false;
      }
      if (selectedUnitId !== 'all' && u.id !== selectedUnitId) {
        return false;
      }
      return true;
    });
  }, [units, selectedState, selectedCity, selectedUnitId]);

  const filteredUnitIds = useMemo(() => filteredUnits.map((u) => u.id), [filteredUnits]);

  // Filter store internet by the selected units
  const filteredInternet = useMemo(() => {
    return storeInternet.filter((s) => filteredUnitIds.includes(s.unitId));
  }, [storeInternet, filteredUnitIds]);

  // Filter alerts by the selected units
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (!a.unitId) return true; // Global alerts always show
      return filteredUnitIds.includes(a.unitId);
    });
  }, [alerts, filteredUnitIds]);

  const activeFilteredAlerts = filteredAlerts.filter((a) => !a.resolved);

  // Helper to count active alerts per system for filtered units
  const getAlertsForSystem = (systemId: SystemId) => {
    return filteredAlerts.filter((a) => a.systemId === systemId && !a.resolved);
  };

  // Evaluate status of each system for the filtered units
  const getSystemStatusForFilter = (system: MonitoredSystem) => {
    if (selectedUnitId !== 'all' || selectedCity !== 'all' || selectedState !== 'all') {
      const matchingUnitStatuses = system.unitStatuses.filter((u) => filteredUnitIds.includes(u.unitId));
      if (matchingUnitStatuses.length > 0) {
        const hasCritical = matchingUnitStatuses.some((u) => u.status === 'critical');
        if (hasCritical) return 'critical';
        const hasWarning = matchingUnitStatuses.some((u) => u.status === 'warning');
        if (hasWarning) return 'warning';
        return 'operational';
      }
    }
    return system.overallStatus;
  };

  // Check store internet summary
  const offlineStoresCount = filteredInternet.filter((s) => s.status === 'offline').length;
  const warningStoresCount = filteredInternet.filter((s) => s.status === 'warning').length;
  const isInternetOk = offlineStoresCount === 0;

  // General counts
  const totalSystems = systems.length;
  const operationalSystems = systems.filter((s) => getSystemStatusForFilter(s) === 'operational').length;
  const totalActiveAlerts = activeFilteredAlerts.length;
  const isAllGreen = operationalSystems === totalSystems && totalActiveAlerts === 0 && offlineStoresCount === 0;

  // Label describing the current active filter
  const filterSummaryLabel = useMemo(() => {
    if (selectedUnitId !== 'all') {
      const u = units.find((x) => x.id === selectedUnitId);
      return u ? `${u.name} (${u.city} - ${u.state})` : 'Loja Selecionada';
    }
    if (selectedCity !== 'all') {
      return `Cidade: ${selectedCity} (${filteredUnits.length} lojas)`;
    }
    if (selectedState !== 'all') {
      return `Estado: ${selectedState} (${filteredUnits.length} lojas)`;
    }
    return `Todas as ${units.length} Lojas`;
  }, [selectedUnitId, selectedCity, selectedState, units, filteredUnits]);

  // Average latency for internet links
  const avgInternetPing = useMemo(() => {
    if (filteredInternet.length === 0) return 18;
    const total = filteredInternet.reduce((acc, s) => acc + (s.primaryLink?.latencyMs || 20), 0);
    return Math.round(total / filteredInternet.length);
  }, [filteredInternet]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* 1. TOP EXECUTIVE HEADER WITH LIVE STATUS & ACTIONS */}
      <div
        className={`p-5 sm:p-6 rounded-3xl border transition-all ${
          darkMode
            ? 'bg-[#291215] border-[#471E24] text-amber-50 shadow-xl'
            : 'bg-white border-amber-900/15 text-[#2D1316] shadow-sm'
        }`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#E67E22]/15 text-[#E67E22] font-mono">
                Painel Rápido · Visão Geral
              </span>
              <span className="text-xs text-stone-700 dark:text-amber-200/60 flex items-center gap-1 font-mono font-bold">
                <Clock className="w-3.5 h-3.5" />
                {lastCheckedTime
                  ? `Atualizado às ${new Date(lastCheckedTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                  : 'Tempo real ativo'}
              </span>
            </div>

            <div className="flex items-center gap-3 flex-wrap pt-0.5">
              <h2 className="text-2xl sm:text-3xl font-black font-serif tracking-tight text-stone-950 dark:text-white">
                Status dos Sistemas
              </h2>
              <span className="text-xs font-mono font-extrabold px-3 py-1 rounded-full bg-stone-200/80 dark:bg-white/10 text-stone-900 dark:text-amber-200 border border-stone-300 dark:border-white/10">
                {filterSummaryLabel}
              </span>
            </div>
            <p className="text-xs text-stone-700 dark:text-amber-100/70 font-medium">
              Monitoramento prioritário em tempo real dos 5 sistemas integrados e conectividade das lojas.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
            <button
              id="btn-quick-check-now"
              onClick={onTriggerCheck}
              disabled={isChecking}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs transition-all shadow-xs cursor-pointer ${
                darkMode
                  ? 'bg-white/10 hover:bg-white/15 text-amber-100 border border-white/10'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-950 border border-stone-300'
              } disabled:opacity-50`}
            >
              <RefreshCw className={`w-4 h-4 text-[#E67E22] ${isChecking ? 'animate-spin' : ''}`} />
              <span>{isChecking ? 'Verificando...' : 'Verificar Agora'}</span>
            </button>

            <button
              id="btn-go-to-detailed-dashboard"
              onClick={() => onNavigateToDetails()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E67E22] hover:bg-[#D35400] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Painel Detalhado</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Status Bar Strip */}
        <div
          className={`mt-4 pt-3.5 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
            darkMode ? 'border-white/10' : 'border-stone-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isAllGreen ? (
              <>
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-emerald-950 dark:text-emerald-400">
                  Operação Normal: Todos os 5 sistemas e links de internet 100% operacionais
                </span>
              </>
            ) : (
              <>
                <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                <span className="font-bold text-red-950 dark:text-red-400">
                  Atenção: Existem incidentes ou oscilações ativas no escopo selecionado
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 text-stone-800 dark:text-amber-200/60 font-mono text-[11px] font-bold">
            <span>
              Sistemas OK: <b className="text-emerald-700 dark:text-emerald-400 font-black">{operationalSystems}/{totalSystems}</b>
            </span>
            <span>·</span>
            <span>
              Alertas Ativos: <b className={totalActiveAlerts > 0 ? 'text-amber-700 dark:text-amber-400 font-black' : 'text-stone-700 dark:text-stone-300 font-black'}>{totalActiveAlerts}</b>
            </span>
            <span>·</span>
            <span>
              Internet Lojas: <b className={offlineStoresCount > 0 ? 'text-red-700 dark:text-red-400 font-black' : 'text-emerald-700 dark:text-emerald-400 font-black'}>{filteredInternet.length - offlineStoresCount}/{filteredInternet.length} Online</b>
            </span>
          </div>
        </div>
      </div>

      {/* 2. FILTER BAR (STATE, CITY, STORE) TO QUICKLY FILTER THE 2-COLUMN CARDS */}
      <UnitFilterBar
        darkMode={darkMode}
        units={units}
        selectedUnitId={selectedUnitId}
        onSelectUnit={onSelectUnit}
        selectedState={selectedState}
        onSelectState={onSelectState}
        selectedCity={selectedCity}
        onSelectCity={onSelectCity}
        totalSystemsCount={systems.length}
        warningSystemsCount={systems.length - operationalSystems}
      />

      {/* 3. PRIMARY HIGHLIGHT: TWO-COLUMN SYSTEM STATUS CARDS AT THE TOP */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#E67E22]" />
            <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-stone-950 dark:text-amber-100 font-serif">
              Status Operacional dos Sistemas
            </h3>
            <span className="text-xs font-mono font-bold text-[#E67E22] bg-[#E67E22]/10 px-2 py-0.5 rounded-md border border-[#E67E22]/20">
              {operationalSystems} de {totalSystems} Operacionais
            </span>
          </div>
          <span className="text-xs text-stone-600 dark:text-amber-200/50 font-medium">
            Design em 2 Colunas · Clique no card para diagnóstico completo
          </span>
        </div>

        {/* 2-COLUMN GRID (User Request: "nos cards de status do sistema faça design em duas colunas e leve os cards para o topo da pagina do painel rapido, os cards de status devem ser a informação principal e em destaque") */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          {systems.map((sys) => {
            const sysAlerts = getAlertsForSystem(sys.id);
            const hasAlerts = sysAlerts.length > 0;
            const status = getSystemStatusForFilter(sys);
            const isOk = status === 'operational';

            // Latency average
            const avgLatency = Math.round(
              sys.checks.reduce((acc, c) => acc + (c.latencyMs || 0), 0) / (sys.checks.length || 1)
            );

            // Filtered units matching this system
            const matchingUnits = sys.unitStatuses.filter((u) => filteredUnitIds.includes(u.unitId));
            const operationalUnitsCount = matchingUnits.filter((u) => u.status === 'operational').length;
            const totalUnitsForSys = matchingUnits.length > 0 ? matchingUnits.length : filteredUnits.length;

            return (
              <div
                key={sys.id}
                id={`quick-status-card-${sys.id}`}
                className={`p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md ${
                  darkMode
                    ? status === 'critical'
                      ? 'bg-[#2E1216] border-red-500/50 hover:border-red-500'
                      : status === 'warning'
                      ? 'bg-[#2F171A] border-amber-500/50 hover:border-amber-500'
                      : 'bg-[#291215] hover:bg-[#32161A] border-[#471E24] hover:border-[#E67E22]/50'
                    : status === 'critical'
                    ? 'bg-red-50/50 border-red-300 hover:border-red-400'
                    : status === 'warning'
                    ? 'bg-amber-50/50 border-amber-300 hover:border-amber-400'
                    : 'bg-white hover:bg-stone-50/90 border-amber-900/15 hover:border-[#E67E22]/50'
                }`}
              >
                {/* Top Section: Icon, Title, Category & Big Status Pill */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="shrink-0 mt-0.5">{getSystemIcon(sys.id)}</div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-600 dark:text-amber-200/60 bg-stone-200/70 dark:bg-white/5 px-2 py-0.5 rounded-md">
                          {sys.provider}
                        </span>
                        <span className="text-[10px] text-stone-500 dark:text-amber-200/40">
                          {sys.category}
                        </span>
                      </div>
                      <h4 className="text-lg font-black font-serif text-stone-950 dark:text-amber-50 truncate mt-1">
                        {sys.name}
                      </h4>
                      <p className="text-xs text-stone-600 dark:text-amber-100/60 line-clamp-1 mt-0.5">
                        {sys.description}
                      </p>
                    </div>
                  </div>

                  {/* Main Highlighted Status Pill */}
                  <div className="shrink-0">
                    {isOk ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs font-black font-mono shadow-xs">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>OPERACIONAL</span>
                      </div>
                    ) : status === 'warning' ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-900 dark:text-amber-300 text-xs font-black font-mono animate-pulse shadow-xs">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>ATENÇÃO</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/50 text-red-900 dark:text-red-300 text-xs font-black font-mono animate-pulse shadow-xs">
                        <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>FORA DO AR</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Middle Section: 4-Metric Grid for Quick Diagnostic */}
                <div
                  className={`p-3 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs ${
                    darkMode
                      ? 'bg-black/25 border-white/5'
                      : 'bg-stone-50 border-stone-200/80'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                      Resposta
                    </span>
                    <div className="flex items-center gap-1 font-mono font-black text-stone-900 dark:text-amber-50">
                      <Zap className="w-3 h-3 text-[#E67E22]" />
                      <span>{avgLatency}ms</span>
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                      Uptime 24h
                    </span>
                    <div className="flex items-center gap-1 font-mono font-black text-emerald-700 dark:text-emerald-400">
                      <Activity className="w-3 h-3" />
                      <span>{sys.uptime24h}%</span>
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                      Lojas Ativas
                    </span>
                    <div className="font-mono font-black text-stone-900 dark:text-amber-50">
                      {operationalUnitsCount}/{totalUnitsForSys}
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                      Alertas
                    </span>
                    {hasAlerts ? (
                      <div className="flex items-center gap-1 font-mono font-black text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        <span>{sysAlerts.length} ativo{sysAlerts.length > 1 ? 's' : ''}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 font-mono font-black text-emerald-700 dark:text-emerald-400">
                        <Check className="w-3 h-3" />
                        <span>Nenhum</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sub-checks preview pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 mr-1">
                    Checagens:
                  </span>
                  {sys.checks.slice(0, 3).map((chk) => (
                    <span
                      key={chk.id}
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                        chk.status === 'operational'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                          : chk.status === 'warning'
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-300'
                          : 'bg-red-500/15 border-red-500/30 text-red-800 dark:text-red-300'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span>{chk.name}</span>
                    </span>
                  ))}
                  {sys.checks.length > 3 && (
                    <span className="text-[10px] font-mono text-stone-500 dark:text-amber-200/50">
                      +{sys.checks.length - 3} mais
                    </span>
                  )}
                </div>

                {/* Bottom Footer: Details Link Button */}
                <div className="pt-2 border-t border-stone-200/60 dark:border-white/5 flex items-center justify-between">
                  <span className="text-[11px] text-stone-500 dark:text-amber-200/40 font-mono">
                    Última verificação: {new Date(sys.lastVerifiedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </span>

                  <button
                    id={`btn-view-details-${sys.id}`}
                    onClick={() => onNavigateToDetails(sys.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-100 hover:bg-[#E67E22] hover:text-white dark:bg-white/10 dark:hover:bg-[#E67E22] text-stone-900 dark:text-amber-100 text-xs font-black border border-stone-300 dark:border-transparent transition-all cursor-pointer group shadow-2xs"
                  >
                    <span>Ver Diagnóstico Completo</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* CARD 6: CONECTIVIDADE & INTERNET INFRASTRUCTURE (2-COLUMN COMPANION) */}
          <div
            id="quick-status-card-internet"
            className={`p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md ${
              darkMode
                ? !isInternetOk
                  ? 'bg-[#2E1216] border-red-500/50 hover:border-red-500'
                  : warningStoresCount > 0
                  ? 'bg-[#2F171A] border-amber-500/50 hover:border-amber-500'
                  : 'bg-[#291215] hover:bg-[#32161A] border-[#471E24] hover:border-[#E67E22]/50'
                : !isInternetOk
                ? 'bg-red-50/50 border-red-300 hover:border-red-400'
                : warningStoresCount > 0
                ? 'bg-amber-50/50 border-amber-300 hover:border-amber-400'
                : 'bg-white hover:bg-stone-50/90 border-amber-900/15 hover:border-[#E67E22]/50'
            }`}
          >
            {/* Top Section: Icon, Title & Status Pill */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Wifi className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-600 dark:text-amber-200/60 bg-stone-200/70 dark:bg-white/5 px-2 py-0.5 rounded-md">
                      TELEMETRIA
                    </span>
                    <span className="text-[10px] text-stone-500 dark:text-amber-200/40">
                      Rede & Links Locais
                    </span>
                  </div>
                  <h4 className="text-lg font-black font-serif text-stone-950 dark:text-amber-50 truncate mt-1">
                    Conectividade & Internet das Lojas
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-amber-100/60 line-clamp-1 mt-0.5">
                    Fibra Óptica Dedicada + Backup Móvel 4G em {filteredInternet.length} unidades
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                {isInternetOk ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs font-black font-mono shadow-xs">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>ONLINE ({filteredInternet.length}/{filteredInternet.length})</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/50 text-red-900 dark:text-red-300 text-xs font-black font-mono animate-pulse shadow-xs">
                    <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>{offlineStoresCount} OFFLINE</span>
                  </div>
                )}
              </div>
            </div>

            {/* Middle Section: Diagnostic Metrics Grid */}
            <div
              className={`p-3 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs ${
                darkMode
                  ? 'bg-black/25 border-white/5'
                  : 'bg-stone-50 border-stone-200/80'
              }`}
            >
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                  Ping Médio
                </span>
                <div className="flex items-center gap-1 font-mono font-black text-stone-900 dark:text-amber-50">
                  <Zap className="w-3 h-3 text-[#E67E22]" />
                  <span>{avgInternetPing}ms</span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                  Fibra Principal
                </span>
                <div className="font-mono font-black text-emerald-700 dark:text-emerald-400">
                  {filteredInternet.filter((s) => s.primaryLink?.status === 'online').length}/{filteredInternet.length} OK
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                  Failover 4G
                </span>
                <div className="font-mono font-black text-emerald-700 dark:text-emerald-400">
                  {filteredInternet.filter((s) => s.failoverLink?.status === 'online').length}/{filteredInternet.length} Pronto
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 uppercase font-mono">
                  Oscilação
                </span>
                <div className={`font-mono font-black ${warningStoresCount + offlineStoresCount > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-amber-50'}`}>
                  {warningStoresCount + offlineStoresCount} lojas
                </div>
              </div>
            </div>

            {/* Sub-checks preview pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold text-stone-500 dark:text-amber-200/50 mr-1">
                Serviços:
              </span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <Radio className="w-2.5 h-2.5" />
                <span>ICMP Heartbeat 30s</span>
              </span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>Failover Automático</span>
              </span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <Check className="w-2.5 h-2.5" />
                <span>Roteamento Mikrotik</span>
              </span>
            </div>

            {/* Bottom Footer: Details Link Button */}
            <div className="pt-2 border-t border-stone-200/60 dark:border-white/5 flex items-center justify-between">
              <span className="text-[11px] text-stone-500 dark:text-amber-200/40 font-mono">
                {filteredInternet.length} links monitorados 24/7
              </span>

              <button
                id="btn-view-details-internet"
                onClick={onNavigateToInternet}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-100 hover:bg-[#E67E22] hover:text-white dark:bg-white/10 dark:hover:bg-[#E67E22] text-stone-900 dark:text-amber-100 text-xs font-black border border-stone-300 dark:border-transparent transition-all cursor-pointer group shadow-2xs"
              >
                <span>Painel de Internet das Lojas</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ACTIVE INCIDENTS BANNER (IF ALERTS EXIST FOR THIS SCOPE, PLACED DIRECTLY BELOW CARDS) */}
      {activeFilteredAlerts.length > 0 && onResolveAlert && onOpenWhatsAppAlert && (
        <div className="pt-2">
          <div className="mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold font-serif uppercase tracking-wider text-stone-900 dark:text-amber-200">
              Ocorrências & Alertas Pendentes
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30">
              {activeFilteredAlerts.length}
            </span>
          </div>

          <AlertsBanner
            darkMode={darkMode}
            alerts={activeFilteredAlerts}
            onResolveAlert={onResolveAlert}
            onOpenWhatsAppAlert={onOpenWhatsAppAlert}
            onToggleReadAlert={onToggleReadAlert}
            onMarkAllAsRead={onMarkAllAsRead}
            allowedUnitIds={filteredUnitIds}
            filterLabel={filterSummaryLabel}
          />
        </div>
      )}
    </div>
  );
};

