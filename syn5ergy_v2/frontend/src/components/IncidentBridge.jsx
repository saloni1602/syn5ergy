/**
 * Syn5ergy v4 - Incident Communications Bridge Panel
 * Replaces hardcoded visual-novel loops with context-aware API streams.
 * Formatted like a professional chat-ops workspace interface (Slack/Teams/PagerDuty).
 */
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, ShieldAlert, FileText } from 'lucide-react';
import { api } from '../data/api.js';

export function IncidentBridge({ scenario, scenarioId, incidentPhase, timeline, onChat, rootCauseFound }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'System',
      content: 'Connected to Incident Bridge. Engineering leadership and response teams are active.',
      type: 'system'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingAgent, setTypingAgent] = useState(null);
  const [isPlanToggle, setIsPlanToggle] = useState(false);
  const messagesEndRef = useRef(null);

  // Dynamic system tracking logs push automatically whenever the operational phase shifts
  useEffect(() => {
    if (rootCauseFound) {
      setMessages(prev => {
        // Prevent duplicate CTO comments if the effect gets run multiple times
        if (prev.some(m => m.sender === 'CTO' && m.content.includes('Good catch'))) return prev;
        return [
          ...prev,
          {
            id: Date.now() + 100,
            sender: 'CTO',
            content: 'Good catch. That explains the saturation pattern.',
            type: 'chat',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ];
      });
    }
  }, [rootCauseFound]);

  // Dynamic system tracking logs push automatically whenever the operational phase shifts
  useEffect(() => {
    if (!incidentPhase) return;

    const phaseMessages = {
      detection: 'Monitoring telemetry detected abnormal traffic behavior signatures.',
      investigation: 'SRE response units dispatched to trace downstream infrastructure bottlenecks.',
      escalation: 'Incident visibility escalated automatically to executive leadership.',
      mitigation: 'Remediation playbooks active. Monitoring metrics recovery coefficients.',
      recovery: 'System health restored to normal operational parameters.'
    };

    setMessages(prev => [
      ...prev,
      {
        id: Date.now(),
        sender: 'System',
        content: phaseMessages[incidentPhase] || 'System telemetry metadata indexes updated.',
        type: 'system'
      }
    ]);
  }, [incidentPhase]);

  // Maintain steady scroller positioning locked down on chat line generations
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleMessageSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessageText = input.trim();
    const currentTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Append the user's message directly into local chat arrays
    setMessages(prev => [
      ...prev,
      {
        id: Date.now(),
        sender: 'You',
        content: userMessageText,
        type: 'chat',
        time: currentTimestamp,
        isPlan: isPlanToggle
      }
    ]);

    if (onChat) {
      onChat(userMessageText);
    }

    setInput('');
    const wasPlan = isPlanToggle;
    setIsPlanToggle(false);

    // --- REAL STATE-DRIVEN BACKEND CHAT INFERENCE INTERCEPTOR ---
    setIsTyping(true);

    // Intelligently rotate between multi-agent personas based on current incident conditions
    let activeAgentRole = 'teammate';
    
    // Check for explicit tagging in the message
    const msgLower = userMessageText.toLowerCase();
    if (msgLower.includes('@manager')) {
      activeAgentRole = 'manager';
    } else if (msgLower.includes('@cto')) {
      activeAgentRole = 'cto';
    } else if (msgLower.includes('@lead')) {
      activeAgentRole = 'lead';
    } else if (msgLower.includes('@teammate')) {
      activeAgentRole = 'teammate';
    } else if (msgLower.includes('@client')) {
      activeAgentRole = 'client';
    } else {
      // Dynamic fallback logic if no tag is provided
      if (incidentPhase === 'escalation') {
        activeAgentRole = Math.random() > 0.5 ? 'manager' : 'cto';
      } else if (msgLower.includes('status') || msgLower.includes('eta')) {
        activeAgentRole = 'manager';
      } else if (Math.random() > 0.6) {
        activeAgentRole = 'lead';
      }
    }

    const agentLabelMapping = {
      manager: 'Manager',
      cto: 'CTO',
      teammate: 'Teammate',
      lead: 'Tech Lead'
    };

    setTypingAgent(wasPlan ? 'CTO (Reviewing Plan)' : agentLabelMapping[activeAgentRole] || 'Teammate');

    try {
      // Pass conversation details securely through our centralized transport layer client wrapper
      const chatHistoryDump = messages.map(m => ({
        role: m.sender === 'You' ? 'user' : 'assistant',
        content: m.content
      }));

      const response = await api.agentChat({
        agent: activeAgentRole,
        situation: scenario?.description || 'Active production system degradation.',
        scenario_id: scenarioId || 'retry_storm',
        user_message: userMessageText,
        history: chatHistoryDump,
        is_plan: wasPlan
      });

      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          sender: response.name || agentLabelMapping[activeAgentRole],
          content: response.message || 'Acknowledged. Continuing investigation paths.',
          type: 'chat',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.error("Failed to fetch response context from the external API engine:", err);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          sender: 'System',
          content: 'Chat engine offline. Please investigate logs directly.',
          type: 'chat',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
      setTypingAgent(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0f14] relative overflow-hidden font-mono text-slate-300">

      {/* CHANGE: Muted, professional header status bar matching live production consoles */}
      <div className="bg-[#11161d] p-3 border-b border-slate-800 flex justify-between items-center z-20 shadow-panel select-none">
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="text-slate-400 font-bold tracking-wider flex items-center gap-1.5">
            <MessageSquare size={13} className="text-slate-400" />
            INCIDENT CHANNEL
          </span>
          <span className="text-slate-700">•</span>
          <span className="text-slate-400 font-semibold uppercase">{incidentPhase || 'DETECTION'}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-red-400 font-bold border border-red-900/30 bg-red-950/20 px-2 py-0.5 rounded">
          <ShieldAlert size={11} />
          SECURE
        </div>
      </div>

      {/* Presence Tracking Sub-Bar */}
      <div className="flex gap-4 px-4 py-1.5 border-b border-slate-900/60 bg-black/30 text-[9px] text-slate-500 select-none">
        <span className="uppercase font-bold tracking-wider">Active Responders:</span>
        {['Manager', 'CTO', 'Teammate', 'Tech Lead'].map(agent => {
          const isStressed = agent === 'CTO' && incidentPhase === 'escalation';
          return (
            <div key={agent} className="flex items-center gap-1 text-slate-400">
              <span className={`w-1 h-1 rounded-full ${isStressed ? 'bg-red-500 animate-ping' : 'bg-green-500'}`} />
              {agent}
            </div>
          );
        })}
      </div>

      {/* Message Output Thread Area Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 z-0 scrollbar-ops bg-black/5 flex flex-col min-h-[200px]">
        {messages.map((msg) => (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id}
            className={`flex w-full flex-col ${msg.sender === 'You' ? 'items-end' : 'items-start'}`}
          >
            {msg.type === 'system' ? (
              <div className="w-full text-center my-1.5">
                <div className="inline-block text-slate-500 text-[10px] font-mono border border-slate-800/60 bg-black/20 rounded px-2.5 py-1 max-w-[95%] uppercase tracking-wide leading-normal">
                  SYSTEM INFO // {msg.content}
                </div>
              </div>
            ) : (
              <div className={`max-w-[85%] flex flex-col ${msg.sender === 'You' ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] text-slate-500 font-mono mb-0.5 px-0.5 select-none">
                  {msg.sender}
                </span>

                <div className={`p-2.5 rounded text-xs leading-relaxed break-words whitespace-pre-wrap font-sans 
                  ${msg.sender === 'You'
                    ? (msg.isPlan 
                        ? 'bg-blue-900/20 border-2 border-blue-500/50 text-blue-100 shadow-[0_0_10px_rgba(59,130,246,0.1)]' 
                        : 'bg-[#1a212b] border border-slate-700 text-slate-200')
                    : 'bg-[#11161d] border border-slate-800 text-slate-300'
                  }`}>
                  {msg.isPlan && (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-blue-400 mb-1 border-b border-blue-500/30 pb-1">
                      <FileText size={10} />
                      FORMAL IMPLEMENTATION PLAN
                    </div>
                  )}
                  {msg.content}
                </div>

                <div className="text-[9px] text-slate-600 font-mono mt-0.5 px-0.5 select-none">
                  {msg.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            )}
          </motion.div>
        ))}

        <AnimatePresence>
          {isTyping && typingAgent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] font-mono text-slate-500 italic pl-1 animate-pulse"
            >
              {typingAgent} is typing...
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input Action Form Footer Toolbar Panel */}
      <div className="flex flex-col bg-[#11161d] border-t border-slate-800 shrink-0">
        <div className="px-3 py-2 border-b border-slate-800/50 flex items-center gap-2 select-none">
          <input 
            type="checkbox" 
            id="plan-toggle"
            checked={isPlanToggle}
            onChange={(e) => setIsPlanToggle(e.target.checked)}
            className="w-3 h-3 rounded border-slate-600 text-blue-500 focus:ring-0 cursor-pointer"
          />
          <label htmlFor="plan-toggle" className={`text-[10px] font-bold tracking-wide cursor-pointer transition-colors ${isPlanToggle ? 'text-blue-400' : 'text-slate-500'}`}>
            SUBMIT AS IMPLEMENTATION PLAN
          </label>
        </div>
        
        <form onSubmit={handleMessageSubmit} className="p-2 flex gap-2 shadow-[0_-4px_12px_rgba(0,0,0,0.3)]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isPlanToggle ? "Write your mitigation strategy here for CTO approval..." : "Send update..."}
            className={`flex-1 bg-[#0a0f14] rounded px-3 py-1.5 border focus:outline-none font-sans text-xs placeholder:opacity-30 placeholder:italic transition-colors ${
              isPlanToggle 
                ? 'text-blue-100 border-blue-900/50 focus:border-blue-500/50' 
                : 'text-slate-200 border-slate-800 focus:border-slate-600'
            }`}
            autoComplete="off"
          />
          <button
            type="submit"
            className={`${isPlanToggle ? 'bg-blue-900/30 text-blue-400 hover:bg-blue-900/50 border-blue-900/50' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'} px-3 py-1.5 rounded border transition-colors flex items-center justify-center shrink-0`}
          >
            <Send size={12} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default IncidentBridge;