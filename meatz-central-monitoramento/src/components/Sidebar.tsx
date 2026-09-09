import React from 'react';
import {
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Sliders,
  BookOpen,
  QrCode,
  Layers,
  Printer,
  CheckCircle2,
  XCircle,
  X,
  Activity,
  Wifi,
  LayoutDashboard,
  SlidersHorizontal,
} from 'lucide-react';
import { MonitoredSystem, SystemId } from '../types';
import {
  MeatzLogo,
  DeliveryDiretoLogoBadge,
  IFoodLogoBadge,
  SaiposLogoBadge,
  VideoSoftLogoBadge,
} from './MeatzIcons';

interface SidebarProps {
  darkMode: boolean;
  systems: MonitoredSystem[];
  activeView: string;
  onSelectView: (view: string) => void;
  selectedSystemId: SystemId | 'all';
  onSelectSystem: (id: SystemId | 'all') => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  unresolvedAlertsCount: number;
  onOpenAdminModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  darkMode,
  systems,
  activeView,
  onSelectView,
  selectedSystemId,
  onSelectSystem,
  isOpen,
  onCloseMobile,
  unresolvedAlertsCount,
  onOpenAdminModal,
}) => {
  const getSystemIcon = (id: SystemId) => {
    switch (id) {
      case 'saipos-main':
        return <SaiposLogoBadge size={28} />;
      case 'saipos-cardapio':
        return (
          <div className="w-7 h-7 rounded-xl bg-[#E67E22] flex items-center justify-center text-white shadow-sm">
            <QrCode className="w-4 h-4" />
          </div>
        );
      case 'ifood-lojas':
        return <IFoodLogoBadge size={28} />;
      case 'delivery-direto':
        return <DeliveryDiretoLogoBadge size={28} />;
      case 'totens-videosoft':
        return <VideoSoftLogoBadge size={28} />;
      default:
        return <Layers className="w-4 h-4 text-amber-200" />;
    }
  };

  const getStatusDot = (status: string) => {
    switch (status) {
      case 'operational':
        return <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" title="Operacional" />;
      case 'warning':
        return <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-pulse" title="Atenção" />;
      case 'critical':
        return <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" title="Crítico" />;
      default:
        return <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />;
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-xs"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="sidebar-navigation"
        className={`fixed md:sticky top-0 md:top-[65px] left-0 h-full md:h-[calc(100vh-65px)] z-40 transition-all duration-300 ease-in-out flex flex-col justify-between shrink-0 shadow-xl md:shadow-none border-r ${
          darkMode
            ? 'bg-[#240E11] border-[#3D171B] text-[#F3ECE6]'
            : 'bg-[#351518] border-[#461C20] text-[#FFF9F3]'
        } ${
          isOpen
            ? 'w-72 translate-x-0 opacity-100 pointer-events-auto'
            : 'w-0 -translate-x-full opacity-0 pointer-events-none md:w-0 border-r-0 overflow-hidden'
        }`}
      >
        <div className="w-72 flex-1 overflow-y-auto px-4 py-5 custom-scrollbar">
          {/* Brand header in sidebar */}
          <div className="flex items-center justify-between px-2 pb-4 mb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <MeatzLogo size={36} />
              <div>
                <div className="text-[10px] font-bold tracking-widest text-[#E67E22] uppercase font-mono">
                  MEATZ BURGER
                </div>
                <div className="text-sm font-black font-serif text-white tracking-tight leading-none">
                  Painel de Controle
                </div>
              </div>
            </div>
            <button
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-amber-200/80 hover:text-white hover:bg-white/10 md:hidden transition-colors cursor-pointer"
              title="Fechar menu"
              aria-label="Fechar menu lateral"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary View Selectors */}
          <div className="space-y-1.5 mb-4 pb-4 border-b border-white/10">
            <button
              id="sidebar-nav-overview"
              onClick={() => {
                onSelectView('overview');
                if (window.innerWidth < 768) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                activeView === 'overview'
                  ? 'bg-[#E67E22] text-white shadow-sm'
                  : 'hover:bg-white/10 text-amber-100/90'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Painel Rápido (Início)</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/20 text-white font-bold">
                Padrão
              </span>
            </button>

            <button
              id="sidebar-nav-detailed"
              onClick={() => {
                onSelectView('dashboard');
                onSelectSystem('all');
                if (window.innerWidth < 768) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                activeView === 'dashboard'
                  ? 'bg-[#4B1E22] text-white ring-1 ring-[#E67E22]/60'
                  : 'hover:bg-white/10 text-amber-100/90'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4 text-[#E67E22]" />
                <span>Monitoramento Detalhado</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-amber-200">
                Aba 2
              </span>
            </button>
          </div>

          {/* Section Header */}
          <div className="flex items-center justify-between mb-3 px-2">
            <span className="text-[11px] font-bold tracking-widest text-[#E67E22] uppercase font-mono">
              CATEGORIAS & SISTEMAS
            </span>
            <button
              onClick={() => {
                onSelectView('dashboard');
                onSelectSystem('all');
              }}
              className="text-[11px] text-amber-200/80 hover:text-white transition-colors cursor-pointer"
            >
              Ver Todos
            </button>
          </div>

          {/* Systems List */}
          <nav className="space-y-1">
            {systems.map((sys) => {
              const isSelected = activeView === 'dashboard' && selectedSystemId === sys.id;
              return (
                <button
                  key={sys.id}
                  id={`sidebar-item-${sys.id}`}
                  onClick={() => {
                    onSelectView('dashboard');
                    onSelectSystem(sys.id);
                    if (window.innerWidth < 768) onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all duration-150 group cursor-pointer ${
                    isSelected
                      ? 'bg-[#4B1E22] text-white shadow-sm ring-1 ring-[#E67E22]/60'
                      : 'hover:bg-white/10 text-amber-100/90'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {getSystemIcon(sys.id)}
                    <div className="truncate">
                      <div className="text-sm font-semibold truncate flex items-center gap-1.5 text-white">
                        <span>{sys.shortName}</span>
                      </div>
                      <div className="text-[11px] text-amber-200/85 truncate flex items-center gap-1 font-medium">
                        {getStatusDot(sys.overallStatus)}
                        <span>{sys.provider}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-amber-200 bg-white/10 px-2 py-0.5 rounded-md font-bold">
                      {sys.badgeCount}
                    </span>
                    <ChevronRight className="w-4 h-4 text-amber-200/70 group-hover:text-amber-200 transition-colors" />
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Operational Secondary Sections */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <span className="px-2 text-[11px] font-bold tracking-widest text-[#E67E22] uppercase font-mono block mb-2">
              GESTÃO OPERACIONAL
            </span>

            <div className="space-y-1">
              <button
                id="btn-nav-alerts"
                onClick={() => {
                  onSelectView('alerts');
                  if (window.innerWidth < 768) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                  activeView === 'alerts'
                    ? 'bg-[#4B1E22] text-white ring-1 ring-[#E67E22]/60'
                    : 'hover:bg-white/10 text-amber-100/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className={`w-4 h-4 ${unresolvedAlertsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
                  <span>Central de Alertas</span>
                </div>
                {unresolvedAlertsCount > 0 && (
                  <span className="bg-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                    {unresolvedAlertsCount}
                  </span>
                )}
              </button>

              <button
                id="btn-nav-latency"
                onClick={() => {
                  onSelectView('latency');
                  if (window.innerWidth < 768) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                  activeView === 'latency'
                    ? 'bg-[#4B1E22] text-white ring-1 ring-[#E67E22]/60'
                    : 'hover:bg-white/10 text-amber-100/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Activity className="w-4 h-4 text-[#E67E22]" />
                  <span>Histórico de Latência 24h</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/20 px-1.5 py-0.2 rounded">
                  Recharts
                </span>
              </button>

              <button
                id="btn-nav-logs"
                onClick={() => {
                  onSelectView('logs');
                  if (window.innerWidth < 768) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                  activeView === 'logs'
                    ? 'bg-[#4B1E22] text-white ring-1 ring-[#E67E22]/60'
                    : 'hover:bg-white/10 text-amber-100/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-sky-400" />
                  <span>Registro de Auditoria (Logs)</span>
                </div>
              </button>

              <button
                id="btn-nav-internet"
                onClick={() => {
                  onSelectView('internet');
                  if (window.innerWidth < 768) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                  activeView === 'internet'
                    ? 'bg-[#4B1E22] text-white ring-1 ring-[#E67E22]/60'
                    : 'hover:bg-white/10 text-amber-100/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Wifi className="w-4 h-4 text-emerald-400" />
                  <span>Infra de Internet (Lojas)</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/20 px-1.5 py-0.2 rounded">
                  8 Lojas
                </span>
              </button>

              <button
                id="btn-nav-methodology"
                onClick={() => {
                  onSelectView('methodology');
                  if (window.innerWidth < 768) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                  activeView === 'methodology'
                    ? 'bg-[#4B1E22] text-white ring-1 ring-[#E67E22]/60'
                    : 'hover:bg-white/10 text-amber-100/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <span>Métodos de Verificação (Guia)</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Button matching attached screenshot "MODO ADMIN" */}
        <div className="w-72 p-4 border-t border-white/10 bg-black/10">
          <button
            id="btn-sidebar-modo-admin"
            onClick={onOpenAdminModal}
            className="w-full py-2.5 px-4 rounded-xl border border-white/20 hover:border-amber-400/80 bg-[#381619]/80 hover:bg-[#4B1E22] text-amber-100 text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>MODO ADMIN & AGENTE</span>
          </button>
        </div>
      </aside>
    </>
  );
};
