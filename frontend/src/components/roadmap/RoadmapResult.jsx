import React from 'react';
import { motion } from "motion/react";
import { FiTarget, FiClock, FiCheckCircle, FiX } from 'react-icons/fi';
import ModuleCard from './ModuleCard';

function RoadmapResult({ roadmap, onClear }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-[#0A0B0D]/85 backdrop-blur-xl border border-blue-500/25 rounded-2xl p-5 sm:p-6 mb-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.06] via-transparent to-transparent pointer-events-none" />

        {/* Header */}
        <div className='relative flex items-start justify-between gap-3 mb-5'>
          <div>
            <span className='inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-2'>
              Generated Roadmap
            </span>
            <h2 className='text-xl sm:text-2xl font-extrabold text-white tracking-tight'>
              {roadmap.title}
            </h2>
            <p className='text-xs sm:text-sm text-zinc-400 mt-1'>
              Target Compensation:{" "}
              <span className="text-cyan-300 font-semibold">{roadmap.targetPackage}</span>
            </p>
          </div>
          <button
            onClick={onClear}
            aria-label='Clear roadmap'
            className='w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer'
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Stats Grid */}
        <div className='relative grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6'>
          {[
            { icon: FiTarget, label: "Difficulty", value: roadmap.level },
            { icon: FiClock, label: "Duration", value: roadmap.duration },
            { icon: FiCheckCircle, label: "Modules", value: `${roadmap.modules?.length || 0} topics` },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className='rounded-xl p-3.5 bg-white/[0.04] border border-white/10'>
              <div className='flex items-center gap-1.5 mb-1'>
                <Icon size={12} className="text-cyan-300" />
                <span className='text-[11px] text-zinc-400 uppercase tracking-wider'>{label}</span>
              </div>
              <p className='text-sm font-bold text-white'>{value}</p>
            </div>
          ))}
        </div>

        {/* Modules List */}
        <div className="relative space-y-3">
          {roadmap?.modules?.map((mod, index) => (
            <ModuleCard key={index} mod={mod} index={index} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default RoadmapResult;
