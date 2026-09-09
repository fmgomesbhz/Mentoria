import React from 'react';
import {
  AlertTriangle,
  XCircle,
  CheckCircle2,
  PhoneCall,
  MessageSquare,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Eye,
  EyeOff,
  CheckCheck,
} from 'lucide-react';
import { SystemAlert } from '../types';

interface AlertsBannerProps {
  darkMode: boolean;
  alerts: SystemAlert[];
  onResolveAlert: (id: string) => void;
  onOpenWhatsAppAlert: (alert: SystemAlert) => void;
  onToggleReadAlert?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  allowedUnitIds?: string[];
  filterLabel?: string;
}

export const AlertsBanner: React.FC<AlertsBannerProps> = ({
  darkMode,
  alerts,
  onResolveAlert,
  onOpenWhatsAppAlert,
  onToggleReadAlert,
  onMarkAllAsRead,
  allowedUnitIds,
  filterLabel,
}) => {
  // Filter active alerts by allowed unit IDs if provided
  const activeAlerts = alerts
    .filter((a) => !a.resolved)
    .filter((a) => {
      if (!allowedUnitIds || allowedUnitIds.length === 0) return true;
      if (!a.unitId) return true; // Global alerts always visible
      return allowedUnitIds.includes(a.unitId);
    });

  const unreadAlertsCount = activeAlerts.filter((a) => !a.isRead).length;

  if (activeAlerts.length === 0) {
    return (
      <div
        className={`p-4 rounded-2xl mb-6 border flex items-center justify-between gap-3 ${
          darkMode ? 'bg-emerald-950/20 border-emerald-800/30 text-emerald-200' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold">
              {filterLabel ? `Nenhum alerta ativo para o filtro: ${filterLabel}` : 'Nenhum alerta crítico ativo no momento'}
            </h4>
            <p className="text-xs opacity-80">
              Todos os sistemas monitorados do Meatz Burger estão operando dentro dos parâmetros aceitáveis.
            </p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold bg-emerald-500/20 px-2.5 py-1 rounded-lg">
          ESTÁVEL
        </span>
      </div>
    );
  }

  return (
    <div className="mb-6 space-y-3" id="active-alerts-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            <span>Alertas Operacionais ({activeAlerts.length})</span>
          </h3>
          {unreadAlertsCount > 0 ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse">
              {unreadAlertsCount} não lido{unreadAlertsCount > 1 ? 's' : ''}
            </span>
          ) : (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 border border-emerald-500/30">
              Todos lidos
            </span>
          )}
          {filterLabel && (
            <span className="text-[11px] font-semibold text-stone-700 dark:text-amber-200/60 font-mono">
              • Filtro: {filterLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadAlertsCount > 0 && onMarkAllAsRead && (
            <button
              id="btn-mark-all-alerts-read"
              onClick={onMarkAllAsRead}
              className="px-2.5 py-1 rounded-xl text-xs font-bold text-stone-900 dark:text-amber-100 bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15 border border-black/10 dark:border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Marcar todos como lidos</span>
            </button>
          )}
          <span className="text-xs text-stone-700 dark:text-amber-200/60 font-medium hidden md:inline">
            Alertas ativos permanecem nos painéis
          </span>
        </div>
      </div>

      {activeAlerts.map((alert) => {
        const isCritical = alert.severity === 'critical';
        const isRead = !!alert.isRead;

        return (
          <div
            key={alert.id}
            id={`alert-card-${alert.id}`}
            className={`p-4 sm:p-5 rounded-2xl border shadow-sm transition-all ${
              isRead
                ? darkMode
                  ? 'bg-[#291215]/80 border-stone-800 text-amber-100/90 opacity-90'
                  : 'bg-white/90 border-stone-300 text-stone-900 opacity-95'
                : isCritical
                ? darkMode
                  ? 'bg-red-950/40 border-red-800/80 text-red-100'
                  : 'bg-red-50 border-red-300 text-red-950'
                : darkMode
                ? 'bg-[#37191D] border-amber-600/50 text-amber-100'
                : 'bg-amber-50/90 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                {isCritical ? (
                  <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 animate-pulse" />
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-black/10 dark:bg-white/10 font-mono text-stone-900 dark:text-white">
                      {alert.systemName}
                    </span>
                    {alert.unitName && (
                      <span className="text-xs font-bold text-[#E67E22] dark:text-amber-300">
                        • {alert.unitName}
                      </span>
                    )}
                    {/* Read / Unread Status Badge */}
                    {isRead ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <Eye className="w-3 h-3 text-emerald-600" />
                        <span>Lido</span>
                        {alert.readAt && (
                          <span className="text-[9px] opacity-75 font-mono">
                            ({new Date(alert.readAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })})
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/40 flex items-center gap-1 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                        <span>Não Lido</span>
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm sm:text-base font-bold mt-0.5 text-stone-950 dark:text-white">{alert.title}</h4>
                </div>
              </div>

              <span className="text-[11px] font-mono font-bold text-stone-700 dark:text-stone-300 shrink-0">
                {new Date(alert.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed mb-3 text-stone-900 dark:text-stone-100 font-medium pl-7">
              {alert.description}
            </p>

            {/* Impact & Action Box */}
            <div className="ml-7 p-3 rounded-xl bg-black/5 dark:bg-black/20 border border-black/10 dark:border-white/10 space-y-1.5 text-xs mb-3">
              <div>
                <strong className="text-red-800 dark:text-red-300 font-bold">Impacto no Negócio:</strong>{' '}
                <span className="text-stone-900 dark:text-stone-100 font-medium">{alert.impact}</span>
              </div>
              <div>
                <strong className="text-emerald-800 dark:text-emerald-300 font-bold">Ação Imediata:</strong>{' '}
                <span className="text-stone-900 dark:text-stone-100 font-medium">{alert.actionRequired}</span>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-black/10 dark:border-white/10 ml-7">
              {/* Left Side: Mark as Read Button (User Request: "Mantenha o alerta ativo nos painéis mas não deixe mais marcado como não lido") */}
              {onToggleReadAlert && (
                <button
                  id={`btn-toggle-read-${alert.id}`}
                  onClick={() => onToggleReadAlert(alert.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                    isRead
                      ? 'bg-stone-100 hover:bg-stone-200 dark:bg-white/10 dark:hover:bg-white/15 text-stone-800 dark:text-amber-100 border-stone-300 dark:border-white/10'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-950 dark:text-amber-200 border-amber-500/40 shadow-xs'
                  }`}
                  title={isRead ? 'Marcar alerta novamente como não lido' : 'Marcar alerta como lido (permanece visível no painel)'}
                >
                  {isRead ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Marcar como Não Lido</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[#E67E22]" />
                      <span>Marcar como Lido</span>
                    </>
                  )}
                </button>
              )}

              {/* Right Side: Resolve and WhatsApp Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onOpenWhatsAppAlert(alert)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Notificar Gerente no WhatsApp</span>
                </button>

                <button
                  onClick={() => onResolveAlert(alert.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-stone-200/90 hover:bg-stone-300 dark:bg-white/10 dark:hover:bg-white/15 text-stone-900 dark:text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Marcar como Resolvido</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
