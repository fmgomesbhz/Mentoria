import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Activity,
  Server,
  Clock,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  Store,
} from 'lucide-react';
import { MonitoredSystem, StoreUnit } from '../types';
import { DeliveryDiretoLogoBadge, IFoodLogoBadge, SaiposLogoBadge, VideoSoftLogoBadge } from './MeatzIcons';

interface SystemCardProps {
  darkMode: boolean;
  system: MonitoredSystem;
  units: StoreUnit[];
  onTriggerCheck: (systemId: string) => void;
  isChecking: boolean;
  onOpenMethodology: (systemId: string) => void;
  filterUnitId?: string;
  allowedUnitIds?: string[];
}

export const SystemCard: React.FC<SystemCardProps> = ({
  darkMode,
  system,
  units,
  onTriggerCheck,
  isChecking,
  onOpenMethodology,
  filterUnitId,
  allowedUnitIds,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<'checks' | 'units' | 'methodology'>('checks');

  const getSystemIcon = (id: string) => {
    switch (id) {
      case 'saipos-main':
        return <SaiposLogoBadge size={36} />;
      case 'saipos-cardapio':
        return (
          <div className="w-9 h-9 rounded-xl bg-[#E67E22] flex items-center justify-center text-white shadow-sm font-bold text-xs">
            QR
          </div>
        );
      case 'ifood-lojas':
        return <IFoodLogoBadge size={36} />;
      case 'delivery-direto':
        return <DeliveryDiretoLogoBadge size={36} />;
      case 'totens-videosoft':
        return <VideoSoftLogoBadge size={36} />;
      default:
        return <Server className="w-7 h-7 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'operational':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            OPERACIONAL
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-950 dark:text-amber-300 border border-amber-500/30 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            ATENÇÃO
          </span>
        );
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-red-500/20 text-red-950 dark:text-red-300 border border-red-500/30">
            <XCircle className="w-3.5 h-3.5 text-red-600" />
            CRÍTICO
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-500/15 text-slate-700">
            EM TESTE
          </span>
        );
    }
  };

  const filteredUnitStatuses = system.unitStatuses.filter((u) => {
    if (filterUnitId && filterUnitId !== 'all' && u.unitId !== filterUnitId) {
      return false;
    }
    if (allowedUnitIds && allowedUnitIds.length > 0 && !allowedUnitIds.includes(u.unitId)) {
      return false;
    }
    return true;
  });

  return (
    <div
      id={`system-card-${system.id}`}
      className={`rounded-2xl transition-all duration-200 border shadow-sm ${
        darkMode
          ? 'bg-[#291215] border-[#441C21] text-amber-50'
          : 'bg-[#FFFDFB] border-amber-900/15 text-[#2D1316]'
      } overflow-hidden`}
    >
      {/* Card Header */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 dark:border-white/5">
        <div className="flex items-start sm:items-center gap-3.5">
          {getSystemIcon(system.id)}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold font-serif tracking-tight leading-tight text-stone-950 dark:text-amber-50">
                {system.name}
              </h3>
              {getStatusBadge(system.overallStatus)}
            </div>
            <p className="text-xs text-stone-900 dark:text-amber-200/60 mt-0.5 max-w-xl font-bold">
              {system.description}
            </p>
          </div>
        </div>

        {/* Right Header Stats & Buttons */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-black/5 dark:border-white/5">
          <div className="text-right pr-2">
            <div className="text-[10px] uppercase font-mono tracking-wider text-stone-900 dark:text-amber-200/50 font-black">
              Uptime 24h
            </div>
            <div className="text-sm font-black font-mono text-emerald-950 dark:text-emerald-400">
              {system.uptime24h}%
            </div>
          </div>

          <button
            id={`btn-check-${system.id}`}
            onClick={() => onTriggerCheck(system.id)}
            disabled={isChecking}
            title="Executar verificação imediata deste sistema"
            className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-[#E67E22] dark:text-amber-400 border border-[#E67E22]/30 transition-all active:scale-95 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
          </button>

          <button
            id={`btn-methodology-${system.id}`}
            onClick={() => onOpenMethodology(system.id)}
            title="Ver método técnico de verificação"
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 dark:border-transparent dark:bg-white/10 dark:hover:bg-white/15 text-stone-950 dark:text-amber-200 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-xl text-stone-900 hover:text-black dark:text-stone-300 dark:hover:text-amber-100 transition-colors cursor-pointer"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Content Body */}
      {expanded && (
        <div>
          {/* Sub-tabs */}
          <div className="flex items-center gap-2 px-4 sm:px-5 pt-3 border-b border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-black/20">
            <button
              onClick={() => setActiveTab('checks')}
              className={`pb-2.5 px-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'checks'
                  ? 'border-[#E67E22] text-[#C25600] dark:text-amber-400 font-extrabold'
                  : 'border-transparent text-stone-900 dark:text-amber-200/60 hover:text-black font-bold'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Rotinas de Verificação ({system.checks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('units')}
              className={`pb-2.5 px-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'units'
                  ? 'border-[#E67E22] text-[#C25600] dark:text-amber-400 font-extrabold'
                  : 'border-transparent text-stone-900 dark:text-amber-200/60 hover:text-black font-bold'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Status por Unidade ({filteredUnitStatuses.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('methodology')}
              className={`pb-2.5 px-2 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'methodology'
                  ? 'border-[#E67E22] text-[#C25600] dark:text-amber-400 font-extrabold'
                  : 'border-transparent text-stone-900 dark:text-amber-200/60 hover:text-black font-bold'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Como é validado?</span>
            </button>
          </div>

          {/* Tab 1: Detailed Checks */}
          {activeTab === 'checks' && (
            <div className="p-4 sm:p-5 space-y-3">
              {system.checks.map((chk) => (
                <div
                  key={chk.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    chk.status === 'warning'
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : chk.status === 'critical'
                      ? 'bg-red-500/10 border-red-500/30'
                      : darkMode
                      ? 'bg-[#31171A]/60 border-[#472025]'
                      : 'bg-stone-50/90 border-stone-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {chk.status === 'operational' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : chk.status === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-black text-stone-950 dark:text-white">{chk.name}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-stone-900 dark:text-amber-200/60 font-mono font-bold">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(chk.lastChecked).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-black text-stone-950 dark:text-white">
                        {chk.latencyMs}ms
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-900 dark:text-amber-100/90 leading-relaxed pl-6 font-bold">
                    {chk.message}
                  </p>

                  {chk.technicalDetails && (
                    <div className="mt-2 ml-6 text-[11px] font-mono text-stone-950 dark:text-amber-200/60 bg-black/5 dark:bg-black/30 px-2 py-1 rounded font-bold">
                      {chk.technicalDetails}
                    </div>
                  )}

                  {chk.recommendedAction && (
                    <div className="mt-2 ml-6 p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-950 dark:text-amber-200 text-xs font-bold">
                      <strong>Ação recomendada:</strong> {chk.recommendedAction}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: Units Breakdown */}
          {activeTab === 'units' && (
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredUnitStatuses.map((unit) => (
                  <div
                    key={unit.unitId}
                    className={`p-3 rounded-xl border text-xs transition-all ${
                      unit.status === 'warning'
                        ? 'bg-amber-500/10 border-amber-500/30'
                        : unit.status === 'critical'
                        ? 'bg-red-500/10 border-red-500/30'
                        : darkMode
                        ? 'bg-[#31171A]/40 border-[#472025]'
                        : 'bg-stone-50 border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-bold">
                      <span className="text-stone-950 dark:text-amber-50">{unit.unitName}</span>
                      {unit.status === 'operational' ? (
                        <span className="text-emerald-950 dark:text-emerald-400 font-black">OK</span>
                      ) : unit.status === 'warning' ? (
                        <span className="text-amber-950 dark:text-amber-400 font-black flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600" /> Atenção
                        </span>
                      ) : (
                        <span className="text-red-950 dark:text-red-400 font-black">Falha</span>
                      )}
                    </div>
                    <p className="text-stone-900 dark:text-amber-200/70 text-[11px] leading-snug font-bold">
                      {unit.details}
                    </p>
                    {unit.extraMetrics && (
                      <div className="mt-2 pt-2 border-t border-black/10 dark:border-white/5 flex flex-wrap gap-2 text-[10px] font-mono text-stone-900 dark:text-amber-200/60 font-bold">
                        {Object.entries(unit.extraMetrics).map(([k, v]) => (
                          <span key={k} className="bg-black/5 dark:bg-white/10 px-1.5 py-0.5 rounded border border-black/5 dark:border-white/5">
                            {k}: <strong className="text-stone-950 dark:text-amber-100 font-black">{v}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Quick Methodology Preview */}
          {activeTab === 'methodology' && (
            <div className="p-4 sm:p-5 text-xs space-y-3">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <h4 className="font-bold text-amber-950 dark:text-amber-300 mb-1">
                  Metodologia de Verificação para {system.shortName}
                </h4>
                <p className="text-stone-900 dark:text-amber-100/90 leading-relaxed font-medium">
                  {system.verificationMethodology.overview}
                </p>
              </div>

              <div>
                <strong className="block text-stone-900 dark:text-amber-200 mb-1 font-bold">
                  Endpoints e Ferramentas Utilizadas:
                </strong>
                <ul className="space-y-1 font-mono text-[11px] bg-black/5 dark:bg-black/30 p-2.5 rounded-lg border border-black/5 dark:border-white/5">
                  {system.verificationMethodology.endpointsOrTools.map((tool, idx) => (
                    <li key={idx} className="text-stone-900 dark:text-amber-100 font-medium">
                      • {tool}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onOpenMethodology(system.id)}
                className="mt-2 text-[#C25600] dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Abrir documentação técnica completa deste método</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
