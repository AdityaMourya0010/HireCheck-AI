import React, { useState } from 'react';
import { motion } from "motion/react";
import {
  FiUploadCloud,
  FiUser,
  FiCheckCircle,
  FiAlertCircle,
  FiZap,
  FiTrendingUp,
  FiRefreshCw,
} from 'react-icons/fi';
import { GiTwoCoins } from 'react-icons/gi';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../components/Navbar.scorer';
import axiosClient from '../utils/axios';
import { setResume } from '../redux/resumeSlice';
import ScoreRing from '../components/ScoreRing';
import { use_Coins } from '../apis/user.api';

const Tag = ({ text, color }) => {
  const styles = {
    purple: "bg-indigo-500/10 text-indigo-300 border-indigo-500/25",
    red: "bg-rose-500/10 text-rose-300 border-rose-500/25",
    green: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    yellow: "bg-amber-500/10 text-amber-300 border-amber-500/25",
  };

  return (
    <div
      className={`text-xs px-2.5 py-1.5 rounded-xl border font-medium leading-snug ${styles[color]}`}
    >
      {text}
    </div>
  );
};

function Scorer({ user, setUser }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { resume } = useSelector((state) => state.resume);

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }
    try {
      setLoading(true);

      try {
        const coinResponse = await use_Coins({ coins: 10, action: "resume-scorer" });

        setUser((prev) => ({
          ...prev,
          interviewCoin: coinResponse?.interviewCoin,
        }));
      } catch (error) {
        setLoading(false);
        alert("Failed to use coins");
        return;
      }
      const formData = new FormData();
      formData.append("resume", file);

      const response = await axiosClient.post("/api/resume/upload", formData);

      dispatch(setResume(response?.data?.data));
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Upload failed");
      setLoading(false);
    }
  };

  if (resume) {
    return (
      <div className='relative min-h-screen bg-[#030305] text-white font-sans overflow-x-hidden'>
        <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
        <div className='fixed -top-36 left-1/3 w-[520px] h-[420px] rounded-full bg-blue-600/[0.12] blur-[130px] pointer-events-none' />
        <div className='fixed bottom-0 right-1/4 w-[420px] h-[360px] rounded-full bg-indigo-600/[0.1] blur-[130px] pointer-events-none' />

        <Navbar label="Resume Scorer" />

        <section className='relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-22 pb-12 space-y-5'>
          {/* Header */}
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-1.5'>
                <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                Resume Analysis
              </span>
              <h2 className='text-xl sm:text-2xl font-extrabold tracking-tight text-white'>
                {resume?.name || "Candidate Profile"}
              </h2>
            </div>

            <button
              onClick={() => dispatch(setResume(null))}
              className='inline-flex items-center gap-2 text-xs font-medium text-zinc-200 hover:text-white bg-white/5 border border-white/10 hover:border-blue-400/45 px-3.5 py-2 rounded-xl transition-all cursor-pointer self-start sm:self-auto'
            >
              <FiRefreshCw size={13} className='text-cyan-300' />
              Re-upload Resume
            </button>
          </div>

          {/* Score Banner Card */}
          <motion.div
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className='relative overflow-hidden bg-[#0A0B0D]/85 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6 flex flex-col items-center gap-5 sm:flex-row shadow-[0_0_36px_rgba(59,130,246,0.16)]'
          >
            <div className='absolute inset-0 bg-gradient-to-br from-blue-500/[0.08] via-transparent to-indigo-500/[0.06] pointer-events-none' />

            <div className='relative shrink-0'>
              <ScoreRing score={resume?.score} />
            </div>

            <div className='relative text-center sm:text-left'>
              <p className='text-zinc-400 text-xs uppercase tracking-wider font-medium mb-1'>
                ATS Readiness Score
              </p>
              <p className='text-2xl sm:text-3xl font-extrabold mb-2 bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent'>
                {resume?.score >= 75 ? "Strong Profile" : resume?.score >= 50 ? "Solid Foundation" : "Needs Optimization"}
              </p>

              <div className='inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/25 px-3 py-1'>
                <FiUser className='text-cyan-300 text-xs' />
                <span className='text-xs font-medium text-cyan-200'>
                  {resume?.suggestedRole}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Analysis Grid */}
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {/* Strengths Card */}
            <motion.div
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className='relative overflow-hidden bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 hover:border-blue-500/30 rounded-2xl p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all'
            >
              <div className='relative flex items-center gap-2 mb-3.5'>
                <FiCheckCircle className='text-[#00D89E]' size={15} />
                <span className='text-sm font-bold text-white'>Strengths</span>
              </div>
              <div className='relative flex flex-wrap gap-2'>
                {resume?.strengths?.map((s) => (
                  <Tag key={s} text={s} color="green" />
                ))}
              </div>
            </motion.div>

            {/* Weaknesses Card */}
            <motion.div
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className='relative overflow-hidden bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 hover:border-blue-500/30 rounded-2xl p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all'
            >
              <div className='relative flex items-center gap-2 mb-3.5'>
                <FiAlertCircle className='text-amber-400' size={15} />
                <span className='text-sm font-bold text-white'>Weaknesses</span>
              </div>
              <div className='relative flex flex-wrap gap-2'>
                {resume?.weaknesses?.map((s) => (
                  <Tag key={s} text={s} color="yellow" />
                ))}
              </div>
            </motion.div>

            {/* Missing Skills */}
            <motion.div
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className='relative overflow-hidden bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 hover:border-blue-500/30 rounded-2xl p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all'
            >
              <div className='relative flex items-center gap-2 mb-3.5'>
                <FiZap className='text-rose-400' size={15} />
                <span className='text-sm font-bold text-white'>Missing Skills</span>
              </div>
              <div className='relative flex flex-wrap gap-2'>
                {resume?.missingSkills?.map((s) => (
                  <Tag key={s} text={s} color="red" />
                ))}
              </div>
            </motion.div>

            {/* Recommendations */}
            <motion.div
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className='relative overflow-hidden bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 hover:border-blue-500/30 rounded-2xl p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all'
            >
              <div className='relative flex items-center gap-2 mb-3.5'>
                <FiTrendingUp className='text-indigo-400' size={15} />
                <span className='text-sm font-bold text-white'>Recommendations</span>
              </div>
              <div className='relative flex flex-wrap gap-2'>
                {resume?.recommendations?.map((s) => (
                  <Tag key={s} text={s} color="purple" />
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className='relative min-h-screen bg-[#030305] text-white font-sans overflow-x-hidden'>
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed top-1/4 left-1/2 -translate-x-1/2 w-[560px] h-[420px] rounded-full bg-blue-600/[0.13] blur-[130px] pointer-events-none' />

      <Navbar label="Resume Scorer" />

      <section className='relative z-10 flex min-h-screen items-center justify-center px-4 pt-20 pb-8'>
        <motion.div
          initial={{ y: 28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45 }}
          className='relative w-full max-w-md rounded-2xl p-[1px] bg-gradient-to-br from-cyan-500/30 via-blue-500/20 to-indigo-500/30 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
        >
          <div className='rounded-2xl bg-[#0A0B0D]/90 backdrop-blur-2xl p-6 sm:p-7'>
            <div className='flex items-center justify-between mb-3'>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                ATS Diagnostics
              </span>
              <span className='inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300'>
                <GiTwoCoins size={11} className='text-amber-400' /> 10 Coins
              </span>
            </div>

            <h2 className='text-white font-extrabold text-xl tracking-tight mb-1'>
              Upload Your Resume
            </h2>
            <p className='text-zinc-400 text-xs mb-5 leading-relaxed'>
              Get an instant 0–100 ATS score, role fit, missing skills, and actionable improvements.
            </p>

            <label
              className={`relative flex flex-col items-center justify-center w-full h-44 sm:h-52 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                file
                  ? "border-blue-400/55 bg-blue-500/10 shadow-[0_0_24px_rgba(59,130,246,0.14)]"
                  : "border-white/15 bg-white/[0.03] hover:border-blue-400/40 hover:bg-white/[0.05]"
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 border ${
                file
                  ? "bg-blue-500/20 border-blue-400/40 text-cyan-300"
                  : "bg-white/5 border-white/10 text-zinc-400"
              }`}>
                <FiUploadCloud className='text-2xl' />
              </div>

              <p className="text-xs sm:text-sm font-medium text-white px-4 text-center truncate max-w-full">
                {file ? file.name : "Click or drag your PDF here"}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                PDF only · Max 20MB
              </p>

              <input
                type='file'
                accept='.pdf'
                className='hidden'
                onChange={(e) => setFile(e.target.files[0])}
              />
            </label>

            <motion.button
              whileHover={{ scale: !file || loading ? 1 : 1.02 }}
              whileTap={{ scale: !file || loading ? 1 : 0.98 }}
              onClick={uploadResume}
              disabled={!file || loading}
              className='mt-5 w-full h-11 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white shadow-[0_0_24px_rgba(59,130,246,0.38)] border border-blue-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer'
            >
              {loading ? "Analyzing Resume..." : "Analyze Resume"}
            </motion.button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default Scorer;
