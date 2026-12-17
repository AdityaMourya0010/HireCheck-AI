import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from "motion/react";
import { FiArrowLeft } from 'react-icons/fi';
import { FaHandPointUp } from 'react-icons/fa';

const Navbar = ({ label }) => {
  const navigate = useNavigate();
  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className='fixed inset-x-0 top-0 z-30 border-b border-white/[0.08] bg-[#030305]/80 backdrop-blur-xl'
    >
      <div className='mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6'>
        <div className='flex items-center gap-3'>
          <button
            onClick={() => navigate("/dashboard")}
            className='inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer'
          >
            <FiArrowLeft size={13} />
            <span className='hidden sm:inline'>Dashboard</span>
          </button>

          <div
            onClick={() => navigate("/dashboard")}
            className='flex cursor-pointer items-center gap-2'
          >
            <div className='w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_16px_rgba(59,130,246,0.35)]'>
              <FaHandPointUp size={13} className='text-white' />
            </div>
            <span className='text-sm font-extrabold sm:text-base text-white tracking-tight'>
              HireCheck AI
            </span>
            {label && (
              <span className='hidden sm:inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                {label}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
