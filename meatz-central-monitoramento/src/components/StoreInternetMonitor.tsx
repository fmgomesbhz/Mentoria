import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Server,
  Clock,
  RefreshCw,
  Copy,
  Check,
  Code,
  ShieldCheck,
  Radio,
  ArrowUpRight,
  ExternalLink,
  Laptop,
} from 'lucide-react';
import { StoreInternetStatus } from '../types';

interface StoreInternetMonitorProps {
  darkMode: boolean;
  storeInternet: StoreInternetStatus[];
  onRefreshAll: () => void;
  onTestStore: (unitId: string) => Promise<void>;
  isLoading: boolean;
}

export const StoreInternetMonitor: React.FC<StoreInternetMonitorProps> = ({
  darkMode,
  storeInternet,
  onRefreshAll,
  onTestStore,
  isLoading,
}) => {
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [testingUnitId, setTestingUnitId] = useState<string | null>(null);
  const [scriptModalOpen, setScriptModalOpen] = useState<boolean>(false);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);

  const filteredStores = storeInternet.filter((s) => {
    if (selectedCity === 'all') return true;
    return s.state === selectedCity;
  });

  const totalOnline = storeInternet.filter((s) => s.status === 'online').length;
  const totalWarning = storeInternet.filter((s) => s.status === 'warning').length;
  const totalOffline = storeInternet.filter((s) => s.status === 'offline').length;
  const avgLatency = Math.round(
    storeInternet.reduce((acc, s) => acc + s.latencyMs, 0) / (storeInternet.length || 1)
  );

  const formatHeartbeatTime = (isoString: string) => {
    const d = new Date(isoString);
    const now = new Date();
    const diffSeconds = Math.max(1, Math.round((now.getTime() - d.getTime()) / 1000));
    if (diffSeconds < 60) return `Há ${diffSeconds} segundos`;
    const mins = Math.round(diffSeconds / 60);
    if (mins < 60) return `Há ${mins} minuto${mins > 1 ? 's' : ''}`;
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const handleTestSingle = async (unitId: string) => {
    setTestingUnitId(unitId);
    try {
      await onTestStore(unitId);
    } finally {
      setTimeout(() => setTestingUnitId(null), 600);
    }
  };

  const powerShellScriptCode = `# =========================================================================
# SCRIPT DE TELEMETRIA MEATZ BURGER - AGENTE DE CONECTIVIDADE DE LOJA
# Executa a cada 60s em segundo plano no PC do Caixa/Servidor da unidade.
# =========================================================================

$UnitId = "unit-savassi" # Altere para o ID da sua unidade (ex: unit-castelo, unit-sion)
$ApiEndpoint = "https://\${env:HOST_URL || 'ais-dev-xk4xr46rxon7aeeth5soom-861925787467.us-east1.run.app'}/api/heartbeat"

try {
    # 1. Medir latência contra o DNS Google
    $ping = Test-Connection -ComputerName 8.8.8.8 -Count 2 -ErrorAction SilentlyContinue
    $latency = if ($ping) { [math]::Round(($ping | Measure-Object -Property ResponseTime -Average).Average) } else { 999 }
    $loss = if ($ping) { 0 } else { 100 }

    # 2. Obter IP local da máquina
    $localIp = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Ethernet*", "Wi-Fi*" -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress

    # 3. Montar payload do heartbeat
    $body = @{
        unitId = $UnitId
        latencyMs = $latency
        packetLossPercent = $loss
        localIp = $localIp
    } | ConvertTo-Json

    # 4. Enviar para o painel de monitoramento Meatz
    Invoke-RestMethod -Uri $ApiEndpoint -Method Post -Body $body -ContentType "application/json" -TimeoutSec 10
    Write-Host "Heartbeat transmitido com sucesso: $latency ms" -ForegroundColor Green
} catch {
    Write-Warning "Falha ao transmitir telemetria para o painel Meatz: $_"
}`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(powerShellScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  return (
    <div id="store-internet-monitor-view" className="space-y-6">
      {/* Header Banner */}
      <div
        className={`rounded-2xl p-5 border shadow-sm transition-all ${
          darkMode
            ? 'bg-[#2A1316] border-[#4A1E24] text-amber-50'
            : 'bg-white border-amber-900/15 text-[#2D1316]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#E67E22]/15 text-[#E67E22] flex items-center justify-center shrink-0 border border-[#E67E22]/30">
              <Wifi className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold font-serif tracking-tight text-stone-950 dark:text-amber-50">
                  Infraestrutura de Internet das Lojas Meatz
                </h1>
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border border-emerald-500/30">
                  {totalOnline} de {storeInternet.length} Lojas Online
                </span>
              </div>
              <p className="text-xs text-stone-900 dark:text-amber-200/60 mt-1 max-w-3xl leading-relaxed font-bold">
                Monitoramento contínuo de conectividade física, provedores de fibra óptica (ISP),
                perda de pacotes e contingência 4G. As máquinas dos caixas transmitem pings de
                heartbeat a cada 60 segundos diretamente para este painel.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="btn-open-agent-script"
              onClick={() => setScriptModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-black/30 hover:bg-stone-200 dark:hover:bg-black/50 border border-stone-300 dark:border-white/10 text-xs font-black text-stone-950 dark:text-amber-100 transition-colors cursor-pointer"
            >
              <Code className="w-3.5 h-3.5 text-[#E67E22]" />
              <span>Ver Script do Agente Windows</span>
            </button>

            <button
              id="btn-refresh-all-internet"
              onClick={onRefreshAll}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Testando Conexões...' : 'Testar Todas as Lojas'}</span>
            </button>
          </div>
        </div>

        {/* Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-black/10 dark:border-white/10">
          <div className="p-3 rounded-xl bg-stone-50 dark:bg-black/20 border border-stone-200 dark:border-white/5">
            <div className="text-[11px] font-black text-stone-900 dark:text-amber-200/60 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Status Operacional</span>
            </div>
            <div className="text-lg font-black font-mono mt-1 text-stone-950 dark:text-white">
              {totalOnline} <span className="text-xs font-bold text-stone-900">online</span>
              {totalWarning > 0 && (
                <span className="text-xs font-black text-amber-800 ml-1">({totalWarning} instável)</span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-stone-50 dark:bg-black/20 border border-stone-200 dark:border-white/5">
            <div className="text-[11px] font-black text-stone-900 dark:text-amber-200/60 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-600" />
              <span>Latência Média</span>
            </div>
            <div className="text-lg font-black font-mono mt-1 text-stone-950 dark:text-white">
              {avgLatency} <span className="text-xs font-bold text-stone-900">ms</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-stone-50 dark:bg-black/20 border border-stone-200 dark:border-white/5">
            <div className="text-[11px] font-black text-stone-900 dark:text-amber-200/60 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-[#E67E22]" />
              <span>Redundância 4G</span>
            </div>
            <div className="text-lg font-black font-mono mt-1 text-stone-950 dark:text-white">
              6 / 8 <span className="text-xs font-bold text-stone-900">unidades com failover</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-stone-50 dark:bg-black/20 border border-stone-200 dark:border-white/5">
            <div className="text-[11px] font-black text-stone-900 dark:text-amber-200/60 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              <span>Ciclo de Heartbeat</span>
            </div>
            <div className="text-lg font-black font-mono mt-1 text-stone-950 dark:text-white">
              60s <span className="text-xs font-bold text-stone-900">(intervalo padrão)</span>
            </div>
          </div>
        </div>
      </div>

      {/* City Filter Tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-stone-100 dark:bg-[#200D0F] border border-stone-200 dark:border-white/10 text-xs">
          <button
            onClick={() => setSelectedCity('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              selectedCity === 'all'
                ? 'bg-white dark:bg-[#431920] text-[#C25600] shadow-xs border border-stone-200 dark:border-transparent font-black'
                : 'text-stone-900 dark:text-amber-200/70 hover:text-black font-bold'
            }`}
          >
            Todas as Cidades ({storeInternet.length})
          </button>
          <button
            onClick={() => setSelectedCity('MG')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              selectedCity === 'MG'
                ? 'bg-white dark:bg-[#431920] text-[#C25600] shadow-xs border border-stone-200 dark:border-transparent font-black'
                : 'text-stone-900 dark:text-amber-200/70 hover:text-black font-bold'
            }`}
          >
            Belo Horizonte & Região (MG)
          </button>
          <button
            onClick={() => setSelectedCity('DF')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              selectedCity === 'DF'
                ? 'bg-white dark:bg-[#431920] text-[#C25600] shadow-xs border border-stone-200 dark:border-transparent font-black'
                : 'text-stone-900 dark:text-amber-200/70 hover:text-black font-bold'
            }`}
          >
            Brasília (DF)
          </button>
        </div>

        <span className="text-xs text-stone-900 dark:text-amber-200/60 font-mono font-black">
          Exibindo {filteredStores.length} de {storeInternet.length} lojas monitoradas
        </span>
      </div>

      {/* Stores Internet Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredStores.map((store) => {
          const isOnline = store.status === 'online';
          const isWarning = store.status === 'warning';
          const isTesting = testingUnitId === store.unitId;

          return (
            <div
              key={store.unitId}
              id={`store-internet-card-${store.unitId}`}
              className={`rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                isOnline
                  ? darkMode
                    ? 'bg-[#291215] border-emerald-500/30 hover:border-emerald-400/60'
                    : 'bg-white border-emerald-300 hover:border-emerald-400'
                  : isWarning
                  ? darkMode
                    ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400'
                    : 'bg-amber-50/80 border-amber-300 hover:border-amber-400'
                  : darkMode
                  ? 'bg-red-950/30 border-red-500/50 hover:border-red-400'
                  : 'bg-red-50/80 border-red-300 hover:border-red-400'
              }`}
            >
              <div>
                {/* Card Header: Store Name + Online/Offline Badge */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-sm font-bold font-serif text-stone-950 dark:text-white leading-tight">
                      {store.unitName}
                    </h3>
                    <div className="text-[11px] text-stone-900 dark:text-amber-200/60 mt-0.5 font-bold">
                      {store.city} - {store.state}
                    </div>
                  </div>

                  {/* Status Indicator */}
                  {isOnline ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-950 dark:text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10B981]" />
                      ONLINE
                    </span>
                  ) : isWarning ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-950 dark:text-amber-300 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                      OSCILANDO
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-950 dark:text-red-300 bg-red-500/20 border border-red-500/30 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      OFFLINE
                    </span>
                  )}
                </div>

                {/* ISP & Network Specs */}
                <div className="mt-3 p-2.5 rounded-xl bg-stone-100/90 dark:bg-black/30 border border-stone-200 dark:border-white/5 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between text-stone-900 dark:text-amber-100">
                    <span className="text-stone-900 dark:text-amber-200/60 font-sans text-[10px] font-black">Provedor / ISP:</span>
                    <strong className="font-mono text-stone-950 dark:text-amber-100 truncate ml-2 font-black">
                      {store.ispName.split(' ')[0]} {store.ispName.split(' ')[1] || ''}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between text-stone-900 dark:text-amber-100">
                    <span className="text-stone-900 dark:text-amber-200/60 font-sans text-[10px] font-black">Latência (Ping):</span>
                    <span
                      className={`font-mono font-black ${
                        store.latencyMs < 30
                          ? 'text-emerald-950 dark:text-emerald-400'
                          : store.latencyMs < 100
                          ? 'text-amber-950 dark:text-amber-400'
                          : 'text-red-950 dark:text-red-400'
                      }`}
                    >
                      {store.latencyMs} ms
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-stone-900 dark:text-amber-100">
                    <span className="text-stone-900 dark:text-amber-200/60 font-sans text-[10px] font-black">Perda de Pacotes:</span>
                    <span className="font-mono text-stone-950 dark:text-amber-100 font-black">
                      {store.packetLossPercent}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-stone-900 dark:text-amber-100">
                    <span className="text-stone-900 dark:text-amber-200/60 font-sans text-[10px] font-black">Backup 4G Failover:</span>
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        store.hasBackup4G
                          ? 'text-emerald-950 dark:text-emerald-400 font-black'
                          : 'text-stone-700 dark:text-stone-500 font-bold'
                      }`}
                    >
                      {store.hasBackup4G ? 'Sim (Ativo)' : 'Não configurado'}
                    </span>
                  </div>
                </div>

                {/* Status Diagnostic Message */}
                <div
                  className={`mt-2.5 p-2 rounded-xl text-[11px] leading-tight ${
                    isOnline
                      ? 'bg-emerald-500/15 text-emerald-950 dark:text-emerald-200 border border-emerald-500/25'
                      : isWarning
                      ? 'bg-amber-500/20 text-amber-950 dark:text-amber-200 border border-amber-500/35'
                      : 'bg-red-500/20 text-red-950 dark:text-red-200 border border-red-500/35'
                  }`}
                >
                  <div className="flex items-start gap-1.5">
                    {isOnline ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <span className="font-bold text-[10.5px]">{store.notes || 'Operando sem oscilações.'}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer: Last Heartbeat + Single Test Button */}
              <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1 text-stone-700 dark:text-amber-200/60 text-[10px] font-mono font-bold">
                  <Clock className="w-3 h-3 text-[#E67E22]" />
                  <span>{formatHeartbeatTime(store.lastHeartbeat)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleTestSingle(store.unitId)}
                  disabled={isTesting}
                  className="flex items-center gap-1 text-[11px] font-black text-[#C25600] hover:text-[#A04000] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Testando...' : 'Testar Link'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal / Dialog: PowerShell Heartbeat Agent Script */}
      {scriptModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        >
          <div
            className={`w-full max-w-2xl rounded-2xl p-6 border shadow-2xl transition-all max-h-[90vh] overflow-y-auto ${
              darkMode
                ? 'bg-[#291215] border-[#4A1E24] text-amber-50'
                : 'bg-white border-amber-900/15 text-[#2D1316]'
            }`}
          >
            <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E67E22]/15 text-[#E67E22] flex items-center justify-center font-bold">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif text-stone-950 dark:text-white">
                    Script do Agente de Heartbeat (Windows / Loja)
                  </h3>
                  <p className="text-xs text-stone-700 dark:text-amber-200/60 font-medium">
                    Instruções para configurar a telemetria de internet no computador do caixa ou servidor local.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setScriptModalOpen(false)}
                className="text-stone-500 hover:text-stone-900 dark:hover:text-white p-1 rounded-lg cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-950 dark:text-amber-200">
                <h4 className="font-bold flex items-center gap-1.5 mb-1">
                  <Activity className="w-4 h-4 text-[#E67E22]" />
                  Como funciona na prática?
                </h4>
                <p className="leading-relaxed font-medium">
                  Este micro-script em PowerShell é executado a cada 60 segundos na máquina do caixa da unidade Meatz.
                  Ele mede o ping até o gateway de internet e envia uma requisição leve para o endpoint <code>/api/heartbeat</code> deste painel. Se uma loja ficar mais de 3 minutos sem transmitir sinal, o painel sinaliza queda de internet imediatamente!
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-stone-900 dark:text-amber-100">
                    Código do Script (Copie e salve como <code>meatz-heartbeat.ps1</code>):
                  </span>
                  <button
                    onClick={handleCopyScript}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E67E22] hover:bg-[#D35400] text-white text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedScript ? 'Copiado!' : 'Copiar Script'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-[#1E0D0F] text-amber-100 font-mono text-[11px] overflow-x-auto leading-relaxed border border-white/10">
                  {powerShellScriptCode}
                </pre>
              </div>

              <div className="space-y-1.5 text-stone-800 dark:text-amber-200/80 font-medium">
                <h5 className="font-bold text-stone-950 dark:text-white">Como automatizar no Windows:</h5>
                <ol className="list-decimal list-inside space-y-1 ml-1 leading-relaxed">
                  <li>Abra o <strong>Agendador de Tarefas (Task Scheduler)</strong> no Windows do caixa.</li>
                  <li>Crie uma nova tarefa básica chamada <code>Meatz_Internet_Heartbeat</code>.</li>
                  <li>Defina o gatilho para: <em>"Ao iniciar o computador"</em> com repetição a cada 1 minuto.</li>
                  <li>Ação: <em>Iniciar um programa</em>: <code>powershell.exe -WindowStyle Hidden -ExecutionPolicy Bypass -File C:\Meatz\meatz-heartbeat.ps1</code>.</li>
                </ol>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setScriptModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#E67E22] text-white text-xs font-bold hover:bg-[#D35400] cursor-pointer"
              >
                Entendido, Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
