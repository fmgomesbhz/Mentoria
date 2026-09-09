export type SystemId = 
  | 'saipos-main' 
  | 'saipos-cardapio' 
  | 'ifood-lojas' 
  | 'delivery-direto' 
  | 'totens-videosoft';

export type SystemStatus = 'operational' | 'warning' | 'critical' | 'checking';

export interface StoreUnit {
  id: string;
  storeId?: string; // ID numérico da planilha (ex: 88624, 418, 1276)
  name: string;
  city: string;
  state: string; // MG, DF, RJ, SP, GO, CE, etc.
  address?: string;
  schedule?: string;
  isOpenNow?: boolean;
  isActive?: boolean; // ativa ou inativa
  active?: boolean;
  phoneWhatsApp?: string;
  managerPhone?: string;
}

export interface VerificationCheckDetail {
  id: string;
  name: string;
  description: string;
  methodType: 'api_health' | 'webhook_queue' | 'synthetic_order' | 'http_probe' | 'kiosk_telemetry' | 'geofence_check';
  status: 'operational' | 'warning' | 'critical';
  latencyMs: number;
  lastChecked: string;
  message: string;
  technicalDetails?: string;
  recommendedAction?: string;
}

export interface MonitoredSystem {
  id: SystemId;
  name: string;
  shortName: string;
  category: string;
  provider: string;
  description: string;
  iconName: string;
  brandColor: string;
  badgeCount: number;
  overallStatus: SystemStatus;
  uptime24h: number;
  lastVerifiedAt: string;
  checks: VerificationCheckDetail[];
  unitStatuses: {
    unitId: string;
    unitName: string;
    status: 'operational' | 'warning' | 'critical';
    details: string;
    extraMetrics?: Record<string, string | number>;
  }[];
  verificationMethodology: {
    overview: string;
    endpointsOrTools: string[];
    triggerFrequency: string;
    failureThresholds: string[];
    howToFix: string[];
  };
}

export interface VerificationLog {
  id: string;
  timestamp: string;
  systemId: SystemId;
  systemName: string;
  unitName?: string;
  checkName: string;
  status: 'operational' | 'warning' | 'critical';
  latencyMs: number;
  message: string;
  triggeredBy: 'automatic_routine' | 'manual_scan' | 'agent_probe';
}

export interface SystemAlert {
  id: string;
  timestamp: string;
  systemId: SystemId;
  systemName: string;
  unitName?: string;
  unitId?: string;
  severity: 'warning' | 'critical';
  title: string;
  description: string;
  impact: string;
  actionRequired: string;
  resolved: boolean;
  isRead?: boolean;
  readAt?: string | null;
}

export interface MonitoringAgentConfig {
  intervalMinutes: number; // 30 or 60 min
  isRunning: boolean;
  lastExecutionTime: string | null;
  nextExecutionTime: string | null;
  notifyWhatsApp: boolean;
  managerPhone: string;
  alertOnWarning: boolean;
  alertOnCritical: boolean;
  soundAlertsEnabled: boolean;
}

export interface StoreInternetStatus {
  unitId: string;
  unitName: string;
  city: string;
  state: string;
  status: 'online' | 'warning' | 'offline';
  lastHeartbeat: string;
  latencyMs: number;
  packetLossPercent: number;
  ispName: string;
  localIp: string;
  gatewayIp: string;
  hasBackup4G: boolean;
  uninterruptedUptime: string;
  notes?: string;
  history: {
    time: string;
    latencyMs: number;
    status: 'online' | 'warning' | 'offline';
  }[];
}

export interface ApiCredentialsConfig {
  ifood: {
    clientId: string;
    clientSecret: string;
    merchantIds: string;
    authorizationCode: string;
    baseUrl: string;
    pollingIntervalSec: number;
    enabled: boolean;
  };
  saipos: {
    apiToken: string;
    webhookUrl: string;
    maxDelayMinutesTolerance: number;
    enabled: boolean;
  };
  deliveryDireto: {
    apiKey: string;
    tenantSlug: string;
    healthEndpoint: string;
    enabled: boolean;
  };
  videosoft: {
    apiToken: string;
    tenantId: string;
    paperRollMinThresholdPercent: number;
    enabled: boolean;
  };
  internetHeartbeat: {
    heartbeatSecretKey: string;
    timeoutSeconds: number;
    latencyWarningMs: number;
    enabled: boolean;
  };
}

