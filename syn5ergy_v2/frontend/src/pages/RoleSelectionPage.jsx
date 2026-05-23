import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Server, ShieldAlert, Megaphone } from 'lucide-react';
import { GlassCard } from '../components/GlassCard.jsx';
import { ROLES } from '../data/scenarios.js';

function RoleCard({ role, onClick }) {
  // CHANGE 2: Extracting structural IDs to cleanly load professional vector icons instead of casual emojis
  return (
    <motion.div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onClick?.()}
      className="cursor-pointer outline-none select-none"
      // CHANGE 3: Swapped out game-site mouse tilt tracking vectors for clean, subtle workstation lifts
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
    >
      {/* CHANGE 4: Removed neon-glow attributes to secure a grounded production aesthetic */}
      <GlassCard className="h-full p-6 border-slate-800/80 bg-slate-950/20 shadow-panel flex flex-col justify-between min-h-[220px]">
        <div>
          <div className="flex items-center justify-between mb-4 border-b border-slate-900/40 pb-2">
            <div className="text-slate-400">
              {role.id === 'oncall' && <Server size={24} className="text-slate-300" />}
              {role.id === 'security' && <ShieldAlert size={24} className="text-ops-red" />}
              {role.id === 'comms' && <Megaphone size={24} className="text-slate-400" />}
            </div>
            {/* CHANGE 6: Shifted game menu labels over to formal incident classification metrics */}
            <div className="font-mono text-[9px] text-slate-500 uppercase tracking-widest">
              Verified Production Archives Available
            </div>
          </div>

          <div className="font-sans font-bold text-lg text-slate-100 mb-1.5 tracking-tight">
            {role.title}
          </div>
          <div className="font-sans text-xs leading-relaxed text-slate-400 mb-5">
            {role.subtitle}
          </div>
        </div>

        <div>
          {/* CHANGE 10: Injected strict domain context sub-headers to amplify enterprise credibility */}
          <div className="border-t border-slate-900/60 pt-3 text-[10px] font-mono text-slate-500 mb-4 select-none">
            {role.id === 'oncall' && 'Distributed systems • Kubernetes • Infrastructure'}
            {role.id === 'security' && 'Threat response • Forensics • Isolation Containment'}
            {role.id === 'comms' && 'Stakeholder messaging • Media response • Public Trust'}
          </div>

          {/* CHANGE 7 & 9: Swapped cyberpunk color highlights over to clean workspace parameters */}
          <div className="inline-flex items-center gap-1.5 rounded border border-slate-800 bg-black/20 px-3 py-1 font-mono text-[10px] text-slate-400 hover:border-slate-600 hover:text-slate-200 hover:bg-slate-800/40 transition-all uppercase tracking-wide">
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            view incident archive &rarr;
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default function RoleSelectionPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-x-hidden overflow-y-auto bg-transparent pb-20 pt-10 sm:pt-14 px-4 font-mono">
      {/* CHANGE 8: Low-density ambient background blur vectors matching landing patterns */}
      <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.15),transparent_60%)] pointer-events-none z-0" />

      <div className="relative z-10 mx-auto max-w-5xl">

        {/* Central Dashboard Status Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 flex flex-col items-center"
        >
          <div className="text-[10px] tracking-[0.3em] text-slate-500 mb-2 uppercase">
            SYN5ERGY / PROFILING CONTROL / SEGMENT CONFIG
          </div>
          {/* CHANGE 1: Professional vocabulary transition replacing gaming seats */}
          <h2 className="font-sans font-bold text-2xl sm:text-3xl text-slate-50 mb-2 tracking-tight">
            Select an Operational Role
          </h2>
          {/* CHANGE 5: Deep, sophisticated platform instructions updating mission descriptions */}
          <p className="font-sans text-slate-400 text-xs sm:text-sm max-w-xl leading-relaxed">
            Each operational role introduces distinct platform systems, specialized diagnostic environments, communication patterns, and direct incident response team responsibilities.
          </p>
        </motion.div>

        {/* Roles Allocation Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 w-full">
          {ROLES.map((r, idx) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * idx, duration: 0.4 }}
            >
              <RoleCard role={r} onClick={() => navigate('/scenarios', { state: { role: r.id } })} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}