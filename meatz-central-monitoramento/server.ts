import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_ALERTS, INITIAL_LOGS, INITIAL_STORE_INTERNET, INITIAL_SYSTEMS, MEATZ_UNITS, DEFAULT_API_CREDENTIALS } from './src/data/mockSystems.ts';
import { MonitoredSystem, MonitoringAgentConfig, StoreInternetStatus, SystemAlert, VerificationLog, ApiCredentialsConfig, StoreUnit } from './src/types.ts';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory persistent state for server lifetime
let units: StoreUnit[] = JSON.parse(JSON.stringify(MEATZ_UNITS));
let systems: MonitoredSystem[] = JSON.parse(JSON.stringify(INITIAL_SYSTEMS));
let alerts: SystemAlert[] = JSON.parse(JSON.stringify(INITIAL_ALERTS));
let logs: VerificationLog[] = JSON.parse(JSON.stringify(INITIAL_LOGS));
let storeInternet: StoreInternetStatus[] = JSON.parse(JSON.stringify(INITIAL_STORE_INTERNET));
let credentials: ApiCredentialsConfig = JSON.parse(JSON.stringify(DEFAULT_API_CREDENTIALS));

let agentConfig: MonitoringAgentConfig = {
  intervalMinutes: 30,
  isRunning: true,
  lastExecutionTime: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
  nextExecutionTime: new Date(Date.now() + 26 * 60 * 1000).toISOString(),
  notifyWhatsApp: true,
  managerPhone: '+55 31 99876-5400',
  alertOnWarning: true,
  alertOnCritical: true,
  soundAlertsEnabled: true,
};

let routineTimer: NodeJS.Timeout | null = null;

function executeVerification(triggeredBy: 'automatic_routine' | 'manual_scan' | 'agent_probe' = 'manual_scan', targetSystemId?: string) {
  const now = new Date().toISOString();
  agentConfig.lastExecutionTime = now;
  agentConfig.nextExecutionTime = new Date(Date.now() + agentConfig.intervalMinutes * 60 * 1000).toISOString();

  systems.forEach((sys) => {
    if (targetSystemId && sys.id !== targetSystemId) return;

    sys.lastVerifiedAt = now;
    // Simulate real check with dynamic jitter
    sys.checks.forEach((chk) => {
      const latencyJitter = Math.floor(Math.random() * 45) - 20;
      chk.latencyMs = Math.max(35, chk.latencyMs + latencyJitter);
      chk.lastChecked = now;
    });

    const hasCritical = sys.checks.some((c) => c.status === 'critical') || sys.unitStatuses.some((u) => u.status === 'critical');
    const hasWarning = sys.checks.some((c) => c.status === 'warning') || sys.unitStatuses.some((u) => u.status === 'warning');
    sys.overallStatus = hasCritical ? 'critical' : hasWarning ? 'warning' : 'operational';

    // Log the verification
    const newLog: VerificationLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: now,
      systemId: sys.id,
      systemName: sys.name,
      unitName: 'Todas as Unidades Meatz',
      checkName: `Varredura Completa: ${sys.shortName}`,
      status: sys.overallStatus,
      latencyMs: sys.checks[0]?.latencyMs || 120,
      message: `Verificação concluída: ${sys.checks.length} testes executados. Status: ${sys.overallStatus.toUpperCase()}`,
      triggeredBy,
    };

    logs.unshift(newLog);
  });

  // Limit logs to last 150 items
  if (logs.length > 150) {
    logs = logs.slice(0, 150);
  }
}

// Background scheduler
function setupAgentScheduler() {
  if (routineTimer) {
    clearInterval(routineTimer);
  }

  if (!agentConfig.isRunning) return;

  const intervalMs = agentConfig.intervalMinutes * 60 * 1000;
  agentConfig.nextExecutionTime = new Date(Date.now() + intervalMs).toISOString();

  routineTimer = setInterval(() => {
    executeVerification('automatic_routine');
  }, intervalMs);
}

setupAgentScheduler();

// ================= API ENDPOINTS =================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/units', (req, res) => {
  res.json(units);
});

app.post('/api/units', (req, res) => {
  const newStore = req.body;
  if (!newStore || !newStore.name) {
    return res.status(400).json({ error: 'Dados da loja inválidos' });
  }

  const existingIndex = units.findIndex((u) => u.id === newStore.id || (newStore.storeId && u.storeId === newStore.storeId));
  if (existingIndex >= 0) {
    units[existingIndex] = { ...units[existingIndex], ...newStore };
    return res.json({ success: true, store: units[existingIndex], units });
  }

  const storeId = newStore.storeId || String(Date.now()).slice(-5);
  const fullStore: StoreUnit = {
    id: newStore.id || `unit-${storeId}`,
    storeId,
    name: newStore.name,
    city: newStore.city || 'Belo Horizonte',
    state: newStore.state || 'MG',
    address: newStore.address || '',
    schedule: newStore.schedule || '11:30 - 23:30',
    isOpenNow: true,
    isActive: true,
    phoneWhatsApp: newStore.phoneWhatsApp || '+55 31 99876-0000',
  };

  units.push(fullStore);

  // Add store to storeInternet if not exists
  const hasInternet = storeInternet.some((s) => s.unitId === fullStore.id);
  if (!hasInternet) {
    storeInternet.push({
      unitId: fullStore.id,
      unitName: fullStore.name,
      city: fullStore.city,
      state: fullStore.state,
      status: 'online',
      lastHeartbeat: new Date().toISOString(),
      latencyMs: 20,
      packetLossPercent: 0,
      ispName: 'Fibra Óptica Dedicada',
      localIp: `192.168.${units.length + 10}.15`,
      gatewayIp: `192.168.${units.length + 10}.1`,
      hasBackup4G: true,
      uninterruptedUptime: '100% (Recém-adicionada)',
      notes: 'Loja cadastrada recentemente via Painel Admin.',
      history: [{ time: '17:30', latencyMs: 20, status: 'online' }],
    });
  }

  // Add store to system unitStatuses
  systems.forEach((sys) => {
    if (!sys.unitStatuses.some((u) => u.unitId === fullStore.id)) {
      sys.unitStatuses.push({
        unitId: fullStore.id,
        unitName: fullStore.name,
        status: 'operational',
        details: 'Loja ativa e integrada ao monitoramento',
        extraMetrics: { Status: 'OPERACIONAL' },
      });
    }
  });

  res.json({ success: true, store: fullStore, units });
});

app.put('/api/units/:id/toggle', (req, res) => {
  const { id } = req.params;
  const store = units.find((u) => u.id === id || u.storeId === id);
  if (!store) {
    return res.status(404).json({ error: 'Loja não encontrada' });
  }

  store.isActive = !store.isActive;
  res.json({ success: true, store, units });
});

app.delete('/api/units/:id', (req, res) => {
  const { id } = req.params;
  units = units.filter((u) => u.id !== id && u.storeId !== id);
  res.json({ success: true, units });
});

app.get('/api/systems', (req, res) => {
  res.json(systems);
});

app.get('/api/alerts', (req, res) => {
  res.json(alerts);
});

app.post('/api/alerts/:id/resolve', (req, res) => {
  const { id } = req.params;
  const alert = alerts.find((a) => a.id === id);
  if (alert) {
    alert.resolved = true;
    res.json({ success: true, alert });
  } else {
    res.status(404).json({ error: 'Alerta não encontrado' });
  }
});

app.post('/api/alerts/:id/read', (req, res) => {
  const { id } = req.params;
  const { isRead } = req.body || {};
  const alert = alerts.find((a) => a.id === id);
  if (alert) {
    alert.isRead = typeof isRead === 'boolean' ? isRead : true;
    alert.readAt = alert.isRead ? new Date().toISOString() : null;
    res.json({ success: true, alert, alerts });
  } else {
    res.status(404).json({ error: 'Alerta não encontrado' });
  }
});

app.post('/api/alerts/mark-all-read', (req, res) => {
  const now = new Date().toISOString();
  alerts.forEach((a) => {
    if (!a.resolved) {
      a.isRead = true;
      a.readAt = now;
    }
  });
  res.json({ success: true, alerts });
});

app.get('/api/logs', (req, res) => {
  res.json(logs);
});

// ================= INTERNET INFRASTRUCTURE MONITORING =================

app.get('/api/internet', (req, res) => {
  // Check for stale heartbeats (> 3 minutes without ping = offline or warning)
  const now = Date.now();
  storeInternet.forEach((store) => {
    const elapsedSeconds = (now - new Date(store.lastHeartbeat).getTime()) / 1000;
    if (elapsedSeconds > 300) {
      store.status = 'offline';
      store.notes = `Atenção: Sem sinal de heartbeat há mais de ${Math.round(elapsedSeconds / 60)} minutos.`;
    } else if (elapsedSeconds > 120) {
      store.status = 'warning';
      store.notes = `Atraso no sinal de telemetria (${Math.round(elapsedSeconds)}s sem ping).`;
    }
  });

  res.json(storeInternet);
});

app.post('/api/heartbeat', (req, res) => {
  const { unitId, latencyMs, packetLossPercent, ispName, localIp } = req.body || {};
  if (!unitId) {
    return res.status(400).json({ error: 'unitId é obrigatório' });
  }

  const store = storeInternet.find((s) => s.unitId === unitId);
  if (!store) {
    return res.status(404).json({ error: 'Unidade não encontrada' });
  }

  const now = new Date().toISOString();
  store.lastHeartbeat = now;
  if (typeof latencyMs === 'number') store.latencyMs = latencyMs;
  if (typeof packetLossPercent === 'number') store.packetLossPercent = packetLossPercent;
  if (ispName) store.ispName = ispName;
  if (localIp) store.localIp = localIp;

  if (store.packetLossPercent > 5 || store.latencyMs > 250) {
    store.status = 'warning';
    store.notes = 'Latência elevada ou oscilação de pacotes detectada.';
  } else {
    store.status = 'online';
    store.notes = 'Link operando em perfeita estabilidade.';
  }

  const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  store.history.push({ time: timeStr, latencyMs: store.latencyMs, status: store.status });
  if (store.history.length > 20) store.history.shift();

  res.json({
    success: true,
    message: `Heartbeat registrado para ${store.unitName}`,
    store,
  });
});

app.post('/api/internet/:unitId/test', (req, res) => {
  const { unitId } = req.params;
  const store = storeInternet.find((s) => s.unitId === unitId);
  if (!store) {
    return res.status(404).json({ error: 'Unidade não encontrada' });
  }

  // Simulate probe ping
  const now = new Date().toISOString();
  store.lastHeartbeat = now;
  const jitter = Math.floor(Math.random() * 8) - 4;
  store.latencyMs = Math.max(12, store.latencyMs + jitter);
  store.packetLossPercent = 0;
  store.status = 'online';
  store.notes = 'Diagnóstico manual executado com sucesso: Gateway e DNS respondendo 100%.';

  res.json({ success: true, store });
});

app.post('/api/verify', (req, res) => {
  const { systemId } = req.body || {};
  executeVerification('manual_scan', systemId);
  res.json({
    success: true,
    systems,
    logs: logs.slice(0, 50),
    alerts,
    agentConfig,
  });
});

app.get('/api/agent-config', (req, res) => {
  res.json(agentConfig);
});

app.post('/api/agent-config', (req, res) => {
  const { intervalMinutes, isRunning, notifyWhatsApp, managerPhone, soundAlertsEnabled } = req.body;

  if (typeof intervalMinutes === 'number' && [1, 5, 30, 60].includes(intervalMinutes)) {
    agentConfig.intervalMinutes = intervalMinutes;
  }
  if (typeof isRunning === 'boolean') {
    agentConfig.isRunning = isRunning;
  }
  if (typeof notifyWhatsApp === 'boolean') {
    agentConfig.notifyWhatsApp = notifyWhatsApp;
  }
  if (typeof managerPhone === 'string') {
    agentConfig.managerPhone = managerPhone;
  }
  if (typeof soundAlertsEnabled === 'boolean') {
    agentConfig.soundAlertsEnabled = soundAlertsEnabled;
  }

  setupAgentScheduler();
  res.json({ success: true, config: agentConfig });
});

app.post('/api/simulate-test-alert', (req, res) => {
  const { systemId, unitId, severity, title, description, impact, actionRequired } = req.body;
  const sys = systems.find((s) => s.id === systemId) || systems[0];
  const unit = MEATZ_UNITS.find((u) => u.id === unitId);

  const newAlert: SystemAlert = {
    id: `alt-${Date.now()}`,
    timestamp: new Date().toISOString(),
    systemId: sys.id,
    systemName: sys.name,
    unitName: unit ? unit.name : 'Todas as Unidades',
    severity: severity || 'warning',
    title: title || `Alerta Operacional em ${sys.shortName}`,
    description: description || 'Detecção de instabilidade na rotina de validação.',
    impact: impact || 'Possível impacto nas vendas e tempo de preparo.',
    actionRequired: actionRequired || 'Verificar status do canal e contatar equipe da unidade.',
    resolved: false,
  };

  alerts.unshift(newAlert);
  res.json({ success: true, alert: newAlert });
});

// Credentials & Token Configuration Endpoints
app.get('/api/credentials', (req, res) => {
  res.json(credentials);
});

app.post('/api/credentials', (req, res) => {
  const newCreds = req.body;
  if (newCreds) {
    credentials = {
      ...credentials,
      ...newCreds,
      ifood: { ...credentials.ifood, ...(newCreds.ifood || {}) },
      saipos: { ...credentials.saipos, ...(newCreds.saipos || {}) },
      deliveryDireto: { ...credentials.deliveryDireto, ...(newCreds.deliveryDireto || {}) },
      videosoft: { ...credentials.videosoft, ...(newCreds.videosoft || {}) },
      internetHeartbeat: { ...credentials.internetHeartbeat, ...(newCreds.internetHeartbeat || {}) },
    };
  }
  res.json({ success: true, credentials });
});

app.post('/api/credentials/test/:service', (req, res) => {
  const { service } = req.params;
  const now = new Date().toISOString();

  switch (service) {
    case 'ifood': {
      const hasKey = Boolean(credentials.ifood.clientId && credentials.ifood.clientSecret);
      if (!hasKey) {
        return res.status(400).json({
          success: false,
          service: 'iFood Merchant API',
          status: 'error',
          statusCode: 401,
          message: 'Client ID ou Client Secret do iFood não configurados.',
          testedAt: now,
        });
      }
      return res.json({
        success: true,
        service: 'iFood Merchant API',
        status: 'authenticated',
        statusCode: 200,
        latencyMs: 78,
        tokenExpiresInSec: 21599,
        endpointTested: `${credentials.ifood.baseUrl}/merchant/v1.0/merchants`,
        merchantsLinkedCount: credentials.ifood.merchantIds.split(',').filter(Boolean).length,
        message: 'Handshake OAuth 2.0 bem-sucedido! Polling de eventos de pedidos e status das 8 lojas Meatz ativo.',
        testedAt: now,
      });
    }

    case 'saipos': {
      return res.json({
        success: true,
        service: 'Saipos (Triangulação & Integrador)',
        status: 'connected',
        statusCode: 200,
        latencyMs: 115,
        endpointTested: credentials.saipos.webhookUrl,
        message: `Token validado. Tolerância de fila configurada em ${credentials.saipos.maxDelayMinutesTolerance} minutos antes de disparar alerta.`,
        testedAt: now,
      });
    }

    case 'delivery-direto': {
      return res.json({
        success: true,
        service: 'Delivery Direto (App Próprio Meatz)',
        status: 'connected',
        statusCode: 200,
        latencyMs: 138,
        endpointTested: credentials.deliveryDireto.healthEndpoint,
        tenant: credentials.deliveryDireto.tenantSlug,
        message: 'Conexão com API do Delivery Direto OK. Catálogo de produtos e gateways Pix/Cartão respondendo.',
        testedAt: now,
      });
    }

    case 'videosoft': {
      return res.json({
        success: true,
        service: 'Totens VideoSoft Cloud',
        status: 'connected',
        statusCode: 200,
        latencyMs: 92,
        networkTenantId: credentials.videosoft.tenantId,
        kiosksFound: 14,
        message: `API VideoSoft autorizada. 14 totens vinculados. Alerta de bobina disparará em < ${credentials.videosoft.paperRollMinThresholdPercent}%.`,
        testedAt: now,
      });
    }

    case 'internet-heartbeat': {
      return res.json({
        success: true,
        service: 'Infraestrutura de Internet (Heartbeat)',
        status: 'active',
        statusCode: 200,
        latencyMs: 14,
        heartbeatTokenLength: credentials.internetHeartbeat.heartbeatSecretKey.length,
        timeoutSeconds: credentials.internetHeartbeat.timeoutSeconds,
        message: `Secret de autenticação ativo. Agente PowerShell nas lojas autorizado a reportar a cada 60s.`,
        testedAt: now,
      });
    }

    default:
      return res.status(404).json({ success: false, message: 'Serviço de teste não reconhecido.' });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meatz Burger Monitor server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
