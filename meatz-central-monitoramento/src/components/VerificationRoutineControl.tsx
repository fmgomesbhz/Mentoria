import React from 'react';
import {
  Clock,
  Play,
  Pause,
  RefreshCw,
  Bell,
  MessageSquare,
  Sliders,
  CheckCircle2,
  Calendar,
  Zap,
} from 'lucide-react';
import { MonitoringAgentConfig } from '../types';

interface VerificationRoutineControlProps {
  darkMode: boolean;
  config: MonitoringAgentConfig;
  onUpdateConfig: (newConfig: Partial<MonitoringAgentConfig>) => void;
  onTriggerCheck: () => void;
  isChecking: boolean;
  countdownSeconds: number;
  totalLogsToday: number;
}

export const VerificationRoutineControl: React.FC<VerificationRoutineControlProps> = ({
  darkMode,
  config,
  onUpdateConfig,
  onTriggerCheck,
  isChecking,
  countdownSeconds,
  totalLogsToday,
}) => {
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}m ${s < 10 ? '0' : ''}${s}s`;
  };

  return (
    <div
      id="verification-routine-panel"
      className={`rounded-2xl p-4 sm:p-5 mb-6 border shadow-xs transition-colors ${
        darkMode ? 'bg-[#2B1215] border-[#441C21] text-amber-50' : 'bg-white border-amber-900/10 text-[#2D1316]'
      }`}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left: Agent Identity and Status */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#E67E22] to-[#B95D11] text-white flex items-center justify-center shadow-sm shrink-0">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold font-serif tracking-tight text-stone-950 dark:text-amber-50">
                Agente de Verificação Automática
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                  config.isRunning
                    ? 'bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-stone-500/15 text-stone-950 dark:text-stone-400'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    config.isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-stone-700'
                  }`}
                />
                {config.isRunning ? 'ATIVO EM SEGUNDO PLANO' : 'PAUSADO'}
              </span>
            </div>
            <p className="text-xs text-stone-900 dark:text-amber-200/60 mt-0.5 font-bold">
              Monitora Saipos, Cardápio, iFood, Delivery Direto e Totens a cada intervalo configurado.
            </p>
          </div>
        </div>

        {/* Center: Interval Selector Pills (30 min or 60 min) */}
        <div className="flex flex-wrap items-center gap-2 bg-stone-100 dark:bg-black/20 p-1.5 rounded-xl border border-stone-200 dark:border-white/5">
          <span className="text-xs font-black text-stone-950 dark:text-amber-200/60 px-2 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#E67E22]" />
            <span>Frequência:</span>
          </span>

          <button
            onClick={() => onUpdateConfig({ intervalMinutes: 30 })}
            className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
              config.intervalMinutes === 30
                ? 'bg-[#E67E22] text-white shadow-xs'
                : 'text-stone-950 dark:text-amber-100 hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            A cada 30 min
          </button>

          <button
            onClick={() => onUpdateConfig({ intervalMinutes: 60 })}
            className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
              config.intervalMinutes === 60
                ? 'bg-[#E67E22] text-white shadow-xs'
                : 'text-stone-950 dark:text-amber-100 hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            A cada 1 hora
          </button>

          <button
            onClick={() => onUpdateConfig({ intervalMinutes: 5 })}
            title="Modo rápido de teste (5 min)"
            className={`px-2 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
              config.intervalMinutes === 5
                ? 'bg-amber-600 text-white'
                : 'text-stone-900 hover:text-black'
            }`}
          >
            Teste (5 min)
          </button>
        </div>

        {/* Right: Countdown & Trigger Controls */}
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 pt-3 lg:pt-0 border-black/10 dark:border-white/5">
          {/* Live countdown */}
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-900 dark:text-amber-200/50 font-black">
              Próxima checagem
            </div>
            <div className="text-sm font-black font-mono text-[#E67E22] dark:text-amber-400">
              {config.isRunning ? formatTime(countdownSeconds) : 'Pausado'}
            </div>
          </div>

          {/* Pause / Resume Button */}
          <button
            onClick={() => onUpdateConfig({ isRunning: !config.isRunning })}
            title={config.isRunning ? 'Pausar rotina automática' : 'Retomar rotina automática'}
            className="p-2.5 rounded-xl border border-stone-300 dark:border-white/10 bg-stone-100 hover:bg-stone-200 dark:bg-white/5 dark:hover:bg-white/10 text-stone-900 dark:text-amber-100 transition-colors cursor-pointer"
          >
            {config.isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-600" />}
          </button>

          {/* Instant Manual Trigger */}
          <button
            id="btn-routine-trigger-now"
            onClick={onTriggerCheck}
            disabled={isChecking}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
              isChecking
                ? 'bg-amber-700/60 text-white cursor-wait'
                : 'bg-[#E67E22] hover:bg-[#D35400] text-white active:scale-95'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            <span>{isChecking ? 'Executando...' : 'Checar Agora'}</span>
          </button>
        </div>
      </div>

      {/* Routine Metadata Bar */}
      <div className="mt-4 pt-3 border-t border-black/10 dark:border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-900 dark:text-amber-200/60 font-mono font-bold">
        <div className="flex items-center gap-4">
          <span>
            Última execução:{' '}
            <strong className="text-stone-950 dark:text-amber-100 font-black">
              {config.lastExecutionTime
                ? new Date(config.lastExecutionTime).toLocaleTimeString('pt-BR')
                : 'N/A'}
            </strong>
          </span>
          <span>
            Verificações hoje: <strong className="text-stone-950 dark:text-amber-100 font-black">{totalLogsToday}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-emerald-950 dark:text-emerald-400 font-black">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Alertas no WhatsApp: {config.notifyWhatsApp ? 'Ativo' : 'Desativado'}
          </span>
          <span className="text-stone-500">|</span>
          <span className="text-stone-950 font-black">Gestão: {config.managerPhone}</span>
        </div>
      </div>
    </div>
  );
};
