import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const InteractiveHelp = ({ role }) => {
  return (
    <div className="bg-[#0f171e] border border-slate-800 p-3 rounded text-slate-300 my-2">
      <div className="text-ops-glow font-bold mb-2 pb-2 border-b border-slate-800/50">OPERATIONAL MANUAL</div>
      <div className="grid grid-cols-2 gap-4">
        
        <div className="group relative">
          <div className="font-mono text-cyan-400">kubectl get pods</div>
          <div className="text-[10px] text-slate-500">Diagnostic</div>
          <div className="absolute hidden group-hover:block z-10 w-64 p-3 bg-slate-900 border border-slate-700 rounded shadow-xl -mt-1 -ml-2 text-xs">
            <div className="font-bold text-white mb-1">kubectl get pods</div>
            <div className="text-slate-400 mb-2">Check active health of orchestration pods. Essential first-step for any backend outage.</div>
            <div className="text-green-400">Risk: Low</div>
          </div>
        </div>

        <div className="group relative">
          <div className="font-mono text-cyan-400">kubectl describe pod</div>
          <div className="text-[10px] text-slate-500">Diagnostic</div>
          <div className="absolute hidden group-hover:block z-10 w-64 p-3 bg-slate-900 border border-slate-700 rounded shadow-xl -mt-1 -ml-2 text-xs">
            <div className="font-bold text-white mb-1">kubectl describe pod</div>
            <div className="text-slate-400 mb-2">Deep-dive into a specific pod's event lifecycle and resource limits.</div>
            <div className="text-green-400">Risk: Low</div>
          </div>
        </div>

        <div className="group relative">
          <div className="font-mono text-red-400">rollback</div>
          <div className="text-[10px] text-slate-500">Recovery</div>
          <div className="absolute hidden group-hover:block z-10 w-64 p-3 bg-slate-900 border border-red-900/50 rounded shadow-xl -mt-1 -ml-2 text-xs">
            <div className="font-bold text-red-400 mb-1">rollback</div>
            <div className="text-slate-400 mb-2">Reverts a deployment to the previous stable revision.</div>
            <div className="text-red-400 font-bold">Risk: High (Requires Confirmation)</div>
            <div className="text-slate-500 italic mt-1">Note: Can cause stale cache mismatch if DB schemas were updated.</div>
          </div>
        </div>

        <div className="group relative">
          <div className="font-mono text-yellow-400">systemctl restart</div>
          <div className="text-[10px] text-slate-500">Mitigation</div>
          <div className="absolute hidden group-hover:block z-10 w-64 p-3 bg-slate-900 border border-yellow-900/50 rounded shadow-xl -mt-1 -ml-2 text-xs">
            <div className="font-bold text-yellow-400 mb-1">systemctl restart</div>
            <div className="text-slate-400 mb-2">Hard reboots a system daemon. Will drop all active connections.</div>
            <div className="text-yellow-400 font-bold">Risk: Medium</div>
          </div>
        </div>

        <div className="group relative">
          <div className="font-mono text-cyan-400">tail -f logs</div>
          <div className="text-[10px] text-slate-500">Diagnostic</div>
        </div>
        
        <div className="group relative">
          <div className="font-mono text-yellow-400">throttle traffic</div>
          <div className="text-[10px] text-slate-500">Mitigation</div>
          <div className="absolute hidden group-hover:block z-10 w-64 p-3 bg-slate-900 border border-yellow-900/50 rounded shadow-xl -mt-1 -ml-2 text-xs">
            <div className="font-bold text-yellow-400 mb-1">throttle traffic</div>
            <div className="text-slate-400 mb-2">Implements strict rate-limiting on the ingress gateway to shed load.</div>
            <div className="text-yellow-400 font-bold">Risk: Medium - May impact legitimate customers</div>
          </div>
        </div>

      </div>
    </div>
  );
};

const COMMANDS = {
  swe: [
    'kubectl get pods',
    'kubectl rollout restart deployment api-gateway',
    'systemctl restart nginx',
    'check load balancer health',
    'scale deployment payments-api',
    'rollback payments-api'
  ],
  cybersecurity: [
    'netstat -antp',
    'iptables -L',
    'kill suspicious process',
    'revoke api tokens',
    'check auth logs',
    'isolate compromised host'
  ],
  pr: [
    'draft holding statement',
    'review legal response',
    'respond to journalists',
    'schedule press briefing',
    'publish customer update'
  ]
};

// CHANGE 1: Updated function signature to receive live incident context streams
export function Terminal({ onCommand, scenario, incidentPhase, timeline, className = '' }) {
  const [value, setValue] = useState('');

  // CHANGE 4: Add true scrolling history arrays to provide execution persistence
  const [history, setHistory] = useState([
    { type: 'sys', text: '[bridge] Incident terminal connected.' },
    { type: 'sys', text: '[bridge] Monitoring telemetry streams.' }
  ]);

  const historyEndRef = useRef(null);

  // Safe extraction of the runtime execution profile role
  const role = scenario?.role || 'swe';
  const availableCommands = COMMANDS[role] || COMMANDS.swe;

  // CHANGE 3: Dynamic hint computation tracking role mutations and lifecycle changes
  const hint = useMemo(() => {
    return availableCommands[Math.floor(Math.random() * availableCommands.length)];
  }, [role, incidentPhase, availableCommands]);

  // CHANGE 6: Phase prompts establishing operational context and narrative pacing
  const phasePrompt = {
    detection: '[alert] abnormal telemetry signature patterns detected.',
    investigation: '[investigation] tracing root cause vectors via metrics pipelines.',
    escalation: '[sev0] executive escalation active. system damage accumulating.',
    mitigation: '[mitigation] infrastructure stabilization sequences in progress.',
    recovery: '[recovery] workload states recovering toward production baseline.'
  };

  // Automatically scroll the shell history log to the bottom on new inputs
  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cmd = value.trim();
    if (!cmd) return;

    // Echo typed strings instantly into console log streams
    setHistory(prev => [...prev, { type: 'cmd', text: `$ ${cmd}` }]);
    setValue('');

    if (cmd.toLowerCase() === 'help') {
      setHistory(prev => [...prev, { type: 'component', component: <InteractiveHelp role={role} /> }]);
      return;
    }

    if (onCommand) {
      setHistory(prev => [...prev, { type: 'sys', text: 'Executing...' }]);
      const result = await onCommand(cmd);
      if (result && result.terminal_output) {
        setHistory(prev => {
          const filtered = prev.filter(l => l.text !== 'Executing...');
          return [...filtered, { type: 'output', text: result.terminal_output }];
        });
      } else {
        setHistory(prev => {
          const filtered = prev.filter(l => l.text !== 'Executing...');
          return [...filtered, { type: 'sys', text: '[shell] request executed: output logged.' }];
        });
      }
    }
  };

  return (
    // CHANGE 8: Replaced glowing boundaries with real server-workstation styling
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`bg-[#0a0f14] border border-slate-800 overflow-hidden rounded-xl shadow-panel flex flex-col h-full ${className}`}
    >
      {/* Console Title Bar */}
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-2.5 bg-black/20 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-ops-glow/80 animate-pulse shadow-[0_0_4px_#00f0ff]" />
          {/* CHANGE 7: High-immersion panel title */}
          <div className="font-mono text-xs tracking-wider text-slate-200 font-semibold">
            INCIDENT RESPONSE CONSOLE
          </div>
        </div>
        <div className="font-mono text-[10px] text-slate-500">syn5ergy-secure-shell</div>
      </div>

      {/* Ambient operational lifecycle status string banner */}
      <div className="border-b border-white/5 px-4 py-1.5 font-mono text-[10px] text-slate-500 bg-black/10 select-none uppercase tracking-wide">
        {phasePrompt[incidentPhase] || '[active] system parsing online.'}
      </div>

      {/* CHANGE 9: Shell History Tracker scrolling pane segment */}
      <div className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[11px] text-slate-400 space-y-1.5 bg-black/5 min-h-[120px] scrollbar-ops">
        {history.map((line, idx) => {
          if (line.type === 'component') {
            return <div key={idx} className="my-2">{line.component}</div>;
          }
          let textClass = 'text-slate-400';
          if (line.type === 'cmd') textClass = 'text-ops-glow font-medium';
          else if (line.text.includes('[system]')) textClass = 'text-ops-green font-medium';
          else if (line.text.includes('[sev0]') || line.text.includes('[alert]') || line.text.includes('[WARNING]') || line.text.includes('CRITICAL')) textClass = 'text-ops-red font-medium animate-pulse';

          return (
            <div key={idx} className={`leading-relaxed break-all whitespace-pre-wrap ${textClass}`}>
              {line.text}
            </div>
          );
        })}
        <div ref={historyEndRef} />
      </div>

      {/* Command Shell Execution Form Panel */}
      <form
        className="flex items-center gap-2 px-4 py-2.5 bg-black/30 border-t border-white/5 shrink-0"
        onSubmit={handleSubmit}
      >
        <div className="select-none font-mono text-sm text-ops-glow font-bold">$</div>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`e.g., ${hint}`}
          className="flex-1 bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-600 outline-none border-none focus:ring-0 p-0"
          spellCheck={false}
          autoComplete="off"
        />
        <button
          type="submit"
          className="rounded border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] text-slate-300 transition-all hover:bg-ops-glow/10 hover:text-ops-glow hover:border-ops-glow/30"
        >
          EXECUTE
        </button>
      </form>
    </motion.div>
  );
}