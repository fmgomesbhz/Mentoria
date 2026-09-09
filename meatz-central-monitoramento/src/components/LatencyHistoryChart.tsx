import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  Activity,
  TrendingUp,
  AlertTriangle,
  Clock,
  Zap,
  Info,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { generate24hLatencyHistory, LatencyDataPoint } from '../data/latencyData';

interface LatencyHistoryChartProps {
  darkMode: boolean;
}

interface SystemLineConfig {
  key: keyof Omit<LatencyDataPoint, 'time' | 'hour' | 'isPeakHour'>;
  name: string;
  color: string;
  strokeWidth: number;
}

const SYSTEM_LINES: SystemLineConfig[] = [
  { key: 'saipos', name: 'Saipos PDV & Hub', color: '#2D82FE', strokeWidth: 2.5 },
  { key: 'cardapio', name: 'Saipos Cardápio Digital', color: '#E67E22', strokeWidth: 2 },
  { key: 'ifood', name: 'iFood Merchant API', color: '#EA1D2C', strokeWidth: 2.5 },
  { key: 'deliveryDireto', name: 'Delivery Direto', color: '#FF7A00', strokeWidth: 2 },
  { key: 'videosoft', name: 'Totens VideoSoft', color: '#10B981', strokeWidth: 2 },
];

export const LatencyHistoryChart: React.FC<LatencyHistoryChartProps> = ({ darkMode }) => {
  const [data] = useState<LatencyDataPoint[]>(() => generate24hLatencyHistory());
  const [activeSystems, setActiveSystems] = useState<Record<string, boolean>>({
    saipos: true,
    cardapio: true,
    ifood: true,
    deliveryDireto: true,
    videosoft: true,
  });
  const [showWarningThreshold, setShowWarningThreshold] = useState<boolean>(true);
  const [showCriticalThreshold, setShowCriticalThreshold] = useState<boolean>(true);

  const toggleSystem = (key: string) => {
    setActiveSystems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Calculate statistics across 24h
  const stats = useMemo(() => {
    let maxLatency = 0;
    let maxSystem = '';
    let maxTime = '';
    let totalLatency = 0;
    let pointCount = 0;

    data.forEach((pt) => {
      (['saipos', 'cardapio', 'ifood', 'deliveryDireto', 'videosoft'] as const).forEach((k) => {
        const val = pt[k];
        totalLatency += val;
        pointCount++;
        if (val > maxLatency) {
          maxLatency = val;
          maxSystem = SYSTEM_LINES.find((s) => s.key === k)?.name || k;
          maxTime = pt.time;
        }
      });
    });

    const avgLatency = Math.round(totalLatency / pointCount);
    return { maxLatency, maxSystem, maxTime, avgLatency };
  }, [data]);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const isPeak = data.find((d) => d.time === label)?.isPeakHour;
      return (
        <div
          className={`p-3.5 rounded-xl border shadow-xl text-xs font-mono backdrop-blur-md ${
            darkMode
              ? 'bg-[#260E11]/95 border-[#4F1E24] text-amber-50'
              : 'bg-[#371619]/95 border-[#542128] text-amber-50'
          }`}
        >
          <div className="flex items-center justify-between gap-4 pb-2 mb-2 border-b border-white/10 font-bold">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              <span>Horário: {label}</span>
            </span>
            {isPeak && (
              <span className="bg-red-500/30 text-red-200 text-[10px] px-2 py-0.5 rounded-full border border-red-400/30">
                Horário de Pico
              </span>
            )}
          </div>
          <div className="space-y-1.5">
            {payload.map((entry: any) => (
              <div key={entry.dataKey} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 font-sans font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span>{entry.name}:</span>
                </span>
                <span className="font-bold text-white">
                  {entry.value}ms
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      id="latency-history-section"
      className={`rounded-2xl p-4 sm:p-6 border shadow-xs transition-colors mb-6 ${
        darkMode ? 'bg-[#291215] border-[#441C21] text-amber-50' : 'bg-white border-amber-900/10 text-[#2D1316]'
      }`}
    >
      {/* Header and Quick Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#E67E22]/15 text-[#E67E22] flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif flex items-center gap-2 text-stone-950 dark:text-white">
                <span>Histórico de Latência nas Últimas 24 Horas</span>
              </h3>
              <p className="text-xs text-stone-900 dark:text-amber-200/60 mt-0.5 font-bold">
                Monitoramento contínuo de tempo de resposta em ms para identificar lentidões e instabilidades recorrentes.
              </p>
            </div>
          </div>
        </div>

        {/* 3 Quick Telemetry Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-black/5 dark:bg-black/20 border border-black/10 dark:border-white/10">
            <span className="text-[10px] uppercase text-stone-950 dark:text-amber-200/70 font-black block">Latência Média</span>
            <span className="text-sm font-black text-emerald-950 dark:text-emerald-400">{stats.avgLatency}ms</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/5 dark:bg-black/20 border border-black/10 dark:border-white/10">
            <span className="text-[10px] uppercase text-stone-950 dark:text-amber-200/70 font-black block">Pico Máximo (24h)</span>
            <span className="text-sm font-black text-amber-950 dark:text-amber-400">{stats.maxLatency}ms</span>
            <span className="text-[9px] text-stone-900 dark:text-stone-400 font-bold block truncate">às {stats.maxTime}</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/5 dark:bg-black/20 border border-black/10 dark:border-white/10 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase text-stone-950 dark:text-amber-200/70 font-black block">Período Crítico</span>
            <span className="text-xs font-black text-red-950 dark:text-red-400">19h30 - 21h15</span>
            <span className="text-[9px] text-stone-900 dark:text-stone-400 font-bold block">Rush de Jantar Meatz</span>
          </div>
        </div>
      </div>

      {/* Interactive System Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-stone-100/80 dark:bg-black/20 border border-stone-300/80 dark:border-white/5 mb-5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-black text-stone-950 dark:text-amber-200/70 uppercase tracking-wider text-[11px] mr-1">
            Sistemas:
          </span>
          {SYSTEM_LINES.map((sys) => {
            const isActive = activeSystems[sys.key];
            return (
              <button
                key={sys.key}
                onClick={() => toggleSystem(sys.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-[#3B171B] shadow-xs ring-1 ring-stone-300 dark:ring-white/10 font-bold'
                    : 'opacity-40 hover:opacity-75 bg-transparent'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: sys.color }}
                />
                <span className="text-stone-950 dark:text-amber-100 font-black">{sys.name}</span>
              </button>
            );
          })}
        </div>

        {/* Threshold toggles */}
        <div className="flex items-center gap-3 text-[11px] text-stone-950 dark:text-amber-200/70 border-t sm:border-t-0 pt-2 sm:pt-0 w-full sm:w-auto justify-end font-bold">
          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showWarningThreshold}
              onChange={(e) => setShowWarningThreshold(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span className="text-amber-950 dark:text-amber-400 font-black">Alerta (500ms)</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showCriticalThreshold}
              onChange={(e) => setShowCriticalThreshold(e.target.checked)}
              className="accent-red-500 rounded"
            />
            <span className="text-red-950 dark:text-red-400 font-black">Crítico (1000ms)</span>
          </label>
        </div>
      </div>

      {/* Main Recharts Line Chart Container */}
      <div className="w-full h-72 sm:h-80" id="recharts-line-chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 15, left: -10, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={darkMode ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.09)'}
              vertical={false}
            />
            <XAxis
              dataKey="time"
              stroke={darkMode ? '#9A7579' : '#381619'}
              fontSize={11}
              fontWeight={600}
              tickLine={false}
              axisLine={{ stroke: darkMode ? '#451D22' : '#C4B5A5' }}
            />
            <YAxis
              stroke={darkMode ? '#9A7579' : '#381619'}
              fontSize={11}
              fontWeight={600}
              tickLine={false}
              axisLine={false}
              unit="ms"
              domain={[0, (dataMax: number) => Math.max(600, Math.ceil(dataMax / 100) * 100)]}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Threshold Reference Lines */}
            {showWarningThreshold && (
              <ReferenceLine
                y={500}
                stroke="#F59E0B"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: 'Threshold Atenção (500ms)',
                  fill: '#D97706',
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />
            )}
            {showCriticalThreshold && (
              <ReferenceLine
                y={1000}
                stroke="#EF4444"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: 'Threshold Crítico (1000ms)',
                  fill: '#DC2626',
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />
            )}

            {/* Dynamic Lines */}
            {SYSTEM_LINES.map((sys) => {
              if (!activeSystems[sys.key]) return null;
              return (
                <Line
                  key={sys.key}
                  type="monotone"
                  dataKey={sys.key}
                  name={sys.name}
                  stroke={sys.color}
                  strokeWidth={sys.strokeWidth}
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2, fill: '#FFF' }}
                  isAnimationActive={true}
                  animationDuration={800}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recurring Pattern Detection Insight Banner */}
      <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <TrendingUp className="w-4 h-4 text-[#E67E22] shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-950 dark:text-amber-300 font-bold block">
              Padrão Recorrente Detectado nas 24h:
            </strong>
            <p className="text-stone-900 dark:text-amber-100/90 leading-relaxed mt-0.5 font-bold">
              Entre <strong>19:30 e 21:00</strong> há elevação de <strong>+120%</strong> na latência da Saipos e iFood simultaneamente. Isso ocorre devido ao envio concentrado de pedidos de jantar nas unidades de Belo Horizonte e Brasília.
            </p>
          </div>
        </div>

        <span className="shrink-0 font-mono text-[11px] bg-amber-500/20 text-amber-950 dark:text-amber-200 px-2.5 py-1 rounded-lg self-end sm:self-center font-black">
          Comportamento Esperado
        </span>
      </div>
    </div>
  );
};
