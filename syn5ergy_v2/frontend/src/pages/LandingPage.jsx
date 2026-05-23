import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedButton } from '../components/AnimatedButton.jsx';
import { GlassCard } from '../components/GlassCard.jsx';

// CHANGE 3 & 4: Scaled incident registry metadata profiles using professional ops nomenclature
const features = [
    { title: 'Dynamic Adaptation Matrix', desc: '15 real-world inspired incidents spanning On-Call Engineering, Cyber Security, and Crisis Comms profiles. The simulation engine dynamically mutates outcomes based on active system changes.', n: '01' },
    { title: 'Multi-Agent Consensus Bridges', desc: 'Manager, Teammate, Client, Tech Lead, and SME response personas simulate enterprise pressure using context-aware communication flows.', n: '02' },
    { title: 'Global Telemetry Memory', desc: 'Core platform variables—error rate, P95 response latency, thread pools, and CPU exhaustion levels—propagate consequences directly from user operational inputs.', n: '03' },
    { title: 'Deterministic Command Validation', desc: 'Remediation scripts are parsed dynamically through a multi-tier verification loop to ensure safe state transitions before committing fixes.', n: '04' },
    { title: 'Cascading Degradation Vectors', desc: 'Priority incident environments spanning critical threat levels feature cumulative infrastructure damage and performance scaling coefficients.', n: '05' },
    { title: 'Structured Postmortem Debriefs', desc: 'Generates immutable timeline logs, root cause analysis files, and performance metrics reports mapping out clear areas for team improvement.', n: '06' },
];

export default function LandingPage() {
    return (
        // CHANGE 7: Applied dark cinematic operational workspace base container overrides
        <div className="relative min-h-screen overflow-x-hidden overflow-y-auto bg-[#0b1016] pb-20 pt-10 sm:pt-14 px-4 font-mono select-none">

            {/* CHANGE 8: Low-intensity ambient background glare to give monitor depth mapping */}
            <div className="absolute inset-0 opacity-[0.06] pointer-events-none z-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(0,0,0,0.55))]" />
            </div>

            <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center">

                {/* Core Subsystem Version Tag Banner */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center flex flex-col items-center"
                >
                    {/* CHANGE 6: Shifted cyberpunk neon glows to muted, professional tracking states */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/60 px-4 py-1.5 text-xs text-slate-300 shadow-panel mb-6 border-slate-700/50">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500/80 animate-pulse" />
                        Operational Incident Simulation Console
                        <span className="text-slate-500 text-[10px] border-l border-slate-800 pl-2 ml-1">v2.2.0</span>
                    </div>

                    {/* CHANGE 5: Clean, slate typography styling replacing flashing text variants */}
                    <h1 className="font-sans font-black text-5xl sm:text-7xl text-slate-100 tracking-tight mb-2">
                        CRISULATOR
                    </h1>

                    {/* CHANGE 11: Enterprise domain structural tracking subtitle indexes */}
                    <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] mb-4 border-y border-slate-900/60 py-1.5 w-full justify-center max-w-md">
                        <span>Infrastructure</span>
                        <span className="text-slate-800">•</span>
                        <span>Security</span>
                        <span className="text-slate-800">•</span>
                        <span>Communications</span>
                    </div>

                    {/* CHANGE 9: High-fidelity industry alignment messaging parameters */}
                    <p className="font-sans text-base text-slate-300 sm:text-lg mb-2 max-w-xl leading-relaxed">
                        Train inside realistic operational crises inspired by documented real-world infrastructure failures.
                    </p>

                    <p className="font-sans text-slate-500 text-xs sm:text-sm max-w-lg mb-8 leading-relaxed">
                        Diagnose live anomaly logs, remediate production systems under pressure, and manage cross-functional multi-agent stakeholder war bridges natively.
                    </p>

                    {/* CHANGE 1 & 10: Swapped out game context labels for professional center triggers */}
                    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row w-full max-w-sm">
                        <AnimatedButton to="/login" variant="cyan" className="w-full uppercase tracking-wider text-xs py-2.5 font-bold">
                            Enter Operations Center
                        </AnimatedButton>
                        <AnimatedButton to="/roles" variant="purple" className="w-full uppercase tracking-wider text-xs py-2.5 font-bold">
                            View Incident Archive
                        </AnimatedButton>
                    </div>
                </motion.div>

                {/* Core Subsystem Functional Features Grid Layout */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.6 }}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-16 w-full"
                >
                    {features.map((f, idx) => (
                        <motion.div
                            key={f.title}
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.04 * idx, duration: 0.4 }}
                        >
                            {/* CHANGE 12: Added explicit blur-layer configurations to card panels */}
                            <GlassCard glow={idx % 2 === 0 ? 'cyan' : 'purple'} className="p-6 h-full backdrop-blur-sm border-slate-800/80 bg-slate-950/20 shadow-panel flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between mb-4 border-b border-slate-900/40 pb-2">
                                        <div className="h-1 w-8 rounded-full bg-slate-800" />
                                        <div className="font-mono text-[9px] text-slate-600 tracking-wider">SYS_REF.{f.n}</div>
                                    </div>
                                    <div className="font-sans font-bold text-sm text-slate-200 mb-2">{f.title}</div>
                                    <div className="font-sans text-xs leading-relaxed text-slate-400">{f.desc}</div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </motion.div>

                {/* CHANGE 13: Refactored priority breakdown index sheets replacing legacy meters */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="mt-12 w-full max-w-3xl"
                >
                    <div className="bg-slate-900/30 rounded-xl p-5 border border-slate-800/60 backdrop-blur-sm shadow-panel">
                        <div className="font-mono text-[9px] tracking-[0.25em] text-slate-500 mb-4 text-center uppercase">
                            Incident Priority Classifications
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
                            {[
                                { sev: 'SEV0', color: 'text-red-400 font-bold', time: '< 1 Hour', label: 'Platform Outage' },
                                { sev: 'SEV1', color: 'text-orange-400 font-bold', time: '< 4 Hours', label: 'Critical Service' },
                                { sev: 'SEV2', color: 'text-yellow-400 font-bold', time: '< 24 Hours', label: 'Degraded Performance' },
                                { sev: 'SEV3', color: 'text-blue-400', time: '< 48 Hours', label: 'Minor Anomaly' },
                                { sev: 'SEV4', color: 'text-slate-500', time: 'Scheduled', label: 'General Diagnostics' },
                            ].map(s => (
                                <div key={s.sev} className="space-y-1 p-2 bg-black/10 rounded border border-slate-900/50">
                                    <div className={`font-mono text-xs ${s.color}`}>{s.sev}</div>
                                    <div className="font-mono text-[9px] text-slate-500">{s.time}</div>
                                    <div className="font-sans text-[10px] text-slate-400 tracking-tight truncate">{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

            </div>
        </div>
    );
}