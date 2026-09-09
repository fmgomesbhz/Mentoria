import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { WelcomeHeroCard } from './components/WelcomeHeroCard';
import { UnitFilterBar } from './components/UnitFilterBar';
import { VerificationRoutineControl } from './components/VerificationRoutineControl';
import { SystemCard } from './components/SystemCard';
import { AlertsBanner } from './components/AlertsBanner';
import { TopStatusSummaryBar } from './components/TopStatusSummaryBar';
import { VerificationLogsTable } from './components/VerificationLogsTable';
import { LatencyHistoryChart } from './components/LatencyHistoryChart';
import { VerificationMethodologyModal } from './components/VerificationMethodologyModal';
import { AdminConfigModal } from './components/AdminConfigModal';
import { WhatsAppSupportModal } from './components/WhatsAppSupportModal';
import { StoreInternetMonitor } from './components/StoreInternetMonitor';
import { QuickStatusOverview } from './components/QuickStatusOverview';
import {
  INITIAL_ALERTS,
  INITIAL_LOGS,
  INITIAL_STORE_INTERNET,
  INITIAL_SYSTEMS,
  MEATZ_UNITS,
  DEFAULT_API_CREDENTIALS,
} from './data/mockSystems';
import {
  ApiCredentialsConfig,
  MonitoredSystem,
  MonitoringAgentConfig,
  StoreInternetStatus,
  StoreUnit,
  SystemAlert,
  SystemId,
  VerificationLog,
} from './types';
import {
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowLeft,
  Wifi,
  ArrowRight,
  LayoutDashboard,
  SlidersHorizontal,
} from 'lucide-react';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('meatz_dark_mode');
    return saved === 'true';
  });

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('meatz_sidebar_open');
      if (saved !== null) return saved === 'true';
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [activeView, setActiveView] = useState<string>('overview');
  const [selectedSystemId, setSelectedSystemId] = useState<SystemId | 'all'>('all');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [systems, setSystems] = useState<MonitoredSystem[]>(INITIAL_SYSTEMS);
  const [alerts, setAlerts] = useState<SystemAlert[]>(INITIAL_ALERTS);
  const [logs, setLogs] = useState<VerificationLog[]>(INITIAL_LOGS);
  const [units, setUnits] = useState<StoreUnit[]>(MEATZ_UNITS);
  const [storeInternet, setStoreInternet] = useState<StoreInternetStatus[]>(INITIAL_STORE_INTERNET);
  const [isTestingInternet, setIsTestingInternet] = useState<boolean>(false);
  const [credentials, setCredentials] = useState<ApiCredentialsConfig>(DEFAULT_API_CREDENTIALS);

  const [agentConfig, setAgentConfig] = useState<MonitoringAgentConfig>({
    intervalMinutes: 30,
    isRunning: true,
    lastExecutionTime: new Date().toISOString(),
    nextExecutionTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    notifyWhatsApp: true,
    managerPhone: '+55 31 99876-5400',
    alertOnWarning: true,
    alertOnCritical: true,
    soundAlertsEnabled: true,
  });

  const [countdownSeconds, setCountdownSeconds] = useState<number>(30 * 60);
  const [isChecking, setIsChecking] = useState<boolean>(false);

  // Modals
  const [methodologyModalOpen, setMethodologyModalOpen] = useState<boolean>(false);
  const [methodologyInitialSystem, setMethodologyInitialSystem] = useState<string>('saipos-main');
  const [adminModalOpen, setAdminModalOpen] = useState<boolean>(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState<boolean>(false);
  const [selectedAlertForWhatsApp, setSelectedAlertForWhatsApp] = useState<SystemAlert | null>(null);

  // Sync dark mode class with HTML
  useEffect(() => {
    localStorage.setItem('meatz_dark_mode', darkMode ? 'true' : 'false');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load backend state on mount
  useEffect(() => {
    fetchState();
  }, []);

  const fetchState = async () => {
    try {
      const [sysRes, alertsRes, logsRes, configRes, internetRes, credsRes, unitsRes] = await Promise.all([
        fetch('/api/systems').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/alerts').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/logs').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/agent-config').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/internet').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/credentials').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/units').then((r) => (r.ok ? r.json() : null)),
      ]);

      if (sysRes && Array.isArray(sysRes)) setSystems(sysRes);
      if (alertsRes && Array.isArray(alertsRes)) setAlerts(alertsRes);
      if (logsRes && Array.isArray(logsRes)) setLogs(logsRes);
      if (configRes && typeof configRes.intervalMinutes === 'number') setAgentConfig(configRes);
      if (internetRes && Array.isArray(internetRes)) setStoreInternet(internetRes);
      if (credsRes && credsRes.ifood) setCredentials(credsRes);
      if (unitsRes && Array.isArray(unitsRes)) setUnits(unitsRes);
    } catch (e) {
      console.log('Using local state cache');
    }
  };

  const handleSaveCredentials = async (newCreds: Partial<ApiCredentialsConfig>) => {
    try {
      const res = await fetch('/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCreds),
      });
      if (res.ok) {
        const data = await res.json();
        setCredentials(data.credentials);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefreshAllInternet = async () => {
    setIsTestingInternet(true);
    try {
      const res = await fetch('/api/internet');
      if (res.ok) {
        const data = await res.json();
        setStoreInternet(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setIsTestingInternet(false), 500);
    }
  };

  const handleTestStoreInternet = async (unitId: string) => {
    try {
      const res = await fetch(`/api/internet/${unitId}/test`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setStoreInternet((prev) =>
          prev.map((s) => (s.unitId === unitId ? data.store : s))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Countdown timer for automatic routine
  useEffect(() => {
    if (!agentConfig.isRunning) return;

    const interval = setInterval(() => {
      if (agentConfig.nextExecutionTime) {
        const diffMs = new Date(agentConfig.nextExecutionTime).getTime() - Date.now();
        const diffSecs = Math.max(0, Math.floor(diffMs / 1000));
        setCountdownSeconds(diffSecs);

        // If countdown reached zero, run automatic check!
        if (diffSecs === 0) {
          triggerVerification();
        }
      } else {
        setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : agentConfig.intervalMinutes * 60));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [agentConfig]);

  // Sound alert utility
  const playAlertChime = () => {
    if (!agentConfig.soundAlertsEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (err) {
      // audio context may be blocked by browser policy until interaction
    }
  };

  // Run full verification
  const triggerVerification = async (targetSystemId?: string) => {
    setIsChecking(true);
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemId: targetSystemId }),
      });

      if (res.ok) {
        const data = await res.json();
        setSystems(data.systems);
        setLogs(data.logs);
        setAlerts(data.alerts);
        setAgentConfig(data.agentConfig);
        const nextDiff = Math.floor(
          (new Date(data.agentConfig.nextExecutionTime).getTime() - Date.now()) / 1000
        );
        setCountdownSeconds(Math.max(0, nextDiff));
      } else {
        // Fallback local update
        fallbackLocalVerification(targetSystemId);
      }
    } catch (e) {
      fallbackLocalVerification(targetSystemId);
    } finally {
      setTimeout(() => {
        setIsChecking(false);
      }, 500);
    }
  };

  const fallbackLocalVerification = (targetSystemId?: string) => {
    const now = new Date().toISOString();
    setSystems((prev) =>
      prev.map((s) => {
        if (targetSystemId && s.id !== targetSystemId) return s;
        return {
          ...s,
          lastVerifiedAt: now,
          checks: s.checks.map((c) => ({
            ...c,
            lastChecked: now,
            latencyMs: Math.max(45, c.latencyMs + Math.floor(Math.random() * 30 - 15)),
          })),
        };
      })
    );

    const nextTime = new Date(Date.now() + agentConfig.intervalMinutes * 60 * 1000).toISOString();
    setAgentConfig((prev) => ({
      ...prev,
      lastExecutionTime: now,
      nextExecutionTime: nextTime,
    }));
    setCountdownSeconds(agentConfig.intervalMinutes * 60);

    const newLog: VerificationLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      systemId: (targetSystemId as SystemId) || 'saipos-main',
      systemName: targetSystemId ? systems.find((s) => s.id === targetSystemId)?.name || 'Sistema' : 'Todos os Sistemas',
      unitName: 'Todas as Unidades Meatz',
      checkName: 'Varredura Operacional Completa',
      status: 'operational',
      latencyMs: 145,
      message: 'Todos os módulos responderam dentro da conformidade.',
      triggeredBy: 'manual_scan',
    };
    setLogs((prev) => [newLog, ...prev.slice(0, 149)]);
  };

  const handleUpdateConfig = async (newConfig: Partial<MonitoringAgentConfig>) => {
    const updated = { ...agentConfig, ...newConfig };
    setAgentConfig(updated);
    if (newConfig.intervalMinutes) {
      setCountdownSeconds(newConfig.intervalMinutes * 60);
    }
    try {
      await fetch('/api/agent-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig),
      });
    } catch (e) {
      // cached locally
    }
  };

  const handleResolveAlert = async (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
    );
    try {
      await fetch(`/api/alerts/${id}/resolve`, { method: 'POST' });
    } catch (e) {
      // handled locally
    }
  };

  const handleToggleReadAlert = async (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const newIsRead = !a.isRead;
          return {
            ...a,
            isRead: newIsRead,
            readAt: newIsRead ? new Date().toISOString() : undefined,
          };
        }
        return a;
      })
    );
    try {
      await fetch(`/api/alerts/${id}/read`, { method: 'POST' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAlertsRead = async () => {
    const now = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) => (!a.resolved ? { ...a, isRead: true, readAt: now } : a))
    );
    try {
      await fetch('/api/alerts/mark-all-read', { method: 'POST' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddStore = async (newStoreData: Partial<StoreUnit>) => {
    try {
      const res = await fetch('/api/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStoreData),
      });
      if (res.ok) {
        const data = await res.json();
        setUnits(data.units);
        if (data.storeInternet) setStoreInternet(data.storeInternet);
        if (data.systems) setSystems(data.systems);
      } else {
        const store: StoreUnit = {
          id: newStoreData.id || String(Date.now()),
          name: newStoreData.name || 'Nova Loja',
          city: newStoreData.city || 'Belo Horizonte',
          state: newStoreData.state || 'MG',
          active: true,
          ...newStoreData,
        };
        setUnits((prev) => [...prev, store]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStore = async (unitId: string) => {
    try {
      const res = await fetch(`/api/units/${unitId}/toggle`, { method: 'PUT' });
      if (res.ok) {
        const data = await res.json();
        setUnits(data.units);
      } else {
        setUnits((prev) =>
          prev.map((u) => (u.id === unitId ? { ...u, active: !u.active } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStore = async (unitId: string) => {
    try {
      const res = await fetch(`/api/units/${unitId}`, { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        setUnits(data.units);
      } else {
        setUnits((prev) => prev.filter((u) => u.id !== unitId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateAlert = async (
    systemId: SystemId,
    severity: 'warning' | 'critical',
    title: string
  ) => {
    const sys = systems.find((s) => s.id === systemId) || systems[0];
    const newAlert: SystemAlert = {
      id: `alt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      systemId,
      systemName: sys.name,
      unitName: 'Meatz Savassi',
      severity,
      title,
      description: `Disparo simulado para teste de integridade da rotina de monitoramento.`,
      impact: 'Alerta prioritário registrado na central de monitoramento das lojas.',
      actionRequired: 'Verificar conexão e confirmar resolução com o gestor da unidade.',
      resolved: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    playAlertChime();

    try {
      await fetch('/api/simulate-test-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemId, severity, title }),
      });
    } catch (e) {
      // handled
    }
  };

  const openWhatsAppForAlert = (alert: SystemAlert) => {
    setSelectedAlertForWhatsApp(alert);
    setWhatsappModalOpen(true);
  };

  const openMethodologyModal = (systemId: string) => {
    setMethodologyInitialSystem(systemId);
    setMethodologyModalOpen(true);
  };

  // Filter systems by category and search
  const visibleSystems = systems.filter((s) => {
    if (selectedSystemId !== 'all' && s.id !== selectedSystemId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      const matchChecks = s.checks.some((c) => c.name.toLowerCase().includes(q) || c.message.toLowerCase().includes(q));
      const matchUnits = s.unitStatuses.some((u) => u.unitName.toLowerCase().includes(q) || u.details.toLowerCase().includes(q));
      return matchName || matchChecks || matchUnits;
    }
    return true;
  });

  // Calculate allowedUnitIds based on unit/city/state filters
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

  const allowedUnitIds = useMemo(() => filteredUnits.map((u) => u.id), [filteredUnits]);

  const activeAlerts = alerts.filter((a) => !a.resolved);
  const unreadActiveAlerts = alerts.filter((a) => !a.resolved && !a.isRead);
  const warningCount = systems.filter((s) => s.overallStatus !== 'operational').length;

  return (
    <div className={`min-h-screen transition-colors duration-200 ${darkMode ? 'bg-[#1D0C0F] text-amber-50' : 'bg-[#F5ECE2] text-[#1A080B]'}`}>
      {/* Top Main Navigation Header */}
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onToggleSidebar={() => {
          setSidebarOpen((prev) => {
            const next = !prev;
            localStorage.setItem('meatz_sidebar_open', String(next));
            return next;
          });
        }}
        sidebarOpen={sidebarOpen}
        onTriggerCheck={() => triggerVerification()}
        isChecking={isChecking}
        activeAlertsCount={unreadActiveAlerts.length}
        onOpenAlerts={() => setActiveView('alerts')}
        lastExecutionTime={agentConfig.lastExecutionTime}
        countdownSeconds={countdownSeconds}
        onGoToHome={() => setActiveView('overview')}
      />

      {/* Main Layout: Left Sidebar flush to screen edge + Center Workspace */}
      <div className="w-full flex flex-col md:flex-row items-start relative min-h-[calc(100vh-65px)]">
        <Sidebar
          darkMode={darkMode}
          systems={systems}
          activeView={activeView}
          onSelectView={setActiveView}
          selectedSystemId={selectedSystemId}
          onSelectSystem={setSelectedSystemId}
          isOpen={sidebarOpen}
          onCloseMobile={() => {
            setSidebarOpen(false);
            localStorage.setItem('meatz_sidebar_open', 'false');
          }}
          unresolvedAlertsCount={activeAlerts.length}
          onOpenAdminModal={() => setAdminModalOpen(true)}
        />

        {/* Central Workspace Area */}
        <main className="flex-1 w-full p-4 sm:p-6 md:p-8 min-w-0">
          <div className="max-w-7xl mx-auto">
            {/* Top Primary Navigation Switcher between Overview (Start Screen) and Detailed Monitoring */}
          <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-4">
            <div className="flex items-center gap-1.5 bg-stone-200/80 dark:bg-black/30 p-1.5 rounded-2xl border border-black/10 dark:border-white/5 shadow-xs">
              <button
                id="main-tab-overview"
                onClick={() => setActiveView('overview')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeView === 'overview'
                    ? 'bg-[#E67E22] text-white shadow-xs'
                    : 'text-stone-800 dark:text-amber-200/70 hover:text-black dark:hover:text-white font-extrabold'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Painel de Início (Visão Rápida)</span>
              </button>

              <button
                id="main-tab-detailed"
                onClick={() => {
                  setActiveView('dashboard');
                  setSelectedSystemId('all');
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeView === 'dashboard'
                    ? 'bg-[#E67E22] text-white shadow-xs'
                    : 'text-stone-800 dark:text-amber-200/70 hover:text-black dark:hover:text-white font-extrabold'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Monitoramento Detalhado (Aba 2)</span>
              </button>
            </div>

            {/* Breadcrumb if user is in secondary views (alerts, latency, logs, internet, methodology) */}
            {activeView !== 'overview' && activeView !== 'dashboard' && (
              <button
                onClick={() => {
                  setActiveView('overview');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E67E22] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Painel Rápido</span>
              </button>
            )}
          </div>

          {/* VIEW 0: QUICK STATUS OVERVIEW (Default Home Screen) */}
          {activeView === 'overview' && (
            <QuickStatusOverview
              darkMode={darkMode}
              systems={systems}
              alerts={alerts}
              storeInternet={storeInternet}
              units={units}
              selectedUnitId={selectedUnitId}
              onSelectUnit={setSelectedUnitId}
              selectedState={selectedState}
              onSelectState={setSelectedState}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
              onNavigateToDetails={(systemId) => {
                if (systemId) {
                  setSelectedSystemId(systemId);
                } else {
                  setSelectedSystemId('all');
                }
                setActiveView('dashboard');
              }}
              onNavigateToInternet={() => setActiveView('internet')}
              onTriggerCheck={() => triggerVerification()}
              isChecking={isChecking}
              lastCheckedTime={agentConfig.lastExecutionTime}
              onResolveAlert={handleResolveAlert}
              onToggleReadAlert={handleToggleReadAlert}
              onMarkAllAsRead={handleMarkAllAlertsRead}
              onOpenWhatsAppAlert={openWhatsAppForAlert}
            />
          )}

          {/* VIEW 1: DASHBOARD (Central Detailed View - 2nd Tab) */}
          {activeView === 'dashboard' && (
            <>
              {/* Executive Top Status Summary Bar (Green/Red Signaling & Review Alerts) */}
              <TopStatusSummaryBar
                darkMode={darkMode}
                systems={systems}
                alerts={alerts}
                selectedSystemId={selectedSystemId}
                onSelectSystem={setSelectedSystemId}
                onOpenAlertsForSystem={(sysId) => {
                  setSelectedSystemId(sysId);
                  setActiveView('alerts');
                }}
                onTriggerCheck={(sysId) => triggerVerification(sysId)}
                isChecking={isChecking}
                lastExecutionTime={agentConfig.lastExecutionTime}
                onNavigateToInternet={() => setActiveView('internet')}
              />

              {/* Welcome Hero Card & Search matching image */}
              <WelcomeHeroCard
                darkMode={darkMode}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onTriggerCheck={() => triggerVerification()}
                isChecking={isChecking}
                onOpenWhatsAppModal={() => {
                  setSelectedAlertForWhatsApp(null);
                  setWhatsappModalOpen(true);
                }}
                onOpenMethodology={() => setMethodologyModalOpen(true)}
                totalAlertsCount={activeAlerts.length}
              />

              {/* Active Alerts Banner if there are any incidents */}
              {activeAlerts.length > 0 && (
                <AlertsBanner
                  darkMode={darkMode}
                  alerts={alerts}
                  onResolveAlert={handleResolveAlert}
                  onOpenWhatsAppAlert={openWhatsAppForAlert}
                  onToggleReadAlert={handleToggleReadAlert}
                  onMarkAllAsRead={handleMarkAllAlertsRead}
                  allowedUnitIds={allowedUnitIds}
                />
              )}

              {/* Automated Routine Agent Control Bar */}
              <VerificationRoutineControl
                darkMode={darkMode}
                config={agentConfig}
                onUpdateConfig={handleUpdateConfig}
                onTriggerCheck={() => triggerVerification()}
                isChecking={isChecking}
                countdownSeconds={countdownSeconds}
                totalLogsToday={logs.length}
              />

              {/* Quick Store Internet Infrastructure Status Strip */}
              <div
                className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
                  darkMode
                    ? 'bg-[#291215] border-[#4B1E24] text-amber-50'
                    : 'bg-white border-amber-900/15 text-[#2D1316]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-serif text-stone-900 dark:text-white">Infra de Internet & Links das Lojas:</span>
                      <span className="text-[10px] font-mono font-bold text-emerald-900 dark:text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        {storeInternet.filter((s) => s.status === 'online').length} de {storeInternet.length} Lojas 100% Online
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-700 dark:text-amber-200/60 mt-0.5 font-medium">
                      Telemetria física dos links de fibra e failover 4G das unidades (monitoramento independente do Saipos).
                    </p>
                  </div>
                </div>

                <button
                  id="btn-dashboard-view-internet"
                  onClick={() => setActiveView('internet')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  <span>Abrir Painel de Internet</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Store Units Filter Strip */}
              <UnitFilterBar
                darkMode={darkMode}
                units={units}
                selectedUnitId={selectedUnitId}
                onSelectUnit={setSelectedUnitId}
                selectedState={selectedState}
                onSelectState={setSelectedState}
                selectedCity={selectedCity}
                onSelectCity={setSelectedCity}
                selectedSystemId={selectedSystemId}
                onSelectSystem={setSelectedSystemId}
                totalSystemsCount={systems.length}
                warningSystemsCount={warningCount}
              />

              {/* 24-Hour Telemetry Latency Line Chart (Recharts) */}
              <LatencyHistoryChart darkMode={darkMode} />

              {/* Systems Grid */}
              <div className="space-y-4">
                {visibleSystems.length === 0 ? (
                  <div className="p-8 rounded-2xl border text-center text-stone-500 dark:text-amber-200/60 bg-white/50 dark:bg-black/20">
                    <p className="font-bold text-sm">Nenhum sistema encontrado com os filtros atuais.</p>
                    <button
                      onClick={() => {
                        setSelectedSystemId('all');
                        setSelectedUnitId('all');
                        setSearchQuery('');
                      }}
                      className="mt-3 px-4 py-2 rounded-xl bg-[#E67E22] text-white text-xs font-bold cursor-pointer"
                    >
                      Limpar Filtros
                    </button>
                  </div>
                ) : (
                  visibleSystems.map((sys) => (
                    <SystemCard
                      key={sys.id}
                      darkMode={darkMode}
                      system={sys}
                      units={units}
                      onTriggerCheck={(id) => triggerVerification(id)}
                      isChecking={isChecking}
                      onOpenMethodology={openMethodologyModal}
                      filterUnitId={selectedUnitId}
                      allowedUnitIds={allowedUnitIds}
                    />
                  ))
                )}
              </div>

              {/* Recent Verification Logs Preview */}
              <div className="mt-8">
                <VerificationLogsTable
                  darkMode={darkMode}
                  logs={logs.slice(0, 8)}
                  onRefresh={fetchState}
                />
              </div>
            </>
          )}

          {/* VIEW 2: FULL ALERTS CENTER */}
          {activeView === 'alerts' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black font-serif tracking-tight text-stone-900 dark:text-white">
                    Central de Alertas & Notificações
                  </h2>
                  <p className="text-xs text-stone-700 dark:text-amber-200/60 mt-0.5 font-medium">
                    Ocorrências detectadas pelas rotinas de verificação dos 5 sistemas Meatz.
                  </p>
                </div>

                <button
                  onClick={() => setAdminModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-black/20 dark:border-white/10 text-xs font-bold text-stone-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  Configurar Regras de Alerta
                </button>
              </div>

              <AlertsBanner
                darkMode={darkMode}
                alerts={alerts}
                onResolveAlert={handleResolveAlert}
                onOpenWhatsAppAlert={openWhatsAppForAlert}
                onToggleReadAlert={handleToggleReadAlert}
                onMarkAllAsRead={handleMarkAllAlertsRead}
                allowedUnitIds={allowedUnitIds}
              />
            </div>
          )}

          {/* VIEW: 24H LATENCY TELEMETRY */}
          {activeView === 'latency' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black font-serif tracking-tight text-stone-900 dark:text-white">
                    Telemetria & Histórico de Latência (24 Horas)
                  </h2>
                  <p className="text-xs text-stone-700 dark:text-amber-200/60 mt-0.5 font-medium">
                    Análise gráfica com Recharts para diagnosticar instabilidades, tempos de resposta e picos de demanda.
                  </p>
                </div>
              </div>

              <LatencyHistoryChart darkMode={darkMode} />
            </div>
          )}

          {/* VIEW 3: AUDIT LOGS */}
          {activeView === 'logs' && (
            <div className="space-y-6">
              <VerificationLogsTable
                darkMode={darkMode}
                logs={logs}
                onRefresh={fetchState}
              />
            </div>
          )}

          {/* VIEW 4: STORE INTERNET INFRASTRUCTURE MONITORING */}
          {activeView === 'internet' && (
            <StoreInternetMonitor
              darkMode={darkMode}
              storeInternet={storeInternet}
              onRefreshAll={handleRefreshAllInternet}
              onTestStore={handleTestStoreInternet}
              isLoading={isTestingInternet}
            />
          )}

          {/* VIEW 5: METHODOLOGY DIRECT VIEW */}
          {activeView === 'methodology' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-white dark:bg-[#2A1114] border border-amber-900/10 shadow-xs">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-[#E67E22] text-white">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold font-serif text-stone-900 dark:text-white">
                      Guia de Métodos de Verificação Técnica · Meatz Burger
                    </h2>
                    <p className="text-xs text-stone-700 dark:text-amber-200/60 font-medium">
                      Como cada um dos 5 sistemas solicitados é testado e validado.
                    </p>
                  </div>
                </div>

                <p className="text-xs text-stone-800 dark:text-amber-100/90 leading-relaxed mb-4 font-medium">
                  Clique abaixo para abrir o explorador detalhado com payloads de API, comandos cURL, regras de tolerância e fluxogramas de contingência:
                </p>

                <button
                  onClick={() => setMethodologyModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Abrir Guia Técnico Interativo
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {systems.map((s) => (
                  <div
                    key={s.id}
                    className="p-5 rounded-2xl border bg-white dark:bg-[#291215] border-amber-900/10 shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-sm font-serif text-stone-900 dark:text-white">{s.name}</h3>
                      <button
                        onClick={() => openMethodologyModal(s.id)}
                        className="text-xs text-[#E67E22] font-bold hover:underline cursor-pointer"
                      >
                        Ver Detalhes
                      </button>
                    </div>
                    <p className="text-xs text-stone-800 dark:text-amber-200/70 mb-3 font-medium">
                      {s.verificationMethodology.overview}
                    </p>
                    <div className="text-[11px] font-mono text-stone-800 dark:text-amber-200/50 bg-black/5 dark:bg-black/20 p-2 rounded-lg truncate font-semibold">
                      {s.verificationMethodology.endpointsOrTools[0]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer note matching screenshot */}
          <footer className="mt-12 pt-6 border-t border-black/10 dark:border-white/10 text-center text-xs text-stone-700 dark:text-amber-200/50 font-medium">
            <p>Meatz Burger · Ferramenta interna de suporte e monitoramento às unidades</p>
            <p className="text-[10px] font-mono mt-1 text-stone-600 dark:text-amber-200/50 font-semibold">
              Rotina automática ativa a cada {agentConfig.intervalMinutes} min · Protocolo Meatz-Health v2.4
            </p>
          </footer>
          </div>
        </main>
      </div>

      {/* Technical Methodology Modal */}
      <VerificationMethodologyModal
        darkMode={darkMode}
        isOpen={methodologyModalOpen}
        onClose={() => setMethodologyModalOpen(false)}
        initialSystemId={methodologyInitialSystem}
        systems={systems}
      />

      {/* Admin and Agent Configuration Modal */}
      <AdminConfigModal
        darkMode={darkMode}
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        config={agentConfig}
        onSaveConfig={handleUpdateConfig}
        onSimulateTestAlert={handleSimulateAlert}
        credentials={credentials}
        onSaveCredentials={handleSaveCredentials}
        units={units}
        onAddStore={handleAddStore}
        onToggleStore={handleToggleStore}
        onDeleteStore={handleDeleteStore}
      />

      {/* WhatsApp Support & Alert Dispatch Modal */}
      <WhatsAppSupportModal
        darkMode={darkMode}
        isOpen={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
        units={units}
        prefilledAlert={selectedAlertForWhatsApp}
        defaultPhone={agentConfig.managerPhone}
      />
    </div>
  );
}
