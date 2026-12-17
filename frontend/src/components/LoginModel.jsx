import React, { useState, useEffect } from 'react';
import { FcGoogle } from "react-icons/fc";
import { FaXmark } from "react-icons/fa6";
import { FaHandPointUp } from "react-icons/fa";
import { FiShield, FiArrowRight } from "react-icons/fi";
import { motion } from "motion/react";
import { signInWithPopup } from 'firebase/auth';
import axiosClient from '../utils/axios';
import { auth, provider } from '../utils/firebase';

const LoginModel = ({ onClose, setUser }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, loading]);

  const handleGoogleAuth = async () => {
    try {
      setError("");
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      const token = await result.user.getIdToken();

      const response = await axiosClient.post("/api/auth/login", { token });
      setUser(response?.data?.user);

      onClose();
    } catch (err) {
      console.log(err);
      setError("Authentication cancelled or failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={() => !loading && onClose()}
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md px-4'
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className='relative w-full max-w-sm rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-indigo-500/35 shadow-[0_0_60px_rgba(59,130,246,0.22)]'
      >
        <div className='relative w-full bg-[#090B12]/95 backdrop-blur-2xl rounded-2xl overflow-hidden'>
          {/* Animated subtle Blue / Indigo / Cyan aurora glow */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.45, 0.75, 0.45] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className='absolute -top-24 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full bg-gradient-to-r from-cyan-500/20 via-blue-500/25 to-indigo-500/20 blur-[64px] pointer-events-none'
          />
          <div className='absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent pointer-events-none' />

          <div className='relative p-7'>
            <button
              onClick={onClose}
              disabled={loading}
              aria-label='Close sign in modal'
              className='absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer'
            >
              <FaXmark size={15} />
            </button>

            <div className='flex flex-col items-center text-center'>
              <div className='w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_24px_rgba(59,130,246,0.4)] mb-4'>
                <FaHandPointUp size={19} className='text-white' />
              </div>

              <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-3'>
                <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                Workspace Access
              </span>

              <h2 className='text-xl font-extrabold tracking-tight text-white'>
                Sign in to{" "}
                <span className='bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_40%,#3b82f6_75%,#6366f1_100%)] bg-clip-text text-transparent'>
                  HireCheck AI
                </span>
              </h2>

              <p className='text-zinc-400 text-xs mt-1.5 leading-relaxed'>
                Continue to your AI interview studio, ATS scorer, and personalized career roadmaps.
              </p>
            </div>

            {error && (
              <div className='mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300 text-center'>
                {error}
              </div>
            )}

            <div className='mt-6'>
              <motion.button
                onClick={handleGoogleAuth}
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02, y: loading ? 0 : -1 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className='w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/15 bg-white/[0.06] hover:border-blue-400/55 hover:bg-blue-500/10 hover:shadow-[0_0_24px_rgba(59,130,246,0.22)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'
              >
                <span className='flex items-center gap-3'>
                  <FcGoogle size={20} />
                  <span className='text-white font-semibold text-sm'>
                    {loading ? "Signing in..." : "Continue with Google"}
                  </span>
                </span>
                <FiArrowRight size={15} className='text-cyan-300' />
              </motion.button>
            </div>
          </div>

          <div className='relative border-t border-white/[0.08] bg-[#040509]/90 px-5 py-3.5 flex items-center justify-center gap-2'>
            <FiShield size={13} className='text-[#00D89E]' />
            <p className='text-zinc-500 text-[11px]'>
              Secured by Firebase Authentication
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginModel;
