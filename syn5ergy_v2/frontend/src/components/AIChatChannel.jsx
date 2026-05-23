import { useState, useRef, useEffect } from 'react'
import { api } from '../data/api.js'

const TONE_CLS = {
  cyan: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan',
  purple: 'border-neon-purple/40 bg-neon-purple/10 text-neon-purple',
  blue: 'border-neon-blue/40 bg-neon-blue/10 text-neon-blue',
  pink: 'border-pink-400/40 bg-pink-400/10 text-pink-400',
  green: 'border-green-400/40 bg-green-400/10 text-green-400',
}

const AGENTS = [
  { id: 'manager', name: 'Manager', tone: 'cyan', emoji: '👔' },
  { id: 'teammate', name: 'Teammate', tone: 'purple', emoji: '🧑‍💻' },
  { id: 'client', name: 'Client', tone: 'blue', emoji: '🏢' },
  { id: 'lead', name: 'Tech Lead', tone: 'pink', emoji: '⚙️' },
  { id: 'sme', name: 'Call SME', tone: 'green', emoji: '🔬' },
]

function TypingDots() {
  return (
    <span className="inline-flex gap-1 items-center ml-1">
      {[0, 1, 2].map(i => (
        <span key={i} className="w-1.5 h-1.5 rounded-full bg-current animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  )
}

export function AIChatChannel({ scenarioId, situation, isActive, initialMessages = [], spontaneousEvents = [] }) {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [targetAgent, setTargetAgent] = useState('manager')
  const [isTyping, setIsTyping] = useState(false)
  const [history, setHistory] = useState([])
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 99999, behavior: 'smooth' })
  }, [messages, isTyping])

  // Seed initial messages
  useEffect(() => {
    if (initialMessages.length) return
    const seeds = [
      { from: 'Manager', tone: 'cyan', text: 'We are trending towards SEV0. Give me an ETA for mitigation and a clear customer impact statement.', isUser: false },
    ]
    let t = 0
    seeds.forEach(s => {
      setTimeout(() => setMessages(p => [...p, s]), (t += 1500))
    })
  }, [])

  // Handle spontaneous events from Orchestrator
  useEffect(() => {
    if (!spontaneousEvents || spontaneousEvents.length === 0) return;
    
    const newMessages = spontaneousEvents
        .filter(event => event.type === 'chat')
        .map(event => ({
            from: event.sender,
            tone: event.priority === 'critical' ? 'red' : event.priority === 'high' ? 'pink' : 'purple',
            text: event.message,
            isUser: false
        }));
        
    if (newMessages.length > 0) {
        setMessages(p => {
            // Deduplicate to avoid rendering same event twice (React strict mode / array refs)
            const exists = p.some(m => m.text === newMessages[newMessages.length - 1].text);
            if (exists) return p;
            return [...p, ...newMessages];
        });
    }
  }, [spontaneousEvents]);

  const send = async () => {
    if (!input.trim() || isTyping) return
    let currentTarget = targetAgent;
    if (input.toLowerCase().includes('@manager')) currentTarget = 'manager';
    else if (input.toLowerCase().includes('@teammate')) currentTarget = 'teammate';
    else if (input.toLowerCase().includes('@client')) currentTarget = 'client';
    else if (input.toLowerCase().includes('@lead')) currentTarget = 'lead';
    else if (input.toLowerCase().includes('@sme')) currentTarget = 'sme';

    setTargetAgent(currentTarget);

    const userMsg = { from: 'You', tone: 'green', text: input, isUser: true, target: currentTarget }
    setMessages(p => [...p, userMsg])
    const msgContent = input
    setInput('')
    setIsTyping(true)

    const newHistory = [...history, { role: 'user', content: msgContent }]
    setHistory(newHistory)

    try {
      const resp = await api.agentChat({
        agent: currentTarget,
        situation,
        scenario_id: scenarioId,
        user_message: msgContent,
        history: newHistory.slice(-6)
      })
      const agentMsg = { from: resp.name, tone: resp.tone, text: resp.message, isUser: false }
      setMessages(p => [...p, agentMsg])
      setHistory(h => [...h, { role: 'assistant', content: resp.message }])
    } catch {
      const fallbacks = {
        manager: 'Stop explaining the problem. Tell me the FIX and ETA.',
        teammate: 'Let me check the runbook. Give me 2 minutes.',
        client: "I don't understand this technical stuff. When will it be fixed?",
        lead: 'You should already know this from the playbook. Check the architecture diagram.',
        sme: 'Based on the symptoms, this looks like a connection pool exhaustion issue.',
      }
      setMessages(p => [...p, {
        from: AGENTS.find(a => a.id === targetAgent)?.name || 'Agent',
        tone: AGENTS.find(a => a.id === targetAgent)?.tone || 'cyan',
        text: fallbacks[targetAgent] || 'Connection issue. Try again.',
        isUser: false
      }])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="glass glow-border-purple flex flex-col h-full min-h-0 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-neon-purple/80 animate-pulse shadow-glowPurple" />
          <span className="font-display text-xs tracking-widest text-slate-100/90">SLACK — #incident-channel</span>
        </div>
        <div className="font-mono text-[10px] text-slate-500">{isTyping ? '• typing...' : `${messages.length} messages`}</div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-cyber min-h-0">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-start gap-2 ${m.isUser ? 'flex-row-reverse' : ''}`}>
            <div className={`shrink-0 mt-0.5 rounded-full border px-2 py-0.5 font-mono text-[9px] whitespace-nowrap ${TONE_CLS[m.tone] || TONE_CLS.cyan}`}>
              {m.isUser && m.target && `→ ${m.target.toUpperCase()} `}{m.from}
            </div>
            <div className={`rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed text-slate-200 max-w-[80%] ${m.isUser ? 'bg-neon-cyan/10 border-neon-cyan/20' : ''}`}>
              {m.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-2">
            <div className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] ${TONE_CLS[AGENTS.find(a => a.id === targetAgent)?.tone || 'cyan']}`}>
              {AGENTS.find(a => a.id === targetAgent)?.name}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-neon-cyan">
              <TypingDots />
            </div>
          </div>
        )}
      </div>

      {/* Agent Selector + Input */}
      <div className="shrink-0 border-t border-white/10 p-2 space-y-2">
        <div className="flex gap-1 flex-wrap">
          {AGENTS.map(a => (
            <button
              key={a.id}
              onClick={() => setTargetAgent(a.id)}
              className={`px-2 py-0.5 rounded-full font-mono text-[9px] border transition-all ${
                targetAgent === a.id
                  ? `${TONE_CLS[a.tone]} border-current`
                  : 'border-white/10 text-slate-500 hover:text-slate-300'
              }`}
            >
              {a.emoji} {a.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder={`Message ${AGENTS.find(a => a.id === targetAgent)?.name}...`}
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 font-mono text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-neon-cyan/40"
          />
          <button
            onClick={send}
            disabled={isTyping || !input.trim()}
            className="px-3 py-1.5 rounded-lg bg-neon-cyan/20 border border-neon-cyan/30 text-neon-cyan font-mono text-xs hover:bg-neon-cyan/30 disabled:opacity-40 transition-all"
          >
            SEND
          </button>
        </div>
      </div>
    </div>
  )
}
