import React, { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { FiChevronUp, FiChevronDown, FiYoutube, FiBookOpen } from 'react-icons/fi';

const difficultyStyle = {
  Easy: { color: "#00D89E", badge: "bg-emerald-500/10 border-emerald-500/25 text-emerald-300" },
  Medium: { color: "#F59E0B", badge: "bg-amber-500/10 border-amber-500/25 text-amber-300" },
  Hard: { color: "#F43F5E", badge: "bg-rose-500/10 border-rose-500/25 text-rose-300" },
};

function ModuleCard({ mod, index }) {
  const [open, setOpen] = useState(false);
  const diff = difficultyStyle[mod.difficulty] || {
    color: "#22D3EE",
    badge: "bg-blue-500/10 border-blue-500/25 text-cyan-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      whileHover={{ y: -2 }}
      onClick={() => setOpen(!open)}
      className='relative overflow-hidden bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-xl cursor-pointer select-none shadow-[0_8px_24px_rgba(0,0,0,0.3)] hover:border-blue-500/35 transition-all'
    >
      <div className='relative flex items-center gap-3 p-4'>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono-code font-bold bg-blue-500/10 border border-blue-500/25 shrink-0"
          style={{ color: diff.color }}
        >
          {index + 1}
        </div>

        <div className='flex-1 min-w-0'>
          <p className='text-sm font-semibold text-white truncate'>{mod.title}</p>
          <div className='flex items-center gap-2 mt-0.5'>
            <span className='text-xs text-zinc-400'>{mod.duration}</span>
          </div>
        </div>

        <div className='flex items-center gap-2.5'>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border hidden sm:inline-flex ${diff.badge}`}
          >
            {mod.difficulty}
          </span>
          {open ? (
            <FiChevronUp size={15} className="text-zinc-400" />
          ) : (
            <FiChevronDown size={15} className="text-zinc-400" />
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className='overflow-hidden'
          >
            <div className='relative px-4 pb-4 pt-3 border-t border-white/[0.08]'>
              <p className='text-xs text-zinc-300 mb-3.5 leading-relaxed'>
                {mod.description}
              </p>

              <div className='flex gap-2 flex-wrap'>
                {mod.youtube && (
                  <a href={mod.youtube} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border border-rose-500/25 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 transition-colors cursor-pointer"
                    >
                      <FiYoutube size={13} /> Watch Tutorial
                    </motion.button>
                  </a>
                )}
                {mod.article && (
                  <a href={mod.article} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border border-blue-500/25 text-cyan-300 bg-blue-500/10 hover:bg-blue-500/20 transition-colors cursor-pointer"
                    >
                      <FiBookOpen size={13} /> Read Article
                    </motion.button>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default ModuleCard;
