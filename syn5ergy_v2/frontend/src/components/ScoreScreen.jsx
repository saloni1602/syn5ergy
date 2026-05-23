import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Award, FileText, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { incidentState } from '../data/api';

// CHANGE 1: Replacing 'roomData' with explicit 'incidentData' across signature boundaries
const ScoreScreen = ({ scenario, timeline, actions, incidentData, finalScore, onRestart }) => {
    const [postmortem, setPostmortem] = useState(null);
    const [loading, setLoading] = useState(true);

    // Safe extraction parameters fallback if structural parameters aren't populated cleanly
    const currentRole = incidentData?.role || 'oncall';
    const currentUsername = incidentData?.userId || 'anonymous';

    useEffect(() => {
        const fetchPostmortem = async () => {
            try {
                const baseApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

                // Post analytical incident history variables over to our telemetry engine with 12s timeout limit
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 12000);

                let data;
                try {
                    const res = await fetch(`${baseApiUrl}/agents/postmortem`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            scenario_id: scenario.id,
                            actions: actions,
                            timeline: timeline.map(t => `[${t.time}] ${t.text}`),
                            score: finalScore,
                            role: currentRole,
                            scenario_title: scenario.title || '',
                            scenario_service: scenario.service || '',
                            scenario_severity: scenario.severity || '',
                            scenario_description: scenario.description || '',
                            successful_actions: incidentState.successfulActions || [],
                            failed_actions: incidentState.failedActions || [],
                            discoveries: incidentState.discoveries || []
                        }),
                        signal: controller.signal
                    });
                    clearTimeout(timeoutId);

                    if (res.status === 404) {
                        throw new Error("Operational retrospective API endpoint not found (404). Backend routing is desynchronized.");
                    }
                    if (res.status === 500) {
                        throw new Error("Internal site reliability server error (500) encountered while synthesizing postmortem.");
                    }
                    if (!res.ok) {
                        throw new Error(`Triage registry returned unexpected HTTP status: ${res.status}`);
                    }

                    const text = await res.text();
                    try {
                        data = JSON.parse(text);
                    } catch (jsonErr) {
                        throw new Error("Telemetry response stream contains invalid JSON syntax. Compilation aborted.");
                    }
                } catch (fetchErr) {
                    clearTimeout(timeoutId);
                    if (fetchErr.name === 'AbortError') {
                        throw new Error("Simulation analytics extraction pipeline request timed out (12-second limit exceeded).");
                    }
                    throw fetchErr;
                }

                setPostmortem(data.postmortem);

                // Push final metrics payload directly onto the central score log tracking indices with timeout protection
                const lbController = new AbortController();
                const lbTimeoutId = setTimeout(() => lbController.abort(), 12000);
                try {
                    const res = await fetch(`${baseApiUrl}/leaderboard/submit`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            scenario_id: scenario.id,
                            role: currentRole,
                            score: finalScore,
                            time_taken: timeline.length * 60, // Extrapolate clock calculations from timeline ticks
                            username: currentUsername
                        }),
                        signal: lbController.signal
                    });
                    clearTimeout(lbTimeoutId);
                    if (!res.ok) {
                        console.warn(`Leaderboard metrics submission returned warning status: ${res.status}`);
                    }
                } catch (lbErr) {
                    clearTimeout(lbTimeoutId);
                    console.error("Leaderboard submit error:", lbErr);
                }

            } catch (err) {
                console.error("Failed to compile internal postmortem analysis reports:", err);
                
                // Scenario metadata map
                const scenarioDetails = {
                    aws_s3_outage: {
                        title: "US-EAST-1 S3 Outage Cascades",
                        service: "s3-connector / postgres-db",
                        desc: "A high-frequency administrative command error removed core storage subsystem routing entries, breaking downstream applications.",
                        rootCause: "Recursive retry storms on the s3-connector service saturated postgres connection pools, causing connection starvation and backend service CrashLoopBackOffs.",
                        optimalPath: "Verify connector connection status with 'kubectl logs s3-connector', scale connector replicas or implement circuit-breaker middleware to isolate upstream latency, flush pg pool, and verify metrics."
                    },
                    cloudflare_global_outage: {
                        title: "Cloudflare Edge DNS Disruption",
                        service: "edge-gateway / origin-ingress",
                        desc: "Global DNS queries timed out at edge nodes, causing load balancers to route 100% of client traffic to backup origins.",
                        rootCause: "Edge CDN routing failure diverted raw unthrottled search traffic straight to single-node backup ingress servers, inducing CPU saturation and thread-pool lockup.",
                        optimalPath: "Assess edge propagation status, apply rate-limiting rules at load balancer levels to throttle incoming surges, and scale edge ingress pool replicas."
                    },
                    retry_storm: {
                        title: "Gateway Retry Storm Amplification",
                        service: "gateway-api / user-database",
                        desc: "A minor network latency flap induced aggressive client retry loops without exponential backoff policies, saturating backend pools.",
                        rootCause: "High-frequency un-throttled query amplification saturated postgres DB connections pool, starving the user authorization service.",
                        optimalPath: "Assess DB pool saturation thresholds, deploy aggressive ingress API throttling, activate circuit-breaker policies, and verify downstream pool recovery."
                    }
                };

                const scenarioMeta = scenarioDetails[scenario.id] || {
                    title: scenario.title || "Incident Simulation",
                    service: scenario.service || "production-microservice",
                    desc: scenario.description || "A critical resource or configuration constraint triggered downstream operational failures.",
                    rootCause: "Systemic latency amplification and thread-pool exhaustion under peak connection stress.",
                    optimalPath: "Investigate target service logs, check connection thresholds, scale system pod capacity, and apply rate-limiting rules."
                };

                // 1. Failure Profile Classification
                let archetype = "Standard SRE Operational Recovery";
                let archetypeDetails = "Stabilized the cluster within reasonable SLA windows, preserving core database boundaries and client traffic.";
                let toneEmoji = "🟢 [STANDARD MITIGATION]";

                if (actions.length === 0) {
                    archetype = "Inactivity / Silent Watcher";
                    archetypeDetails = "The operator failed to begin active investigation procedures before the incident escalated. The operational team failed to establish a diagnostic foothold.";
                    toneEmoji = "🔴 [INACTIVITY FAILURE]";
                } else if (finalScore < 50 && actions.length > 5) {
                    archetype = "Reckless Operator";
                    archetypeDetails = "Executed a high frequency of state-mutating commands and system modifications without verifying diagnostic prerequisites, resulting in cascading error propagation.";
                    toneEmoji = "🔴 [RECKLESS OPERATION]";
                } else if (actions.some((val, i) => actions.indexOf(val) !== i)) {
                    archetype = "Tunnel Vision / Investigative Loop";
                    archetypeDetails = "Repeated duplicate diagnostic scripts or log extractions, failing to expand investigative scope or execute mitigating commands.";
                    toneEmoji = "🟡 [TUNNEL VISION]";
                } else if (finalScore < 50 && actions.some(a => a.includes("restart") || a.includes("reboot") || a.includes("rollback") || a.includes("scale"))) {
                    archetype = "Panic Rollback / Premature Restart";
                    archetypeDetails = "Triggered speculative reboots or configuration rollbacks on critical components while upstream db pools were saturated, magnifying retry loops and connection starvation.";
                    toneEmoji = "🔴 [PANIC REACTION]";
                } else if (finalScore < 50 && (currentRole === 'pr' || currentRole === 'comms')) {
                    archetype = "Public Relations & Communication Collapse";
                    archetypeDetails = "Exposed severe company liability, provided contradictory ETAs to executive leaders, or failed to establish stakeholder transparency under pressure.";
                    toneEmoji = "🔴 [COMMUNICATIONS FAILURE]";
                } else if (finalScore >= 80) {
                    archetype = "Elite SRE / Proactive Triage";
                    archetypeDetails = "Demonstrated stellar cognitive control, minimal command footprint, rapid diagnostic isolation, and optimal deployment of mitigation playbooks.";
                    toneEmoji = "🟢 [ELITE SRE SUCCESS]";
                }

                // 2. Real incident status matching
                let operationalStatus = "STABILIZED & RECOVERED";
                let narrativeSummary = "The target cluster has been successfully restored to a healthy state. Metrics show system latency and connection queues have fully returned to baseline thresholds.";
                let strategicRemediation = "Maintain routine telemetry audits and implement proactive staging tests to verify SRE playbooks.";

                if (finalScore < 50) {
                    operationalStatus = "SEVERE SYSTEM DEGRADATION / CRITICAL DOWN";
                    narrativeSummary = actions.length === 0
                        ? "No meaningful mitigation effort was attempted before systemic degradation completed. The platform remained fully vulnerable throughout the entire outage window."
                        : "Mitigation efforts failed to recover the target system within acceptable downtime windows. Saturated downstream resources continued to drop client requests, exceeding service-level agreement thresholds.";
                    strategicRemediation = "IMMEDIATE REMEDIAL INSTRUCTION: The operator must study system dependency mappings, strictly refrain from speculative mutations under load, and verify command prerequisites.";
                }

                // 3. Causality & Actions Map
                let causalitySection = "";
                if (actions.length === 0) {
                    causalitySection = `* **Causal Link**: Zero terminal commands dispatched. By executing no investigative or restorative scripts, the root cause was left fully unchecked, allowing a minor microservice latency spike to escalate into a total gateway block.`;
                } else {
                    causalitySection = actions.map((act, index) => {
                        let link = "Provided general telemetry diagnostics.";
                        if (act.includes("logs") || act.includes("describe")) {
                            link = "Inspected container internals, helping isolate root cause configurations.";
                        } else if (act.includes("restart") || act.includes("reboot")) {
                            link = finalScore < 50 
                                ? "Triggered container reboot under peak load, wiping transaction state and amplifying query connection storms."
                                : "Refreshed service resources, clearing hung memory buffers and helping stabilize request queues.";
                        } else if (act.includes("scale")) {
                            link = "Adjusted active replica thresholds, helping absorb traffic volume anomalies.";
                        }
                        return `* **Command [${index + 1}]**: \`${act}\` -> *Causality Analysis*: ${link}`;
                    }).join('\n');
                }

                // 4. Investigation Analysis (Clues & Discoveries)
                const discoveryLogs = incidentState.discoveries && incidentState.discoveries.length
                    ? incidentState.discoveries.map(d => `* **Isolated Clue**: Successfully isolated anomaly trace - \`${d}\`.`).join('\n')
                    : actions.length === 0
                        ? "* **Diagnostic Failure**: Operator did not engage in investigation. Zero diagnostic traces were mapped."
                        : "* **Missed Clues**: Active console traces showed CrashLoopBackOff and socket errors, but the operator did not isolate these indicators to a specific database pool boundary.";

                // 5. Timeline Generation (Chronological actual timeline table)
                const timelineRows = timeline.length
                    ? timeline.map(t => `| ${t.time || '--:--:--'} | ${(t.text || t.feedback || 'Operational event trace logged.').replace(/\|/g, '\\|')} |`).join('\n')
                    : "| --:--:-- | Operator failed to capture baseline event sequences. |";

                // 6. Stakeholder & Business Consequences
                let stakeholderConsequences = `* **Manager Trust**: Maintained at high levels due to professional resolution pace.
* **Executive Confidence**: Stable; ETAs matched actual remediation progress.
* **Customer Impact**: Minimal; request error rates stabilized before exceeding SLA breach thresholds.
* **Public Trust & Legal Liability**: Zero exposure; incident was resolved internally without data loss or breach disclosure requirements.`;

                if (finalScore < 50) {
                    stakeholderConsequences = `* **Manager Trust**: Collapse. No clear status timeline updates were dispatched, causing escalation up the management tier.
* **Executive Confidence**: Destroyed. Premature promises or total inaction left leadership without viable path projections.
* **Customer Impact**: High. Thousands of premium clients experienced checkout or asset fetching timeouts, generating significant chargebacks.
* **Public Trust & Legal Liability**: High exposure. Unmitigated system downtime resulted in SLA breach penalties, with legal counsel flagging liability risks.`;
                }

                const fallbackReport = `# OPERATIONAL AUTOPSY: ${scenarioMeta.title} (${scenario.severity || 'SEV1'})
**Assessment Score:** ${finalScore}/100  
**Operational Status:** ${operationalStatus}  
**Operator Performance Profile:** ${toneEmoji} ${archetype}

---

## 1. Issue Explanation & Simplified Overview
A high-severity **${scenario.severity || 'SEV1'}** event degraded services in the **${scenarioMeta.service}** namespace.
* **Simplified Explanation**: ${scenarioMeta.desc} This outage resulted in request drop cascades, starving downstream microservices and ultimately locking client-facing ingress nodes.

---

## 2. Root Cause & Technical Mechanics
Based on the timeline telemetry records:
* **Root Cause**: ${scenarioMeta.rootCause}
* **Optimal Recovery Path**: ${scenarioMeta.optimalPath}

---

## 3. Real Incident Timeline
The following table details the actual chronological progression of the incident and operational responses:

| Timestamp | Event Log / Operation Dispatched |
| :--- | :--- |
${timelineRows}

---

## 4. Operator Actions & Causality Mapping
Every technical decision directly affected cluster survival:
* **Archetype Summary**: ${archetypeDetails}
* **Action Causality Logs**:
${causalitySection}

---

## 5. Investigation Analysis
Evaluation of clues discovered versus telemetry indicators ignored:
${discoveryLogs}

---

## 6. Stakeholder & Business Impact
Operational outcomes directly impacted organizational metrics:
${stakeholderConsequences}

---

## 7. Strategic Remediation & Opportunities
* **Narrative Summary**: ${narrativeSummary}
* **Action Directive**: ${strategicRemediation}`;

                setPostmortem(fallbackReport);
            }
            setLoading(false);
        };
        fetchPostmortem();
    }, [scenario.id, actions, timeline, finalScore, currentRole, currentUsername]);

    return (
        <div className="flex-1 overflow-y-auto p-8 flex flex-col h-full bg-ops-bg text-slate-300 font-mono select-text">
            <motion.div
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="max-w-6xl w-full m-auto grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
                {/* Left Column Layout Block: Metrics Summary & Interactive Replay Thread */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-ops-desk border border-ops-border rounded-xl p-6 shadow-panel">
                        <div className="flex items-center gap-3 mb-6 border-b border-ops-border pb-4">
                            <Award className="text-slate-400" size={22} />
                            {/* CHANGE 2: Professional vocabulary upgrade */}
                            <h2 className="text-lg font-bold text-slate-100 tracking-tight">Incident Review Dashboard</h2>
                        </div>

                        <div className="space-y-5 mb-6">
                            <div>
                                {/* CHANGE 3: Softened font sizing and emphasis parameters away from arcade behaviors */}
                                <div className="text-slate-500 text-[10px] tracking-wider uppercase">Operational Performance Profile</div>
                                <div className="text-3xl font-black mt-1 text-slate-100 tracking-tight">{finalScore} <span className="text-xs font-normal text-slate-500">/ 100</span></div>

                                {/* CHANGE 8: Adding contextual real-time feedback logic statements based on scores */}
                                <div className="mt-2 text-xs text-slate-400 leading-relaxed font-sans">
                                    {finalScore >= 80 && 'Strong operational execution with optimized mitigation latency and minimal system degeneration.'}
                                    {finalScore >= 50 && finalScore < 80 && 'Incident stabilized successfully. Impact footprint moderated by mid-tier troubleshooting timelines.'}
                                    {finalScore < 50 && 'Degraded triage progression increased platform downstream resource blast radius. Review recovery playbooks.'}
                                </div>
                            </div>

                            {/* CHANGE 4: Explicit grid insertion for core operational tracking parameters */}
                            <div className="border-t border-ops-border pt-4">
                                <div className="text-slate-500 text-[10px] tracking-wider uppercase mb-3">Incident Metadata Mapping</div>
                                <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                                    <div className="border border-ops-border bg-black/10 rounded p-2">
                                        <div className="text-slate-500 mb-0.5">Classification</div>
                                        <div className="text-ops-red font-bold uppercase">{scenario.severity}</div>
                                    </div>
                                    <div className="border border-ops-border bg-black/10 rounded p-2">
                                        <div className="text-slate-500 mb-0.5">Affected Target</div>
                                        <div className="text-slate-200 truncate">{scenario.service}</div>
                                    </div>
                                    <div className="border border-ops-border bg-black/10 rounded p-2">
                                        <div className="text-slate-500 mb-0.5">Telemetry Marks</div>
                                        <div className="text-slate-200 font-bold">{timeline.length} lines</div>
                                    </div>
                                    <div className="border border-ops-border bg-black/10 rounded p-2">
                                        <div className="text-slate-500 mb-0.5">Commands Dispatched</div>
                                        <div className="text-slate-200 font-bold">{actions.length} hooks</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CHANGE 5: Replaced gamified button handles with native internal tooling indicators */}
                        <button
                            onClick={onRestart}
                            className="w-full bg-ops-terminal hover:bg-white/[0.04] border border-ops-border hover:border-slate-600 text-slate-200 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all text-xs tracking-wide border-slate-700"
                        >
                            <RefreshCw size={12} /> RETURN TO INCIDENT ARCHIVE
                        </button>
                    </div>

                    {/* Timeline Replay Track Panel Module */}
                    <div className="bg-ops-desk border border-ops-border rounded-xl p-6 shadow-panel flex flex-col max-h-[420px]">
                        {/* CHANGE 7: Real-world operational recovery banner indicator block */}
                        <div className="border border-ops-border rounded-lg p-3 bg-black/30 mb-4 select-none">
                            <div className="text-[9px] uppercase tracking-widest text-slate-500 mb-1">System State Profile</div>
                            <div className="flex items-center gap-2 text-ops-green text-xs font-medium font-sans">
                                <CheckCircle size={14} className="shrink-0" />
                                Incident stabilized and all systems completely recovered.
                            </div>
                        </div>

                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2 shrink-0">
                            <Clock size={12} /> Timeline Replication Track
                        </h3>

                        <div className="flex-1 overflow-y-auto pr-1 scrollbar-ops space-y-3 relative before:absolute before:inset-y-0 before:left-2 before:w-0.5 before:bg-slate-800">
                            {timeline.length === 0 ? (
                                <div className="text-slate-600 text-xs italic pl-6 font-sans">No pipeline metrics logged.</div>
                            ) : (
                                timeline.map((event, i) => (
                                    <div key={i} className="relative flex items-start pl-6 group">
                                        {/* Concentric node indicator markers */}
                                        <div className="absolute left-1 top-1 w-2 h-2 rounded-full border border-slate-600 bg-[#0a0f14] group-hover:border-ops-glow transition-colors z-10 -translate-x-1/4" />
                                        <div className="w-full bg-ops-terminal/30 border border-ops-border/60 p-2.5 rounded-lg shadow-sm group-hover:border-slate-700 transition-colors">
                                            <div className="font-mono text-[9px] text-slate-500 mb-0.5">{event.time}</div>
                                            <div className="text-xs text-slate-300 font-sans leading-relaxed break-all">{event.text}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column Layout Block: Comprehensive AI Incident Postmortem Audit Document */}
                <div className="lg:col-span-2 h-full">
                    <div className="bg-ops-desk border border-ops-border rounded-xl p-8 shadow-panel h-full flex flex-col min-h-[500px]">
                        {/* CHANGE 9: High-immersion corporate auditing title changes */}
                        <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2 border-b border-ops-border pb-4 tracking-tight">
                            <FileText className="text-slate-400" size={18} />
                            Operational Postmortem Report
                        </h3>

                        {/* CHANGE 10: Inject context metadata statement headers above the report markdown */}
                        <div className="mb-5 bg-black/20 border border-ops-border rounded-lg p-3 select-none shrink-0">
                            <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Internal Incident Analysis</div>
                            <div className="mt-1 text-xs text-slate-400 font-sans leading-relaxed">
                                Automated incident analysis reconstructed directly from distributed telemetry streams, active playbooks, timeline snapshots, and applied mitigation actions.
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto pr-2 prose prose-invert prose-slate prose-xs max-w-none scrollbar-ops font-sans leading-relaxed">
                            {loading ? (
                                // CHANGE 11: Removed game-like flashy animation spinning graphics for minimal feedback rows
                                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                                    <div className="text-xs font-mono tracking-widest uppercase animate-pulse mb-2">
                                        PARSING TELEMETRY BUFFERS...
                                    </div>
                                    <p className="font-mono text-[10px] text-slate-600">Reconstructing timeline state arrays and evaluating root cause analyses.</p>
                                </div>
                            ) : (
                                <div className="text-slate-300 font-sans text-sm leading-relaxed space-y-4 max-w-none">
                                    <ReactMarkdown>{postmortem}</ReactMarkdown>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ScoreScreen;