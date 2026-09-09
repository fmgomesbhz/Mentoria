import React, { useState } from 'react';
import {
  X,
  Sliders,
  Clock,
  MessageSquare,
  Volume2,
  VolumeX,
  ShieldAlert,
  Save,
  CheckCircle2,
  KeyRound,
  Eye,
  EyeOff,
  Check,
  RotateCw,
  Server,
  Zap,
  Wifi,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Store,
} from 'lucide-react';
import { ApiCredentialsConfig, MonitoringAgentConfig, SystemId, StoreUnit } from '../types';
import { DEFAULT_API_CREDENTIALS } from '../data/mockSystems';
import { DeliveryDiretoLogoBadge, IFoodLogoBadge, SaiposLogoBadge, VideoSoftLogoBadge } from './MeatzIcons';
import { StoreManagerTab } from './StoreManagerTab';

interface AdminConfigModalProps {
  darkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  config: MonitoringAgentConfig;
  onSaveConfig: (newConfig: Partial<MonitoringAgentConfig>) => void;
  onSimulateTestAlert: (systemId: SystemId, severity: 'warning' | 'critical', title: string) => void;
  credentials?: ApiCredentialsConfig;
  onSaveCredentials?: (newCreds: Partial<ApiCredentialsConfig>) => Promise<void> | void;
  units?: StoreUnit[];
  onAddStore?: (store: Partial<StoreUnit>) => Promise<void> | void;
  onToggleStore?: (unitId: string) => Promise<void> | void;
  onDeleteStore?: (unitId: string) => Promise<void> | void;
}

type AdminTab = 'credentials' | 'routine' | 'stores';
type CredentialSubTab = 'ifood' | 'saipos' | 'deliveryDireto' | 'videosoft' | 'internet';

export const AdminConfigModal: React.FC<AdminConfigModalProps> = ({
  darkMode,
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onSimulateTestAlert,
  credentials: initialCredentials = DEFAULT_API_CREDENTIALS,
  onSaveCredentials,
  units,
  onAddStore,
  onToggleStore,
  onDeleteStore,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('credentials');
  const [credSubTab, setCredSubTab] = useState<CredentialSubTab>('ifood');

  // Routine state
  const [interval, setIntervalVal] = useState<number>(config.intervalMinutes);
  const [isRunning, setIsRunning] = useState<boolean>(config.isRunning);
  const [notifyWhatsApp, setNotifyWhatsApp] = useState<boolean>(config.notifyWhatsApp);
  const [managerPhone, setManagerPhone] = useState<string>(config.managerPhone);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(config.soundAlertsEnabled);

  // Credentials state
  const [creds, setCreds] = useState<ApiCredentialsConfig>(initialCredentials);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Service connection test states
  const [testingService, setTestingService] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, any>>({});

  if (!isOpen) return null;

  const toggleSecret = (key: string) => {
    setShowSecrets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTestService = async (service: string) => {
    setTestingService(service);
    try {
      const res = await fetch(`/api/credentials/test/${service}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creds),
      });
      const data = await res.json();
      setTestResults((prev) => ({ ...prev, [service]: data }));
    } catch (err: any) {
      setTestResults((prev) => ({
        ...prev,
        [service]: {
          success: false,
          statusCode: 500,
          message: err.message || 'Falha ao conectar com o endpoint de teste.',
          testedAt: new Date().toISOString(),
        },
      }));
    } finally {
      setTestingService(null);
    }
  };

  const handleSaveAll = async () => {
    // Save routine
    onSaveConfig({
      intervalMinutes: interval,
      isRunning,
      notifyWhatsApp,
      managerPhone,
      soundAlertsEnabled: soundEnabled,
    });

    // Save credentials
    if (onSaveCredentials) {
      await onSaveCredentials(creds);
    } else {
      try {
        await fetch('/api/credentials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(creds),
        });
      } catch (err) {
        console.error('Error saving credentials:', err);
      }
    }

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div
        className={`w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col overflow-hidden border max-h-[92vh] ${
          darkMode ? 'bg-[#291215] border-[#471E24] text-amber-50' : 'bg-white border-amber-900/20 text-[#2D1316]'
        }`}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between bg-black/[0.02] dark:bg-black/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#E67E22]/15 text-[#E67E22]">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif text-stone-950 dark:text-amber-50">
                Painel Administrativo & Configuração de Conexões
              </h3>
              <p className="text-xs text-stone-700 dark:text-amber-200/60 font-medium">
                Configure os tokens e parâmetros das APIs iFood, Saipos, Delivery Direto, Totens e Rotinas.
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

        {/* Main Tabs Navigation */}
        <div className="flex items-center px-4 sm:px-6 pt-3 border-b border-black/5 dark:border-white/10 gap-2 bg-stone-50/50 dark:bg-black/10 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('credentials')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'credentials'
                ? 'border-[#E67E22] text-[#E67E22] font-black'
                : 'border-transparent text-stone-700 dark:text-amber-200/60 hover:text-stone-950 dark:hover:text-amber-100'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Tokens & Informações de APIs</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#E67E22]/15 text-[#E67E22] font-mono font-bold">
              iFood + 4
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('routine')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'routine'
                ? 'border-[#E67E22] text-[#E67E22] font-black'
                : 'border-transparent text-stone-700 dark:text-amber-200/60 hover:text-stone-950 dark:hover:text-amber-100'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Frequência, WhatsApp & Alertas</span>
          </button>

          <button
            id="admin-tab-stores"
            type="button"
            onClick={() => setActiveTab('stores')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'stores'
                ? 'border-[#E67E22] text-[#E67E22] font-black'
                : 'border-transparent text-stone-700 dark:text-amber-200/60 hover:text-stone-950 dark:hover:text-amber-100'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Gerenciar Lojas</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#E67E22]/15 text-[#E67E22] font-mono font-bold">
              {units?.length || 20}
            </span>
          </button>
        </div>

        {/* Modal Content Scroll Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* ======================================================== */}
          {/* TAB 1: TOKENS & APIS CONFIGURATION (Requested by User)   */}
          {/* ======================================================== */}
          {activeTab === 'credentials' && (
            <div className="space-y-6">
              {/* Informative Guidance Banner */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#E67E22] text-white shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-950 dark:text-amber-300">
                      Conectores de Monitoramento Meatz
                    </h4>
                    <p className="text-xs text-stone-800 dark:text-amber-100/80 mt-0.5 font-medium">
                      Insira as chaves e endpoints para permitir que o robô faça verificações contínuas e acione a triangulação reversa de pedidos.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-mono font-black text-emerald-950 dark:text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 rounded-lg shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Criptografia Ativa</span>
                </div>
              </div>

              {/* Sub-Tabs: iFood, Saipos, Delivery Direto, VideoSoft, Internet */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-stone-100 dark:bg-black/30 border border-stone-200 dark:border-white/5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setCredSubTab('ifood')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    credSubTab === 'ifood'
                      ? 'bg-white dark:bg-[#3D181C] text-red-700 dark:text-red-400 shadow-xs font-black'
                      : 'text-stone-800 dark:text-amber-200/70 hover:text-stone-950'
                  }`}
                >
                  <IFoodLogoBadge size={18} />
                  <span>iFood Merchant API</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCredSubTab('saipos')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    credSubTab === 'saipos'
                      ? 'bg-white dark:bg-[#3D181C] text-[#C25600] dark:text-[#E67E22] shadow-xs font-black'
                      : 'text-stone-800 dark:text-amber-200/70 hover:text-stone-950'
                  }`}
                >
                  <SaiposLogoBadge size={18} />
                  <span>Saipos (Triangulação)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCredSubTab('deliveryDireto')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    credSubTab === 'deliveryDireto'
                      ? 'bg-white dark:bg-[#3D181C] text-orange-700 dark:text-orange-400 shadow-xs font-black'
                      : 'text-stone-800 dark:text-amber-200/70 hover:text-stone-950'
                  }`}
                >
                  <DeliveryDiretoLogoBadge size={18} />
                  <span>Delivery Direto</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCredSubTab('videosoft')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    credSubTab === 'videosoft'
                      ? 'bg-white dark:bg-[#3D181C] text-blue-700 dark:text-blue-400 shadow-xs font-black'
                      : 'text-stone-800 dark:text-amber-200/70 hover:text-stone-950'
                  }`}
                >
                  <VideoSoftLogoBadge size={18} />
                  <span>Totens VideoSoft</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCredSubTab('internet')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    credSubTab === 'internet'
                      ? 'bg-white dark:bg-[#3D181C] text-emerald-800 dark:text-emerald-400 shadow-xs font-black'
                      : 'text-stone-800 dark:text-amber-200/70 hover:text-stone-950'
                  }`}
                >
                  <Wifi className="w-4 h-4 text-emerald-600" />
                  <span>Infra de Internet</span>
                </button>
              </div>

              {/* 1. SUB-TAB: IFOOD MERCHANT API */}
              {credSubTab === 'ifood' && (
                <div className="p-5 rounded-2xl border bg-stone-50/70 dark:bg-white/[0.03] border-red-500/20 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <IFoodLogoBadge size={28} />
                      <div>
                        <h4 className="text-sm font-bold font-serif text-stone-950 dark:text-amber-50">iFood Merchant API · Configuração de Acesso</h4>
                        <p className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                          Utilizada para polling de pedidos em tempo real (Triangulação Reversa) e monitoramento de pausas compulsórias.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTestService('ifood')}
                        disabled={testingService === 'ifood'}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RotateCw className={`w-3.5 h-3.5 ${testingService === 'ifood' ? 'animate-spin' : ''}`} />
                        <span>{testingService === 'ifood' ? 'Testando Conexão...' : 'Testar Conexão iFood API'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Test Diagnostic Result Banner if executed */}
                  {testResults.ifood && (
                    <div
                      className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                        testResults.ifood.success
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200 font-bold'
                          : 'bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-200 font-bold'
                      }`}
                    >
                      {testResults.ifood.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <div className="font-bold flex items-center gap-2">
                          <span>Status: HTTP {testResults.ifood.statusCode} OK · Latência: {testResults.ifood.latencyMs}ms</span>
                        </div>
                        <p className="text-[11px] opacity-90">{testResults.ifood.message}</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Client ID */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100 flex items-center justify-between">
                        <span>Client ID (Portal Desenvolvedor iFood)</span>
                        <span className="text-[10px] text-stone-700 dark:text-amber-300/80 font-mono font-bold">Obrigatório</span>
                      </label>
                      <input
                        type="text"
                        value={creds.ifood.clientId}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            ifood: { ...creds.ifood, clientId: e.target.value },
                          })
                        }
                        placeholder="Ex: 88429-ifood-client-meatz"
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-red-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    {/* Client Secret */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100 flex items-center justify-between">
                        <span>Client Secret</span>
                        <span className="text-[10px] text-stone-700 dark:text-amber-300/80 font-mono font-bold">Chave Secreta</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showSecrets.ifoodSecret ? 'text' : 'password'}
                          value={creds.ifood.clientSecret}
                          onChange={(e) =>
                            setCreds({
                              ...creds,
                              ifood: { ...creds.ifood, clientSecret: e.target.value },
                            })
                          }
                          placeholder="Chave secreta gerada no portal iFood"
                          className={`w-full px-3 py-2 pr-10 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-red-500 font-medium ${
                            darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret('ifoodSecret')}
                          className="absolute right-2.5 top-2.5 text-stone-600 hover:text-stone-900 dark:hover:text-amber-200"
                        >
                          {showSecrets.ifoodSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Merchant IDs */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100 flex items-center gap-1.5">
                        <span>Merchant IDs (IDs das {units?.length || 20} Lojas Meatz no iFood)</span>
                      </label>
                      {units && units.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const activeIds = units.filter((u) => u.active !== false).map((u) => u.id).join(', ');
                            setCreds({
                              ...creds,
                              ifood: { ...creds.ifood, merchantIds: activeIds },
                            });
                          }}
                          className="text-[10px] font-bold text-[#E67E22] hover:underline cursor-pointer flex items-center gap-1"
                          title="Preencher com os IDs de todas as lojas ativas cadastradas"
                        >
                          <RotateCw className="w-3 h-3" />
                          <span>Sincronizar com Lojas Cadastradas ({units.filter((u) => u.active !== false).length})</span>
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={creds.ifood.merchantIds}
                      onChange={(e) =>
                        setCreds({
                          ...creds,
                          ifood: { ...creds.ifood, merchantIds: e.target.value },
                        })
                      }
                      placeholder="Ex: 88624, 418, 1276, 886, 1867, 4387, 937, 873..."
                      className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-red-500 font-medium ${
                        darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                      }`}
                    />
                    <p className="text-[10px] text-stone-700 dark:text-amber-200/60 font-medium">
                      O monitoramento consulta o endpoint <code className="font-mono text-red-600 font-bold">/order/v1.0/events:polling</code> para cada loja cadastrada.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Base URL */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Endpoint Base da API
                      </label>
                      <input
                        type="text"
                        value={creds.ifood.baseUrl}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            ifood: { ...creds.ifood, baseUrl: e.target.value },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-red-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    {/* Polling Interval */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Intervalo de Polling de Eventos (segundos)
                      </label>
                      <input
                        type="number"
                        min={15}
                        max={300}
                        value={creds.ifood.pollingIntervalSec}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            ifood: { ...creds.ifood, pollingIntervalSec: Number(e.target.value) },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-red-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 2. SUB-TAB: SAIPOS TRIANGULATION */}
              {credSubTab === 'saipos' && (
                <div className="p-5 rounded-2xl border bg-stone-50/70 dark:bg-white/[0.03] border-amber-500/20 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <SaiposLogoBadge size={28} />
                      <div>
                        <h4 className="text-sm font-bold font-serif text-stone-950 dark:text-amber-50">Saipos · Triangulação Reversa & Hub</h4>
                        <p className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                          Tokens de integração para correlacionar eventos do iFood com a confirmação de recebimento no PDV Saipos.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTestService('saipos')}
                      disabled={testingService === 'saipos'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${testingService === 'saipos' ? 'animate-spin' : ''}`} />
                      <span>{testingService === 'saipos' ? 'Testando...' : 'Testar Conexão Saipos'}</span>
                    </button>
                  </div>

                  {testResults.saipos && (
                    <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200 text-xs flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{testResults.saipos.message} (Latência: {testResults.saipos.latencyMs}ms)</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Token de Acesso / API Key Saipos Hub
                      </label>
                      <div className="relative">
                        <input
                          type={showSecrets.saiposToken ? 'text' : 'password'}
                          value={creds.saipos.apiToken}
                          onChange={(e) =>
                            setCreds({
                              ...creds,
                              saipos: { ...creds.saipos, apiToken: e.target.value },
                            })
                          }
                          className={`w-full px-3 py-2 pr-10 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-[#E67E22] font-medium ${
                            darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret('saiposToken')}
                          className="absolute right-2.5 top-2.5 text-stone-600 hover:text-stone-900"
                        >
                          {showSecrets.saiposToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Tolerância Máxima sem Confirmação (Minutos)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={creds.saipos.maxDelayMinutesTolerance}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            saipos: { ...creds.saipos, maxDelayMinutesTolerance: Number(e.target.value) },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-[#E67E22] font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                      <p className="text-[10px] text-stone-700 dark:text-amber-200/60 font-medium">
                        Tempo entre o pedido ser criado no iFood e confirmado pelo Saipos antes de disparar alerta.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                      Webhook URL de Notificações de Pedidos
                    </label>
                    <input
                      type="text"
                      value={creds.saipos.webhookUrl}
                      onChange={(e) =>
                        setCreds({
                          ...creds,
                          saipos: { ...creds.saipos, webhookUrl: e.target.value },
                        })
                      }
                      className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-[#E67E22] font-medium ${
                        darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* 3. SUB-TAB: DELIVERY DIRETO */}
              {credSubTab === 'deliveryDireto' && (
                <div className="p-5 rounded-2xl border bg-stone-50/70 dark:bg-white/[0.03] border-orange-500/20 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <DeliveryDiretoLogoBadge size={28} />
                      <div>
                        <h4 className="text-sm font-bold font-serif text-stone-950 dark:text-amber-50">Delivery Direto · App Próprio Meatz</h4>
                        <p className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                          Monitoramento da API de cardápio próprio, aplicativo e gateways de pagamento Pix e Cartão.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTestService('delivery-direto')}
                      disabled={testingService === 'delivery-direto'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${testingService === 'delivery-direto' ? 'animate-spin' : ''}`} />
                      <span>{testingService === 'delivery-direto' ? 'Testando...' : 'Testar Conexão Delivery Direto'}</span>
                    </button>
                  </div>

                  {testResults['delivery-direto'] && (
                    <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200 text-xs flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{testResults['delivery-direto'].message}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        API Live Key (Delivery Direto)
                      </label>
                      <div className="relative">
                        <input
                          type={showSecrets.ddKey ? 'text' : 'password'}
                          value={creds.deliveryDireto.apiKey}
                          onChange={(e) =>
                            setCreds({
                              ...creds,
                              deliveryDireto: { ...creds.deliveryDireto, apiKey: e.target.value },
                            })
                          }
                          className={`w-full px-3 py-2 pr-10 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-orange-500 font-medium ${
                            darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret('ddKey')}
                          className="absolute right-2.5 top-2.5 text-stone-600 hover:text-stone-900"
                        >
                          {showSecrets.ddKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Tenant / Slug da Rede Meatz
                      </label>
                      <input
                        type="text"
                        value={creds.deliveryDireto.tenantSlug}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            deliveryDireto: { ...creds.deliveryDireto, tenantSlug: e.target.value },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-orange-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                      Endpoint de Healthcheck / Status do Catálogo
                    </label>
                    <input
                      type="text"
                      value={creds.deliveryDireto.healthEndpoint}
                      onChange={(e) =>
                        setCreds({
                          ...creds,
                          deliveryDireto: { ...creds.deliveryDireto, healthEndpoint: e.target.value },
                        })
                      }
                      className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-orange-500 font-medium ${
                        darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* 4. SUB-TAB: TOTENS VIDEOSOFT */}
              {credSubTab === 'videosoft' && (
                <div className="p-5 rounded-2xl border bg-stone-50/70 dark:bg-white/[0.03] border-blue-500/20 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <VideoSoftLogoBadge size={28} />
                      <div>
                        <h4 className="text-sm font-bold font-serif text-stone-950 dark:text-amber-50">Totens VideoSoft · Autoatendimento</h4>
                        <p className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                          Telemetria da central VideoSoft Cloud dos 14 totens instalados nas lojas físicas Meatz.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTestService('videosoft')}
                      disabled={testingService === 'videosoft'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${testingService === 'videosoft' ? 'animate-spin' : ''}`} />
                      <span>{testingService === 'videosoft' ? 'Testando...' : 'Testar Conexão VideoSoft'}</span>
                    </button>
                  </div>

                  {testResults.videosoft && (
                    <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200 text-xs flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{testResults.videosoft.message}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Cloud Bearer API Token (VideoSoft)
                      </label>
                      <div className="relative">
                        <input
                          type={showSecrets.vsoftToken ? 'text' : 'password'}
                          value={creds.videosoft.apiToken}
                          onChange={(e) =>
                            setCreds({
                              ...creds,
                              videosoft: { ...creds.videosoft, apiToken: e.target.value },
                            })
                          }
                          className={`w-full px-3 py-2 pr-10 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium ${
                            darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret('vsoftToken')}
                          className="absolute right-2.5 top-2.5 text-stone-600 hover:text-stone-900"
                        >
                          {showSecrets.vsoftToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        ID da Rede de Quiosques (Tenant)
                      </label>
                      <input
                        type="text"
                        value={creds.videosoft.tenantId}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            videosoft: { ...creds.videosoft, tenantId: e.target.value },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                      Gatilho de Alerta de Bobina Térmica (% Mínima de Papel)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      value={creds.videosoft.paperRollMinThresholdPercent}
                      onChange={(e) =>
                        setCreds({
                          ...creds,
                          videosoft: {
                            ...creds.videosoft,
                            paperRollMinThresholdPercent: Number(e.target.value),
                          },
                        })
                      }
                      className={`w-full max-w-xs px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium ${
                        darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                      }`}
                    />
                    <p className="text-[10px] text-stone-700 dark:text-amber-200/60 font-medium">
                      Dispara aviso preventivo aos gerentes de loja para troca da bobina antes do esgotamento total.
                    </p>
                  </div>
                </div>
              )}

              {/* 5. SUB-TAB: STORE INTERNET HEARTBEAT */}
              {credSubTab === 'internet' && (
                <div className="p-5 rounded-2xl border bg-stone-50/70 dark:bg-white/[0.03] border-emerald-500/20 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-600 flex items-center justify-center">
                        <Wifi className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold font-serif text-stone-950 dark:text-amber-50">Infraestrutura de Internet · Heartbeat das Lojas</h4>
                        <p className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                          Chave compartilhada de autenticação dos agentes de ping PowerShell instalados nas 8 unidades.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTestService('internet-heartbeat')}
                      disabled={testingService === 'internet-heartbeat'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${testingService === 'internet-heartbeat' ? 'animate-spin' : ''}`} />
                      <span>{testingService === 'internet-heartbeat' ? 'Testando...' : 'Validar Secret de Heartbeat'}</span>
                    </button>
                  </div>

                  {testResults['internet-heartbeat'] && (
                    <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200 text-xs flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{testResults['internet-heartbeat'].message}</span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                      Secret Key de Autenticação do Heartbeat (Bearer Token)
                    </label>
                    <div className="relative">
                      <input
                        type={showSecrets.internetSecret ? 'text' : 'password'}
                        value={creds.internetHeartbeat.heartbeatSecretKey}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            internetHeartbeat: {
                              ...creds.internetHeartbeat,
                              heartbeatSecretKey: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-3 py-2 pr-10 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => toggleSecret('internetSecret')}
                        className="absolute right-2.5 top-2.5 text-stone-600 hover:text-stone-900"
                      >
                        {showSecrets.internetSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-stone-700 dark:text-amber-200/60 font-medium">
                      Esse valor deve ser o mesmo configurado na variável <code className="font-mono text-emerald-600 font-bold">$SECRET_KEY</code> do script PowerShell de cada loja.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Timeout sem Heartbeat para Alertar (segundos)
                      </label>
                      <input
                        type="number"
                        min={60}
                        max={600}
                        value={creds.internetHeartbeat.timeoutSeconds}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            internetHeartbeat: {
                              ...creds.internetHeartbeat,
                              timeoutSeconds: Number(e.target.value),
                            },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                        Limite de Latência para Alerta de Jitter (ms)
                      </label>
                      <input
                        type="number"
                        min={100}
                        max={1000}
                        value={creds.internetHeartbeat.latencyWarningMs}
                        onChange={(e) =>
                          setCreds({
                            ...creds,
                            internetHeartbeat: {
                              ...creds.internetHeartbeat,
                              latencyWarningMs: Number(e.target.value),
                            },
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium ${
                          darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: ROUTINES & ALERTS (Frequency, WhatsApp, Simulator)*/}
          {/* ======================================================== */}
          {activeTab === 'routine' && (
            <div className="space-y-5">
              {/* Interval Setting */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-amber-200/60 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#E67E22]" />
                  <span>Frequência da Rotina Automática</span>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setIntervalVal(30)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      interval === 30
                        ? 'bg-[#E67E22] text-white border-[#E67E22] shadow-xs'
                        : 'bg-white dark:bg-white/5 border-stone-300 dark:border-white/10 text-stone-900 dark:text-amber-100 hover:bg-stone-100'
                    }`}
                  >
                    A cada 30 min
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntervalVal(60)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      interval === 60
                        ? 'bg-[#E67E22] text-white border-[#E67E22] shadow-xs'
                        : 'bg-white dark:bg-white/5 border-stone-300 dark:border-white/10 text-stone-900 dark:text-amber-100 hover:bg-stone-100'
                    }`}
                  >
                    A cada 1 hora
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntervalVal(5)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      interval === 5
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white dark:bg-white/5 border-stone-300 dark:border-white/10 text-stone-900 dark:text-amber-100 hover:bg-stone-100'
                    }`}
                  >
                    Teste (5 min)
                  </button>
                </div>
                <p className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                  O agente executa probes nos 5 sistemas e salva os resultados no Registro de Verificação.
                </p>
              </div>

              {/* Running State Switch */}
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-stone-300/80 dark:border-white/10 bg-stone-100/70 dark:bg-white/5">
                <div>
                  <div className="text-xs font-bold text-stone-950 dark:text-amber-50">Execução Contínua em Segundo Plano</div>
                  <div className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                    Mantém a rotina ativa mesmo sem interação do usuário no painel
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsRunning(!isRunning)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    isRunning ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isRunning ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* WhatsApp Alerts Configuration */}
              <div className="space-y-3 p-4 rounded-xl border border-stone-300/80 dark:border-white/10 bg-stone-100/70 dark:bg-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-stone-950 dark:text-amber-50">Disparo de Alertas no WhatsApp</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifyWhatsApp(!notifyWhatsApp)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      notifyWhatsApp ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notifyWhatsApp ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {notifyWhatsApp && (
                  <div className="pt-2">
                    <label className="text-[11px] font-bold text-stone-900 dark:text-amber-200/80 block mb-1">
                      Número do Gestor / Plantão Meatz (WhatsApp com DDD):
                    </label>
                    <input
                      type="text"
                      value={managerPhone}
                      onChange={(e) => setManagerPhone(e.target.value)}
                      placeholder="+55 31 99876-5400"
                      className={`w-full px-3 py-2 rounded-xl text-xs font-medium border focus:outline-none focus:ring-1 focus:ring-[#E67E22] ${
                        darkMode
                          ? 'bg-black/30 border-[#471E24] text-amber-50'
                          : 'bg-white border-stone-300 text-stone-900'
                      }`}
                    />
                  </div>
                )}
              </div>

              {/* Sound Alerts */}
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-stone-300/80 dark:border-white/10 bg-stone-100/70 dark:bg-white/5">
                <div className="flex items-center gap-2">
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#E67E22]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-stone-500" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-stone-950 dark:text-amber-50">Sinal Sonoro ao Detectar Queda</div>
                    <div className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
                      Emite alerta sonoro no painel se houver falha crítica
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    soundEnabled ? 'bg-[#E67E22]' : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      soundEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Simulator Box: Test Failure Scenarios */}
              <div className="p-4 rounded-xl border border-amber-600/30 bg-amber-500/10 space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-amber-950 dark:text-amber-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#E67E22]" />
                  <span>Simulador de Falhas (Para Teste de Alertas)</span>
                </h5>
                <p className="text-[11px] text-stone-800 dark:text-amber-200/70 font-medium">
                  Clique para injetar um evento e validar o comportamento do painel e disparo de alertas:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onSimulateTestAlert(
                        'ifood-lojas',
                        'critical',
                        'iFood: Loja Sion Pausada Compulsoriamente'
                      )
                    }
                    className="p-2.5 rounded-lg bg-red-100 hover:bg-red-200 dark:bg-red-500/10 dark:hover:bg-red-500/20 border border-red-300 dark:border-red-500/30 text-red-950 dark:text-red-300 text-xs font-bold text-left transition-colors cursor-pointer"
                  >
                    Simular Pausa iFood (Sion)
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSimulateTestAlert(
                        'totens-videosoft',
                        'warning',
                        'Totem 01 Águas Claras: Bobina Esgotada'
                      )
                    }
                    className="p-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-300 dark:border-amber-500/30 text-amber-950 dark:text-amber-200 text-xs font-bold text-left transition-colors cursor-pointer"
                  >
                    Simular Fim de Papel Totem
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSimulateTestAlert(
                        'saipos-main',
                        'warning',
                        'Saipos: 4 Pedidos iFood com Atraso > 15m'
                      )
                    }
                    className="p-2.5 rounded-lg bg-sky-100 hover:bg-sky-200 dark:bg-sky-500/10 dark:hover:bg-sky-500/20 border border-sky-300 dark:border-sky-500/30 text-sky-950 dark:text-sky-200 text-xs font-bold text-left transition-colors cursor-pointer"
                  >
                    Simular Fila Saipos Travada
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSimulateTestAlert(
                        'delivery-direto',
                        'critical',
                        'Delivery Direto: Gateway Pix Indisponível'
                      )
                    }
                    className="p-2.5 rounded-lg bg-orange-100 hover:bg-orange-200 dark:bg-orange-500/10 dark:hover:bg-orange-500/20 border border-orange-300 dark:border-orange-500/30 text-orange-950 dark:text-orange-200 text-xs font-bold text-left transition-colors cursor-pointer"
                  >
                    Simular Queda Delivery Direto
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: STORE MANAGEMENT (Requested by User)              */}
          {/* ======================================================== */}
          {activeTab === 'stores' && onAddStore && onToggleStore && (
            <StoreManagerTab
              darkMode={darkMode}
              units={units || []}
              onAddStore={onAddStore}
              onToggleStore={onToggleStore}
              onDeleteStore={onDeleteStore}
              onSyncMerchantIds={() => {
                if (units) {
                  const activeIds = units.filter((u) => u.active !== false).map((u) => u.id).join(', ');
                  setCreds((prev) => ({
                    ...prev,
                    ifood: { ...prev.ifood, merchantIds: activeIds },
                  }));
                  setActiveTab('credentials');
                  setCredSubTab('ifood');
                }
              }}
            />
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between bg-black/[0.02] dark:bg-black/20 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-stone-700 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            className="px-5 py-2.5 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>Configurações Salvas com Sucesso!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar Todas as Configurações</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
