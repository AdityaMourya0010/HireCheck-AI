import React from 'react';
import { motion, AnimatePresence } from "motion/react";
import { FaHandPointUp } from 'react-icons/fa';
import { FiSidebar, FiFileText, FiStar, FiMap, FiLogOut, FiGrid, FiPlus, FiUsers } from 'react-icons/fi';
import { FaCirclePlus } from "react-icons/fa6";
import { useNavigate, useLocation } from 'react-router-dom';
import { GiTwoCoins } from "react-icons/gi";

const NAV_ITEMS = [
  {
    icon: <FiGrid size={15} />,
    label: "Overview",
    path: "/dashboard",
  },
  {
    icon: <FiFileText size={15} />,
    label: "Resume Builder",
    path: "/resume",
  },
  {
    icon: <FiStar size={15} />,
    label: "Resume Scorer",
    path: "/scorer",
  },
  {
    icon: <FiMap size={15} />,
    label: "Roadmap Builder",
    path: "/roadmap",
  },
  {
    icon: <FiUsers size={15} />,
    label: "Peer Interview",
    path: "/peer-interview",
  },
];

function Sidebar({
  user,
  onNewInterview,
  onLogout,
  sidebarOpen,
  setSidebarOpen,
  mobileOpen,
  setMobileOpen
}) {
  const avatar = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";
  const navigate = useNavigate();
  const location = useLocation();

  const inner = (
    <div className='flex flex-col h-full text-white'>
      {/* Brand Header */}
      <div className={`px-3.5 h-14 border-b border-white/[0.08] shrink-0 flex items-center ${sidebarOpen ? "justify-between" : "justify-center"}`}>
        {sidebarOpen && (
          <div
            onClick={() => {
              navigate("/dashboard");
              setMobileOpen(false);
            }}
            className='flex items-center gap-2.5 cursor-pointer group'
          >
            <div className='w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(59,130,246,0.4)] transition-transform group-hover:scale-105'>
              <FaHandPointUp size={14} className='text-white' />
            </div>
            <span className='font-extrabold text-sm tracking-tight text-white'>HireCheck AI</span>
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label='Toggle sidebar'
          className='hidden md:flex w-7 h-7 rounded-lg items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer'
        >
          <FiSidebar size={15} />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label='Close mobile sidebar'
          className='md:hidden w-7 h-7 rounded-lg items-center justify-center flex text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer'
        >
          <FiSidebar size={15} />
        </motion.button>
      </div>

      {/* Create Interview CTA */}
      <div className='px-3 pt-3.5 pb-2 shrink-0'>
        <motion.button
          onClick={onNewInterview}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className={`w-full flex items-center gap-2 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-semibold rounded-xl py-2.5 transition-all shadow-[0_0_22px_rgba(59,130,246,0.35)] border border-blue-400/25 cursor-pointer ${
            sidebarOpen ? "px-3" : "justify-center px-0"
          }`}
        >
          <FaCirclePlus size={14} className='shrink-0' />
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.13 }}
                className='text-xs whitespace-nowrap'
              >
                Create Interview
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Section Label */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.13 }}
            className='px-4 pt-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-500'
          >
            Workspace Agents
          </motion.p>
        )}
      </AnimatePresence>

      {/* Navigation Items */}
      <nav className='flex flex-col gap-1 px-3 flex-1'>
        {NAV_ITEMS.map((nav) => {
          const isActive = location.pathname === nav.path;
          return (
            <motion.button
              key={nav.path}
              onClick={() => {
                navigate(nav.path);
                setMobileOpen(false);
              }}
              whileHover={{ x: sidebarOpen ? 2 : 0 }}
              transition={{ duration: 0.13 }}
              className={`relative flex items-center gap-2.5 rounded-xl py-2.5 transition-all text-xs font-medium cursor-pointer border ${
                isActive
                  ? "bg-blue-500/15 text-cyan-300 border-blue-500/30 shadow-[0_0_18px_rgba(59,130,246,0.16)]"
                  : "text-zinc-400 border-transparent hover:text-white hover:bg-white/[0.04] hover:border-white/[0.08]"
              } ${sidebarOpen ? "px-3" : "justify-center px-0"}`}
            >
              {isActive && (
                <span className='absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-gradient-to-b from-cyan-400 to-blue-500' />
              )}
              <span className={`shrink-0 ${isActive ? "text-cyan-300" : ""}`}>{nav.icon}</span>
              {sidebarOpen && (
                <span className='whitespace-nowrap'>{nav.label}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom Section: Interview Coins + User Profile */}
      <div className='p-3 border-t border-white/[0.08] space-y-3 bg-white/[0.015]'>
        {sidebarOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='rounded-xl border border-white/10 bg-[#0A0B0D]/90 backdrop-blur-xl p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
          >
            <div className='flex items-center justify-between gap-2 mb-2.5'>
              <div className='flex items-center gap-2'>
                <div className='w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0'>
                  <GiTwoCoins size={16} className='text-amber-400' />
                </div>
                <div>
                  <span className='block text-[10px] uppercase tracking-wider text-zinc-400 font-medium'>
                    Interview Coins
                  </span>
                  <span className='text-sm font-bold text-white'>
                    {user?.interviewCoin ?? 0}
                  </span>
                </div>
              </div>
              <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                navigate("/pricing");
                setMobileOpen(false);
              }}
              className='w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white shadow-[0_0_16px_rgba(59,130,246,0.3)] transition cursor-pointer'
            >
              <FiPlus size={12} /> Buy Coins
            </motion.button>
          </motion.div>
        ) : (
          <button
            onClick={() => navigate("/pricing")}
            title={`Interview Coins: ${user?.interviewCoin ?? 0}`}
            className='w-full flex items-center justify-center py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 hover:bg-amber-500/20 transition cursor-pointer'
          >
            <GiTwoCoins size={16} />
          </button>
        )}

        {/* User Info & Logout */}
        <div className={`flex items-center gap-2.5 ${sidebarOpen ? "" : "justify-center"}`}>
          <div className='w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(59,130,246,0.3)]'>
            <span className='text-white font-bold text-[11px]'>
              {avatar}
            </span>
          </div>

          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-white text-xs font-semibold truncate">
                  {user?.name ?? "User"}
                </p>
                <p className="text-zinc-500 text-[10px] truncate">
                  {user?.email ?? "user@email.com"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {sidebarOpen && (
            <motion.button
              onClick={onLogout}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.94 }}
              title='Log out'
              className='w-7 h-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer'
            >
              <FiLogOut size={14} />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 260 : 72 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className='hidden md:flex fixed top-0 left-0 h-screen bg-[#06080F]/90 backdrop-blur-2xl border-r border-white/10 flex-col z-40 overflow-hidden'
      >
        {inner}
      </motion.aside>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className='fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-sm'
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className='fixed top-0 left-0 h-screen w-[280px] max-w-[85vw] bg-[#06080F]/95 backdrop-blur-2xl border-r border-white/10 flex flex-col z-50 md:hidden overflow-hidden shadow-2xl'
          >
            {inner}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;
