import React from 'react';
import { Menu, Moon, Sun, RefreshCw, Bell, ShieldCheck, AlertTriangle } from 'lucide-react';
import { MeatzLogo } from './MeatzIcons';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleSidebar: () => void;
  sidebarOpen?: boolean;
  onTriggerCheck: () => void;
  isChecking: boolean;
  activeAlertsCount: number;
  onOpenAlerts: () => void;
  lastExecutionTime: string | null;
  countdownSeconds: number;
  onGoToHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  onToggleDarkMode,
  onToggleSidebar,
  sidebarOpen = true,
  onTriggerCheck,
  isChecking,
  activeAlertsCount,
  onOpenAlerts,
  lastExecutionTime,
  countdownSeconds,
  onGoToHome,
}) => {
  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <header
      id="main-header"
      className={`w-full transition-colors duration-200 border-b ${
        darkMode
          ? 'bg-[#2A1114] border-[#451B20] text-[#FDF8F5]'
          : 'bg-[#381619] border-[#4A1D22] text-[#FFF9F3]'
      } px-4 py-3 sm:px-6 sm:py-4 shadow-md sticky top-0 z-40`}
    >
      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left Side: Sidebar Toggle & App Brand */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <button
            id="btn-toggle-sidebar"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? "Recolher menu lateral" : "Mostrar menu lateral"}
            title={sidebarOpen ? "Recolher menu lateral" : "Mostrar menu lateral"}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              sidebarOpen
                ? 'bg-white/20 text-white shadow-inner ring-1 ring-white/30'
                : 'bg-white/10 hover:bg-white/15 text-amber-100'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={onGoToHome}
            className="flex items-center gap-3 cursor-pointer group select-none"
            role="button"
            tabIndex={0}
            title="Ir para o Painel de Início"
          >
            <MeatzLogo size={42} />
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold tracking-widest uppercase text-amber-300/90 font-mono group-hover:text-white transition-colors">
                MEATZ BURGER · SUPORTE ÀS UNIDADES
              </div>
              <h1 className="text-xl sm:text-2xl font-black font-serif tracking-tight flex items-center gap-1.5 leading-none mt-0.5 text-[#FFF9F3] dark:text-[#FDF8F5]">
                <span className="text-[#FFF9F3] dark:text-[#FDF8F5]">Central de</span> <span className="text-[#E67E22] drop-shadow-sm">Monitoramento</span>
              </h1>
            </div>
          </div>

          {/* Mobile Right Icons */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="btn-alerts-mobile"
              onClick={onOpenAlerts}
              className={`relative p-2 rounded-xl border transition-colors ${
                activeAlertsCount > 0
                  ? 'bg-red-500/20 border-red-400 text-red-300'
                  : 'bg-white/10 border-white/15 text-amber-100'
              }`}
            >
              <Bell className="w-4 h-4" />
              {activeAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                  {activeAlertsCount}
                </span>
              )}
            </button>
            <button
              id="btn-dark-mode-mobile"
              onClick={onToggleDarkMode}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Center/Right Status & Action Controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* Active Timer Pill */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-amber-100">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span>
              Rotina ativa:{' '}
              <strong className="text-white font-mono">{formatCountdown(countdownSeconds)}</strong>
            </span>
          </div>

          {/* Quick Check Button */}
          <button
            id="btn-header-verify-now"
            onClick={onTriggerCheck}
            disabled={isChecking}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
              isChecking
                ? 'bg-amber-700/50 text-white/70 cursor-not-allowed'
                : 'bg-[#E67E22] hover:bg-[#D35400] text-white active:scale-95 cursor-pointer'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            {isChecking ? 'Verificando...' : 'Verificar Agora'}
          </button>

          {/* Alerts Counter Button */}
          <button
            id="btn-header-alerts"
            onClick={onOpenAlerts}
            className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              activeAlertsCount > 0
                ? 'bg-red-500/20 border-red-400/60 text-red-200 hover:bg-red-500/30'
                : 'bg-white/10 border-white/15 text-amber-100 hover:bg-white/15'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${activeAlertsCount > 0 ? 'text-red-400' : 'text-amber-300'}`} />
            <span>Alertas</span>
            {activeAlertsCount > 0 && (
              <span className="bg-red-600 text-white font-bold px-1.5 py-0.2 rounded-full text-[10px]">
                {activeAlertsCount}
              </span>
            )}
          </button>

          {/* Dark Mode Switcher */}
          <button
            id="btn-header-toggle-dark-mode"
            onClick={onToggleDarkMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-amber-100 font-medium transition-colors cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                <span>Modo claro</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Modo escuro</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
