import React from 'react';
import { motion } from "motion/react";

function Statbox({ label, value, sub, subHighlight, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className='relative overflow-hidden bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 md:p-5 flex flex-col gap-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.4)] hover:border-blue-500/35 hover:shadow-[0_0_28px_rgba(59,130,246,0.16)] transition-all'
    >
      <div className='absolute inset-0 bg-gradient-to-br from-white/[0.05] via-transparent to-transparent pointer-events-none' />

      <p className='relative text-zinc-400 text-[10px] md:text-[11px] font-semibold uppercase tracking-wider'>
        {label}
      </p>

      <p className='relative text-white text-xl md:text-2xl font-extrabold tracking-tight'>
        {value}
      </p>

      {sub && (
        <div className='relative flex items-center gap-1.5 mt-1 flex-wrap'>
          {subHighlight && (
            <div className='text-[10px] font-semibold bg-blue-500/10 border border-blue-500/25 text-cyan-300 px-2 py-0.5 rounded-full'>
              {subHighlight}
            </div>
          )}
          <span className='text-zinc-500 text-[10px] md:text-[11px]'>
            {sub}
          </span>
        </div>
      )}
    </motion.div>
  );
}

export default Statbox;
