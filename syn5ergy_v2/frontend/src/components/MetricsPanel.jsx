import React, { useEffect, useState } from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis, XAxis } from 'recharts';
import { Activity, AlertTriangle, Clock, Server, Globe, Database, Cpu, ShieldAlert, CheckCircle2 } from 'lucide-react';

function MetricCard({ label, value, unit, confidence = 1.0, lag = 45, data, dataKey, color, max, warn, crit, tempo }) {
  const isCrit = value >= crit;
  const isWarn = value >= warn && value < crit;
  
  const barColor = isCrit ? '#ef4444' : isWarn ? '#f59e0b' : color;

  return (
    <div className={`rounded-xl border p-4 transition-all duration-300 ${
      isCrit ? 'border-red-500/40 bg-red-950/10 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
      : isWarn ? 'border-yellow-500/40 bg-yellow-500/5'
      : 'border-slate-800 bg-[#0c0f16]/60 shadow-panel'
    }`}>
      <div className="flex items-start justify-between mb-2 select-none">
        <div>
          <div className="flex items-center gap-2">
            <div className="font-mono text-[9px] text-slate-500 tracking-widest uppercase">{label}</div>
            {confidence < 0.6 && <AlertTriangle size={10} className="text-yellow-500 animate-pulse" title="Low Confidence" />}
          </div>
          <div className={`font-mono text-2xl mt-1 font-bold ${
              isCrit ? 'text-red-400 animate-pulse' : 
              isWarn ? 'text-yellow-400' : 'text-slate-100'
            }`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
            <span className="text-xs text-slate-500 ml-1">{unit}</span>
          </div>
        </div>
        <div className="text-[8px] font-mono text-slate-600 text-right">
          <div>CONF: {(confidence * 100).toFixed(0)}%</div>
          <div>LAG: {lag}ms</div>
        </div>
      </div>
      <div className="h-10 w-full -ml-2 overflow-hidden">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={barColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={barColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#334155" fontSize={8} tickLine={false} axisLine={false} tickMargin={5} minTickGap={30} />
            <YAxis domain={[0, max]} hide />
            <Area type="monotone" dataKey={dataKey} stroke={barColor} fillOpacity={1} fill={`url(#grad-${dataKey})`} strokeWidth={1} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MetricsPanel({ scenarioId, baseMetrics, incidentPhase, timeline, score, externalMetrics, isMasked, tempo }) {
  const isS3 = scenarioId === 'aws_s3_outage';
  const isPayments = scenarioId === 'payments_retry_storm';
  const isCyber = scenarioId === 'uber_mfa_attack' || scenarioId === 'colonial_pipeline_ransomware' || scenarioId.includes('breach') || scenarioId.includes('ransomware') || scenarioId.includes('attack');

  const [selectedRegion, setSelectedRegion] = useState(null);

  // Initialize metrics dynamically based on scenario type
  const [metrics, setMetrics] = useState(() => {
    if (isCyber) {
      return {
        active_threats: 3,
        compromised_accounts: 1,
        lateral_movement: 15,
        data_exposure_risk: 45,
        mfa_spam_attempts: 52,
        endpoint_integrity: 95
      };
    }
    if (isS3) {
      return {
        routing_failures: 88,
        cache_misses: 92,
        upload_failures: 75,
        active_mounts: 12
      };
    }
    if (isPayments) {
      return {
        error_rate: 80,
        latency: 4500,
        saturation: 85,
        queue_depth: 22000
      };
    }
    // Default fallback SRE
    return {
      error_rate: baseMetrics?.error_rate || 0,
      p95_latency: baseMetrics?.p95_latency || 0,
      db_connections: baseMetrics?.db_connections || 0,
      cpu: baseMetrics?.cpu || 0
    };
  });

  const [history, setHistory] = useState(() => {
    return Array(15).fill(0).map((_, i) => {
      const pastTime = new Date(Date.now() - (15 - i) * 3000).toLocaleTimeString([], {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
      if (isCyber) {
        return {
          time: pastTime,
          active_threats: 3,
          compromised_accounts: 1,
          lateral_movement: 15 + i,
          data_exposure_risk: 45 + i,
          mfa_spam_attempts: 52 + i * 2,
          endpoint_integrity: 95 - i
        };
      }
      if (isS3) {
        return {
          time: pastTime,
          routing_failures: 80 + i,
          cache_misses: 90 + i,
          upload_failures: 70 + i,
          active_mounts: 15 - i
        };
      }
      if (isPayments) {
        return {
          time: pastTime,
          error_rate: 75 + i,
          latency: 4000 + i * 50,
          saturation: 80 + i,
          queue_depth: 20000 + i * 200
        };
      }
      return {
        time: pastTime,
        error_rate: baseMetrics?.error_rate || 0,
        p95_latency: baseMetrics?.p95_latency || 0,
        db_connections: baseMetrics?.db_connections || 0,
        cpu: baseMetrics?.cpu || 0
      };
    });
  });

  useEffect(() => {
    if (externalMetrics) {
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      setMetrics(prev => {
        const nextMetrics = {};
        if (isCyber) {
          nextMetrics.active_threats = externalMetrics.active_threats?.value ?? prev.active_threats;
          nextMetrics.compromised_accounts = externalMetrics.compromised_accounts?.value ?? prev.compromised_accounts;
          nextMetrics.lateral_movement = externalMetrics.lateral_movement?.value ?? prev.lateral_movement;
          nextMetrics.data_exposure_risk = externalMetrics.data_exposure_risk?.value ?? prev.data_exposure_risk;
          nextMetrics.mfa_spam_attempts = externalMetrics.mfa_spam_attempts?.value ?? prev.mfa_spam_attempts;
          nextMetrics.endpoint_integrity = externalMetrics.endpoint_integrity?.value ?? prev.endpoint_integrity;
        } else if (isS3) {
          nextMetrics.routing_failures = externalMetrics.error_rate?.value ?? prev.routing_failures;
          nextMetrics.cache_misses = externalMetrics.cpu?.value ?? prev.cache_misses;
          nextMetrics.upload_failures = Math.min(100, (externalMetrics.error_rate?.value ?? 80) + 5);
          nextMetrics.active_mounts = Math.max(0, 100 - (externalMetrics.error_rate?.value ?? 80));
        } else if (isPayments) {
          nextMetrics.error_rate = externalMetrics.error_rate?.value ?? prev.error_rate;
          nextMetrics.latency = externalMetrics.p95_latency?.value ?? prev.latency;
          nextMetrics.saturation = externalMetrics.db_connections?.value ?? prev.saturation;
          nextMetrics.queue_depth = Math.round((externalMetrics.cpu?.value ?? 80) * 260);
        } else {
          nextMetrics.error_rate = externalMetrics.error_rate?.value ?? prev.error_rate;
          nextMetrics.p95_latency = externalMetrics.p95_latency?.value ?? prev.p95_latency;
          nextMetrics.db_connections = externalMetrics.db_connections?.value ?? prev.db_connections;
          nextMetrics.cpu = externalMetrics.cpu?.value ?? prev.cpu;
        }
        return nextMetrics;
      });

      setHistory(h => {
        const nextMetrics = {};
        if (isCyber) {
          nextMetrics.active_threats = externalMetrics.active_threats?.value ?? metrics.active_threats;
          nextMetrics.compromised_accounts = externalMetrics.compromised_accounts?.value ?? metrics.compromised_accounts;
          nextMetrics.lateral_movement = externalMetrics.lateral_movement?.value ?? metrics.lateral_movement;
          nextMetrics.data_exposure_risk = externalMetrics.data_exposure_risk?.value ?? metrics.data_exposure_risk;
          nextMetrics.mfa_spam_attempts = externalMetrics.mfa_spam_attempts?.value ?? metrics.mfa_spam_attempts;
          nextMetrics.endpoint_integrity = externalMetrics.endpoint_integrity?.value ?? metrics.endpoint_integrity;
        } else if (isS3) {
          nextMetrics.routing_failures = externalMetrics.error_rate?.value ?? metrics.routing_failures;
          nextMetrics.cache_misses = externalMetrics.cpu?.value ?? metrics.cache_misses;
          nextMetrics.upload_failures = Math.min(100, (externalMetrics.error_rate?.value ?? 80) + 5);
          nextMetrics.active_mounts = Math.max(0, 100 - (externalMetrics.error_rate?.value ?? 80));
        } else if (isPayments) {
          nextMetrics.error_rate = externalMetrics.error_rate?.value ?? metrics.error_rate;
          nextMetrics.latency = externalMetrics.p95_latency?.value ?? metrics.latency;
          nextMetrics.saturation = externalMetrics.db_connections?.value ?? metrics.saturation;
          nextMetrics.queue_depth = Math.round((externalMetrics.cpu?.value ?? 80) * 260);
        } else {
          nextMetrics.error_rate = externalMetrics.error_rate?.value ?? metrics.error_rate;
          nextMetrics.p95_latency = externalMetrics.p95_latency?.value ?? metrics.p95_latency;
          nextMetrics.db_connections = externalMetrics.db_connections?.value ?? metrics.db_connections;
          nextMetrics.cpu = externalMetrics.cpu?.value ?? metrics.cpu;
        }

        const newH = [...h, { time: timestamp, ...nextMetrics }];
        if (newH.length > 15) newH.shift();
        return newH;
      });
    }
  }, [externalMetrics]);

  // S3 Region Grid mock coordinates
  const s3Regions = [
    { id: 'us-east-1', name: 'US-EAST-1 (N. Virginia)', status: 'CRITICAL', lag: 'Infinite', connections: 0, desc: 'Primary S3 routing subsystem detached. Buckets unreachable.', color: 'text-red-500 bg-red-950/20 border-red-900/30' },
    { id: 'us-west-2', name: 'US-WEST-2 (Oregon)', status: 'DEGRADED', lag: '1,450ms', connections: 12000, desc: 'Cross-region replication queues saturated.', color: 'text-yellow-500 bg-yellow-950/20 border-yellow-900/30' },
    { id: 'eu-west-1', name: 'EU-WEST-1 (Ireland)', status: 'OPERATIONAL', lag: '42ms', connections: 45000, desc: 'Stable cache routing active.', color: 'text-green-500 bg-green-950/20 border-green-900/30' },
    { id: 'ap-southeast-1', name: 'AP-SOUTHEAST-1 (Singapore)', status: 'OPERATIONAL', lag: '55ms', connections: 32000, desc: 'Stable cache routing active.', color: 'text-green-500 bg-green-950/20 border-green-900/30' }
  ];

  return (
    <div className={`h-full flex flex-col bg-transparent overflow-hidden text-slate-400 ${isMasked ? 'blur-sm opacity-50 transition-all duration-1000' : ''}`}>
      
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 bg-[#0a0d14]">
        <div className="flex items-center gap-2">
          {isCyber ? <ShieldAlert size={14} className="text-red-500" /> : <Activity size={14} className="text-blue-400" />}
          <div>
            <span className="font-mono text-xs tracking-wider text-slate-300 uppercase">
              {isCyber ? 'SECURITY DIAGNOSTICS CONTROL' : isS3 ? 'S3 STORAGE SUB-SYSTEM TELEMETRY' : isPayments ? 'PAYMENT GATEWAY TELEMETRY' : 'INFRASTRUCTURE TELEMETRY'}
            </span>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5 select-none">
              {incidentPhase === 'escalation' ? 'CASCADING SYSTEM SATURATION DETECTED' : 'MONITORING PRODUCTION METRIC STREAM'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 select-none">
          <div className="flex items-center gap-2 border-slate-800 pl-3">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
            <span className="font-mono text-[9px] text-slate-500 font-bold">LIVE TELEMETRY</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-ops">
        
        {/* Render interactive Storage Region Grid for S3 Scenario */}
        {isS3 && (
          <div className="border border-slate-800 rounded-2xl p-4 bg-[#0a0f16]/40 select-none">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-3">
              <Globe size={12} className="text-blue-400 animate-spin" /> Interactive S3 Storage Region Grid Map
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {s3Regions.map(region => (
                <button
                  key={region.id}
                  onClick={() => setSelectedRegion(region)}
                  className={`p-3 rounded-xl border text-left transition-all ${region.color} hover:scale-102 active:scale-98`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono font-bold text-[10px] truncate">{region.name}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                  </div>
                  <div className="text-[11px] font-bold mt-1 uppercase flex justify-between">
                    <span>{region.status}</span>
                    <span className="text-[9px] text-slate-500 font-normal">LAG: {region.lag}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Floating region details */}
            <AnimatePresence>
              {selectedRegion && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex justify-between items-center text-xs"
                >
                  <div className="space-y-1">
                    <span className="font-mono font-bold text-slate-200 uppercase block">{selectedRegion.name} Node Details</span>
                    <p className="text-slate-400 text-[11px] leading-relaxed max-w-xl">{selectedRegion.desc}</p>
                  </div>
                  <div className="text-right font-mono text-[10px] text-slate-500 shrink-0">
                    <div>Status: <span className="font-bold text-slate-200">{selectedRegion.status}</span></div>
                    <div>Active Connections: {selectedRegion.connections.toLocaleString()}</div>
                    <button 
                      onClick={() => setSelectedRegion(null)}
                      className="mt-1 text-slate-400 hover:text-slate-200 underline block ml-auto"
                    >
                      Close Map Overlay
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Dynamic Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
          {isCyber && (
            <>
              <MetricCard label="Active Threats Injected" value={metrics.active_threats} unit="Incidents" data={history} dataKey="active_threats" color="#ef4444" max={10} warn={2} crit={4} tempo={tempo} />
              <MetricCard label="Compromised Accounts" value={metrics.compromised_accounts} unit="Profiles" data={history} dataKey="compromised_accounts" color="#ef4444" max={5} warn={1} crit={2} tempo={tempo} />
              <MetricCard label="Lateral SCADA IP Scans" value={metrics.lateral_movement} unit="%" data={history} dataKey="lateral_movement" color="#f59e0b" max={100} warn={30} crit={60} tempo={tempo} />
              <MetricCard label="Data Exposure Risk" value={metrics.data_exposure_risk} unit="%" data={history} dataKey="data_exposure_risk" color="#ef4444" max={100} warn={50} crit={80} tempo={tempo} />
              <MetricCard label="MFA Spam Attempts" value={metrics.mfa_spam_attempts} unit="Requests" data={history} dataKey="mfa_spam_attempts" color="#cbd5e1" max={100} warn={20} crit={50} tempo={tempo} />
              <MetricCard label="Endpoint Integrity" value={metrics.endpoint_integrity} unit="%" data={history} dataKey="endpoint_integrity" color="#10b981" max={100} warn={50} crit={30} tempo={tempo} />
            </>
          )}

          {isS3 && (
            <>
              <MetricCard label="S3 Volume Routing Failures" value={metrics.routing_failures} unit="%" data={history} dataKey="routing_failures" color="#38bdf8" max={100} warn={25} crit={60} tempo={tempo} />
              <MetricCard label="CDN Cache Misses" value={metrics.cache_misses} unit="%" data={history} dataKey="cache_misses" color="#38bdf8" max={100} warn={50} crit={85} tempo={tempo} />
              <MetricCard label="Upload Failure Rate" value={metrics.upload_failures} unit="%" data={history} dataKey="upload_failures" color="#cbd5e1" max={100} warn={30} crit={60} tempo={tempo} />
              <MetricCard label="Active Storage Volume Mounts" value={metrics.active_mounts} unit="Nodes" data={history} dataKey="active_mounts" color="#cbd5e1" max={100} warn={40} crit={20} tempo={tempo} />
            </>
          )}

          {isPayments && (
            <>
              <MetricCard label="Payment Error Rate" value={metrics.error_rate} unit="%" data={history} dataKey="error_rate" color="#7dd3fc" max={100} warn={25} crit={50} tempo={tempo} />
              <MetricCard label="Payment API Latency" value={metrics.latency} unit="ms" data={history} dataKey="latency" color="#7dd3fc" max={10000} warn={2000} crit={5000} tempo={tempo} />
              <MetricCard label="Connection Pool Saturation" value={metrics.saturation} unit="%" data={history} dataKey="saturation" color="#cbd5e1" max={100} warn={70} crit={90} tempo={tempo} />
              <MetricCard label="Kafka Queue Depth" value={metrics.queue_depth} unit="msgs/s" data={history} dataKey="queue_depth" color="#cbd5e1" max={50000} warn={10000} crit={30000} tempo={tempo} />
            </>
          )}

          {!isCyber && !isS3 && !isPayments && (
            <>
              <MetricCard label="Error Rate" value={metrics.error_rate} unit="%" data={history} dataKey="error_rate" color="#7dd3fc" max={100} warn={25} crit={50} tempo={tempo} />
              <MetricCard label="P95 Latency" value={metrics.p95_latency} unit="ms" data={history} dataKey="p95_latency" color="#7dd3fc" max={10000} warn={2000} crit={5000} tempo={tempo} />
              <MetricCard label="DB Connections" value={metrics.db_connections} unit="%" data={history} dataKey="db_connections" color="#cbd5e1" max={100} warn={70} crit={90} tempo={tempo} />
              <MetricCard label="CPU Usage" value={metrics.cpu} unit="%" data={history} dataKey="cpu" color="#cbd5e1" max={100} warn={70} crit={90} tempo={tempo} />
            </>
          )}
        </div>

      </div>
    </div>
  );
}