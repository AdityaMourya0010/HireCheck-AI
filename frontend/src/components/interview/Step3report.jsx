import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import {
  FiArrowLeft, FiDownload, FiAward, FiTrendingUp,
  FiTrendingDown, FiTarget, FiCheckCircle, FiCpu,
  FiMessageSquare, FiActivity, FiChevronDown, FiCopy, FiCheck
} from 'react-icons/fi';

function Step3report({ report, user, setUser }) {
  const navigate = useNavigate();
  const reportRef = useRef(null);
  const [printing, setPrinting] = useState(false);
  const [expandedQ, setExpandedQ] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const data = report || {};

  const handlePrint = useReactToPrint({
    contentRef: reportRef,
    documentTitle: `HireCheck_Report_${user?.name || 'User'}`,
    onBeforeGetContent: () => setPrinting(true),
    onAfterPrint: () => setPrinting(false),
    pageStyle: `
      @page { size: A4; margin: 0; }
      @media print {
        body { -webkit-print-color-adjust: exact; background-color: #030305 !important; color: white; }
        .no-print { display: none !important; }
        .question-card { page-break-inside: avoid; }
      }
    `
  });

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#030305] text-zinc-300 font-sans overflow-x-hidden relative">
      {/* Obsidian Grid & Blue/Indigo/Cyan Ambient Glows */}
      <div className="fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none z-0" />
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/[0.12] blur-[130px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-indigo-600/[0.11] blur-[130px] rounded-full pointer-events-none z-0" />

      {/* Floating Navbar */}
      <nav className="sticky top-0 z-50 bg-[#030305]/80 backdrop-blur-xl border-b border-white/[0.08] no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors group cursor-pointer"
          >
            <FiArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </button>

          <button
            onClick={handlePrint}
            disabled={printing}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-blue-400/25 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <FiDownload size={14} />
            {printing ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-24 relative z-10" ref={reportRef}>
        {/* Title Section */}
        <div className="mb-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-4">
              <FiCheckCircle className="text-[#00D89E]" /> AI Verified Assessment
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-3">
              Performance{" "}
              <span className="bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent">
                Report
              </span>
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
              A comprehensive analysis of your interview session, highlighting strengths, technical depth, and actionable improvements.
            </p>
          </motion.div>
        </div>

        {/* Hero Section (Score + Summary) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-10">
          {/* Score Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="bg-[#0A0B0D]/85 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-7 flex flex-col items-center justify-center relative overflow-hidden shadow-[0_0_36px_rgba(59,130,246,0.16)]"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/[0.06] to-transparent pointer-events-none" />

            <div className="relative w-44 h-44 flex items-center justify-center mb-3">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="url(#gradient-score)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="283"
                  strokeDashoffset={283 - (283 * (data?.overallScore || 0)) / 100}
                  className="transition-all duration-1000 ease-out drop-shadow-[0_0_12px_rgba(59,130,246,0.75)]"
                />
                <defs>
                  <linearGradient id="gradient-score" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#6366F1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-5xl font-black text-white tracking-tighter">
                  {data?.overallScore || 0}
                </span>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
                  Score
                </span>
              </div>
            </div>
            <p className="relative text-sm font-bold text-white">
              {data?.overallScore >= 80 ? 'Outstanding Performance' : data?.overallScore >= 60 ? 'Good Effort' : 'Needs Improvement'}
            </p>
          </motion.div>

          {/* Summary Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-2 relative bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-7 flex flex-col justify-center shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 bg-blue-500/15 text-cyan-300 rounded-xl flex items-center justify-center border border-blue-500/30">
                <FiCpu size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Executive Summary</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Generated by HireCheck AI Engine</p>
              </div>
            </div>
            <p className="text-zinc-300 leading-relaxed text-sm sm:text-[15px]">
              {data?.summary || "No summary available for this interview."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-3 py-1.5 rounded-xl">
                <FiActivity size={13} /> Real-time Insights
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 px-3 py-1.5 rounded-xl">
                <FiAward size={13} /> Detailed Telemetry
              </span>
            </div>
          </motion.div>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-blue-500/35 transition-colors group"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 bg-emerald-500/10 text-[#00D89E] rounded-xl border border-emerald-500/25 group-hover:scale-105 transition-transform">
                <FiTrendingUp size={17} />
              </div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Key Strengths</h3>
            </div>
            <ul className="space-y-3.5">
              {data?.strengths?.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-xs sm:text-sm text-zinc-300">
                  <FiCheckCircle className="text-[#00D89E] shrink-0 mt-0.5" size={15} />
                  <span className="leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Weaknesses */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-rose-500/35 transition-colors group"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/25 group-hover:scale-105 transition-transform">
                <FiTrendingDown size={17} />
              </div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Areas to Improve</h3>
            </div>
            <ul className="space-y-3.5">
              {data?.weaknesses?.map((w, i) => (
                <li key={i} className="flex gap-2.5 text-xs sm:text-sm text-zinc-300">
                  <FiTarget className="text-rose-400 shrink-0 mt-0.5" size={15} />
                  <span className="leading-relaxed">{w}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.26 }}
            className="bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-blue-500/35 transition-colors group"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 bg-blue-500/10 text-cyan-300 rounded-xl border border-blue-500/25 group-hover:scale-105 transition-transform">
                <FiAward size={17} />
              </div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Next Steps</h3>
            </div>
            <ul className="space-y-3.5">
              {data?.recommendations?.map((r, i) => (
                <li key={i} className="flex gap-2.5 text-xs sm:text-sm text-zinc-300">
                  <span className="text-cyan-400 font-mono-code font-bold shrink-0 mt-0.5">{i + 1}.</span>
                  <span className="leading-relaxed">{r}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Question Breakdown */}
        <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <FiMessageSquare className="text-cyan-300" size={20} />
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Detailed Breakdown</h2>
          </div>
        </div>

        <div className="space-y-5">
          {data?.questions?.map((item, index) => {
            const isExpanded = expandedQ === index;
            return (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 * index }}
                key={index}
                className="question-card bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all shadow-[0_12px_36px_rgba(0,0,0,0.4)]"
              >
                {/* Question Header */}
                <div className="p-6">
                  <div className="flex gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 text-cyan-300 flex items-center justify-center font-mono-code text-xs font-bold shrink-0">
                      Q{index + 1}
                    </div>
                    <div>
                      <h3 className="text-base md:text-lg font-semibold text-white leading-snug">
                        {item?.question || "Question text not available"}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Main Feedback Content */}
                <div className="px-6 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Side */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="p-5 rounded-xl bg-blue-500/[0.06] border border-blue-500/20">
                      <p className="text-[10px] font-bold text-cyan-300 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                        <FiCpu size={12} /> AI Feedback
                      </p>
                      <p className="text-sm text-zinc-200 leading-relaxed">
                        {item?.feedback?.feedback || "No detailed feedback available."}
                      </p>
                    </div>

                    <div className="border border-white/10 rounded-xl overflow-hidden bg-white/[0.03] no-print">
                      <button
                        onClick={() => setExpandedQ(isExpanded ? null : index)}
                        className="w-full flex items-center justify-between p-4 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <FiActivity size={14} className="text-cyan-300" /> View Your Answer
                        </span>
                        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
                          <FiChevronDown size={16} />
                        </motion.div>
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                          >
                            <div className="p-4 pt-3 text-sm text-zinc-300 leading-relaxed italic border-t border-white/[0.08] relative group/copy">
                              &ldquo;{item?.userAnswer || "No answer submitted."}&rdquo;
                              <button
                                onClick={() => handleCopy(item?.userAnswer, index)}
                                className="absolute top-3 right-3 p-1.5 bg-white/10 rounded-lg opacity-0 group-hover/copy:opacity-100 transition-opacity hover:bg-white/20 cursor-pointer"
                                title="Copy answer"
                              >
                                {copiedIndex === index ? (
                                  <FiCheck className="text-[#00D89E]" size={14} />
                                ) : (
                                  <FiCopy className="text-zinc-200" size={14} />
                                )}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="hidden print:block text-sm text-zinc-400 italic">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Your Answer:</p>
                      &ldquo;{item?.userAnswer || "No answer submitted."}&rdquo;
                    </div>
                  </div>

                  {/* Right Side: Metric Bars */}
                  <div className="lg:col-span-4 flex flex-col gap-4 justify-center bg-white/[0.03] p-5 rounded-xl border border-white/10">
                    <MetricBar label="Score" value={item?.feedback?.score} />
                    <MetricBar label="Clarity" value={item?.feedback?.clarity} />
                    <MetricBar label="Relevance" value={item?.feedback?.relevance} />
                    <MetricBar label="Communication" value={item?.feedback?.communication} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MetricBar({ label, value }) {
  const safeValue = value || 0;
  const getColor = (val) => {
    if (val >= 80) return 'bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 shadow-[0_0_12px_rgba(59,130,246,0.45)]';
    if (val >= 60) return 'bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.35)]';
    return 'bg-gradient-to-r from-rose-500 to-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.35)]';
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-zinc-400 font-medium">{label}</span>
        <span className="text-white font-mono-code font-bold">{safeValue}/100</span>
      </div>
      <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${safeValue}%` }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className={`h-full rounded-full ${getColor(safeValue)}`}
        />
      </div>
    </div>
  );
}

export default Step3report;
