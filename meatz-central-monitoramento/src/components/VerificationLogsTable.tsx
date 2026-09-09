import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Download,
  RotateCcw,
} from 'lucide-react';
import { SystemId, VerificationLog } from '../types';

interface VerificationLogsTableProps {
  darkMode: boolean;
  logs: VerificationLog[];
  onRefresh: () => void;
}

export const VerificationLogsTable: React.FC<VerificationLogsTableProps> = ({
  darkMode,
  logs,
  onRefresh,
}) => {
  const [filterSystem, setFilterSystem] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const filteredLogs = logs.filter((log) => {
    if (filterSystem !== 'all' && log.systemId !== filterSystem) return false;
    if (filterStatus !== 'all' && log.status !== filterStatus) return false;
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      return (
        log.systemName.toLowerCase().includes(q) ||
        log.checkName.toLowerCase().includes(q) ||
        log.message.toLowerCase().includes(q) ||
        (log.unitName && log.unitName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'operational':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-950 dark:text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-md">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> OK
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-950 dark:text-amber-400 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded-md">
            <AlertTriangle className="w-3 h-3 text-amber-600" /> ATENÇÃO
          </span>
        );
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black text-red-950 dark:text-red-400 bg-red-500/20 border border-red-500/30 px-2 py-0.5 rounded-md">
            <XCircle className="w-3 h-3 text-red-600" /> CRÍTICO
          </span>
        );
      default:
        return <span className="text-xs text-stone-500 font-bold">-</span>;
    }
  };

  const exportCSV = () => {
    const headers = 'Data,Hora,Sistema,Unidade,Checagem,Status,Latencia_ms,Mensagem,Origem\n';
    const rows = filteredLogs
      .map((l) => {
        const d = new Date(l.timestamp);
        return `"${d.toLocaleDateString('pt-BR')}","${d.toLocaleTimeString('pt-BR')}","${l.systemName}","${l.unitName || ''}","${l.checkName}","${l.status}",${l.latencyMs},"${l.message.replace(/"/g, '""')}","${l.triggeredBy}"`;
      })
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `meatz-monitor-logs-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      id="verification-logs-section"
      className={`rounded-2xl p-4 sm:p-6 border shadow-xs transition-colors ${
        darkMode ? 'bg-[#291215] border-[#441C21] text-amber-50' : 'bg-white border-amber-900/10 text-[#2D1316]'
      }`}
    >
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-lg font-bold font-serif flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#E67E22]" />
            <span>Registro de Auditoria & Verificações</span>
          </h3>
          <p className="text-xs text-stone-900 dark:text-amber-200/60 mt-0.5 font-bold">
            Histórico cronológico auditável de todas as rotinas automáticas de 30m/1h e checagens manuais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRefresh}
            title="Recarregar logs"
            className="p-2 rounded-xl border border-stone-300 dark:border-white/10 text-stone-950 dark:text-amber-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer font-bold"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 dark:border-transparent dark:bg-white/10 dark:hover:bg-white/15 text-xs font-black text-stone-950 dark:text-amber-100 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Strip */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-4 text-xs">
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-600" />
          <input
            type="text"
            placeholder="Filtrar por mensagem, loja..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-[#E67E22] ${
              darkMode
                ? 'bg-black/20 border-[#471E24] text-amber-50 placeholder-stone-500'
                : 'bg-stone-50 border-stone-300 text-stone-900 font-semibold placeholder-stone-500'
            }`}
          />
        </div>

        <select
          value={filterSystem}
          onChange={(e) => setFilterSystem(e.target.value)}
          className={`px-3 py-2 rounded-xl border text-xs cursor-pointer w-full sm:w-auto font-semibold ${
            darkMode ? 'bg-[#311619] border-[#471E24] text-amber-100' : 'bg-stone-50 border-stone-300 text-stone-900'
          }`}
        >
          <option value="all">Todos os Sistemas</option>
          <option value="saipos-main">Saipos PDV</option>
          <option value="saipos-cardapio">Saipos Cardápio</option>
          <option value="ifood-lojas">iFood Lojas</option>
          <option value="delivery-direto">Delivery Direto</option>
          <option value="totens-videosoft">Totens VideoSoft</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className={`px-3 py-2 rounded-xl border text-xs cursor-pointer w-full sm:w-auto font-semibold ${
            darkMode ? 'bg-[#311619] border-[#471E24] text-amber-100' : 'bg-stone-50 border-stone-300 text-stone-900'
          }`}
        >
          <option value="all">Todos os Status</option>
          <option value="operational">Apenas Operacional</option>
          <option value="warning">Apenas Atenção</option>
          <option value="critical">Apenas Crítico</option>
        </select>

        <span className="text-stone-700 dark:text-amber-200/60 ml-auto hidden sm:inline font-bold">
          Mostrando {filteredLogs.length} de {logs.length} registros
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10 text-stone-950 dark:text-amber-200/60 uppercase font-mono text-[10px] font-black">
              <th className="py-2.5 px-3">Horário</th>
              <th className="py-2.5 px-3">Sistema & Unidade</th>
              <th className="py-2.5 px-3">Verificação Executada</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Latência</th>
              <th className="py-2.5 px-3">Resultado / Diagnóstico</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10 dark:divide-white/5">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-stone-800 font-bold">
                  Nenhum registro encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr
                  key={log.id}
                  className={`hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors ${
                    log.status === 'warning' ? 'bg-amber-500/[0.03]' : log.status === 'critical' ? 'bg-red-500/[0.05]' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono whitespace-nowrap text-stone-950 dark:text-amber-200/70 font-bold">
                    {new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="py-2.5 px-3 font-medium whitespace-nowrap">
                    <div className="font-black text-stone-950 dark:text-amber-100">{log.systemName}</div>
                    {log.unitName && (
                      <div className="text-[10px] text-[#C25600] dark:text-amber-300 font-sans font-black">{log.unitName}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-stone-950 dark:text-amber-100/90 whitespace-nowrap font-black">
                    {log.checkName}
                    <div className="text-[10px] text-stone-800 dark:text-stone-400 font-mono font-bold">
                      {log.triggeredBy === 'automatic_routine' ? 'Rotina Programada' : 'Varredura Manual'}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{getStatusBadge(log.status)}</td>
                  <td className="py-2.5 px-3 font-mono text-stone-950 dark:text-amber-200/80 whitespace-nowrap font-black">
                    {log.latencyMs}ms
                  </td>
                  <td className="py-2.5 px-3 text-stone-950 dark:text-amber-200/70 max-w-xs sm:max-w-md truncate font-bold">
                    {log.message}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
