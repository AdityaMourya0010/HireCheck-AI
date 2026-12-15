import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  const [expandedQ, setExpandedQ] = useState(null); // Dropdown state
  const [copiedIndex, setCopiedIndex] = useState(null); // Copy state

  const data = report || {};

  // PDF Export Logic
  const handlePrint = useReactToPrint({
    contentRef: reportRef,
    documentTitle: `HireCheck_Report_${user?.name || 'User'}`,
    onBeforeGetContent: () => setPrinting(true),
    onAfterPrint: () => setPrinting(false),
    pageStyle: `
      @page { size: A4; margin: 0; }
      @media print {
        body { -webkit-print-color-adjust: exact; background-color: #09090B !important; color: white; }
        .no-print { display: none !important; }
        .question-card { page-break-inside: avoid; }
      }
    `
  });

  // Answer Copy Logic
  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-300 font-sans selection:bg-indigo-500/30 overflow-x-hidden relative">
      
      {/* 🌌 Animated Background Grid & Glows */}
      <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-emerald-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

      {/* 🟢 Premium Floating Navbar */}
      <nav className="sticky top-0 z-50 bg-[#09090B]/80 backdrop-blur-xl border-b border-white/[0.05] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigate("/dashboard")} 
            className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors group"
          >
            <FiArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </button>
          
          <button
            onClick={handlePrint}
            disabled={printing}
            className="flex items-center gap-2 bg-white text-black px-5 py-2 rounded-xl text-sm font-bold shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all active:scale-95 disabled:opacity-50"
          >
            <FiDownload size={16} />
            {printing ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-24 relative z-10" ref={reportRef}>
        
        {/* Title Section */}
        <div className="mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-300 mb-4">
              <FiCheckCircle /> AI Verified Assessment
            </div>
            <h1 className="text-4xl sm:text-5xl font-semibold text-white tracking-tight mb-3">
              Performance <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-400 to-zinc-600">Report</span>
            </h1>
            <p className="text-zinc-500 text-sm max-w-xl">
              A comprehensive analysis of your interview session, highlighting your strengths and providing actionable insights for improvement.
            </p>
          </motion.div>
        </div>

        {/* 🚀 Hero Section (Score + Summary) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          
          {/* Score Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
            className="bg-gradient-to-b from-zinc-900 to-[#0A0A0A] border border-white/[0.08] rounded-[2rem] p-8 flex flex-col items-center justify-center relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className="relative w-44 h-44 flex items-center justify-center mb-4">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                <circle 
                  cx="50" cy="50" r="45" fill="none" 
                  stroke="url(#gradient-score)" strokeWidth="8" strokeLinecap="round" 
                  strokeDasharray="283" strokeDashoffset={283 - (283 * (data?.overallScore || 0)) / 100}
                  className="transition-all duration-1000 ease-out drop-shadow-[0_0_12px_rgba(99,102,241,0.8)]"
                />
                <defs>
                  <linearGradient id="gradient-score" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-6xl font-black text-white tracking-tighter drop-shadow-lg">
                  {data?.overallScore || 0}
                </span>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Score</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-white mt-2">
              {data?.overallScore >= 80 ? 'Outstanding Performance' : data?.overallScore >= 60 ? 'Good Effort' : 'Needs Improvement'}
            </p>
          </motion.div>

          {/* Summary Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2 relative bg-[#0A0A0A] border border-white/[0.08] rounded-[2rem] p-8 flex flex-col justify-center"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                <FiCpu size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Executive Summary</h2>
                <p className="text-xs text-zinc-500 mt-0.5">Generated by HireCheck AI Engine</p>
              </div>
            </div>
            <p className="text-zinc-300 leading-relaxed text-[15px]">
              {data?.summary || "No summary available for this interview."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg"><FiActivity size={14} /> Real-time Insights</span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-lg"><FiAward size={14} /> Premium Feedback</span>
            </div>
          </motion.div>
        </div>

        {/* 📊 Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {/* Strengths */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[#0A0A0A] border border-white/[0.05] rounded-3xl p-6 md:p-8 hover:border-emerald-500/30 transition-colors group"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 group-hover:scale-110 transition-transform"><FiTrendingUp size={18} /></div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Key Strengths</h3>
            </div>
            <ul className="space-y-4">
              {data?.strengths?.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-zinc-400">
                  <FiCheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                  <span className="leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Weaknesses */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-[#0A0A0A] border border-white/[0.05] rounded-3xl p-6 md:p-8 hover:border-rose-500/30 transition-colors group"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20 group-hover:scale-110 transition-transform"><FiTrendingDown size={18} /></div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Areas to Improve</h3>
            </div>
            <ul className="space-y-4">
              {data?.weaknesses?.map((w, i) => (
                <li key={i} className="flex gap-3 text-sm text-zinc-400">
                  <FiTarget className="text-rose-500 shrink-0 mt-0.5" size={16} />
                  <span className="leading-relaxed">{w}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Recommendations */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-[#0A0A0A] border border-white/[0.05] rounded-3xl p-6 md:p-8 hover:border-amber-500/30 transition-colors group"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 group-hover:scale-110 transition-transform"><FiAward size={18} /></div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Next Steps</h3>
            </div>
            <ul className="space-y-4">
              {data?.recommendations?.map((r, i) => (
                <li key={i} className="flex gap-3 text-sm text-zinc-400">
                  <span className="text-amber-500 font-bold shrink-0 mt-0.5">{i + 1}.</span>
                  <span className="leading-relaxed">{r}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* 🗂️ Question Breakdown with Collapsible Answers */}
        <div className="mb-8 flex items-center justify-between border-b border-white/[0.05] pb-4">
           <div className="flex items-center gap-3">
             <FiMessageSquare className="text-indigo-400" size={24} />
             <h2 className="text-2xl font-bold text-white tracking-tight">Detailed Breakdown</h2>
           </div>
        </div>

        <div className="space-y-6">
          {data?.questions?.map((item, index) => {
            const isExpanded = expandedQ === index;
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 * index }}
                key={index} 
                className="question-card bg-[#0A0A0A] border border-white/[0.05] rounded-3xl overflow-hidden hover:border-white/[0.1] transition-all"
              >
                {/* Question Header */}
                <div className="p-6 md:p-8">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono text-sm shrink-0">
                      Q{index + 1}
                    </div>
                    <div>
                      <h3 className="text-base md:text-lg font-medium text-white leading-snug">
                        {item?.question || "Question text not available"}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Main Feedback Content */}
                <div className="px-6 md:px-8 pb-6 md:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left Side: AI Feedback & Collapsible Answer */}
                  <div className="lg:col-span-8 space-y-5">
                    
                    {/* AI Feedback Box */}
                    <div className="p-5 rounded-2xl bg-indigo-500/[0.03] border border-indigo-500/10">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <FiCpu size={12}/> AI Feedback
                      </p>
                      <p className="text-sm text-zinc-300 leading-relaxed">
                        {item?.feedback?.feedback || "No detailed feedback available."}
                      </p>
                    </div>

                    {/* 👇 Collapsible User Answer Section */}
                    <div className="border border-white/[0.08] rounded-2xl overflow-hidden bg-black/20 no-print">
                      <button 
                        onClick={() => setExpandedQ(isExpanded ? null : index)}
                        className="w-full flex items-center justify-between p-4 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.02] transition-colors"
                      >
                        <span className="flex items-center gap-2"><FiActivity size={14} /> View Your Answer</span>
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
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                          >
                            <div className="p-4 pt-0 text-sm text-zinc-400 leading-relaxed italic border-t border-white/[0.05] mt-2 relative group/copy">
                              "{item?.userAnswer || "No answer submitted."}"
                              <button 
                                onClick={() => handleCopy(item?.userAnswer, index)}
                                className="absolute top-3 right-3 p-1.5 bg-white/10 rounded-md opacity-0 group-hover/copy:opacity-100 transition-opacity hover:bg-white/20"
                                title="Copy answer"
                              >
                                {copiedIndex === index ? <FiCheck className="text-emerald-400" size={14} /> : <FiCopy className="text-zinc-300" size={14} />}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Fallback for Print (Always visible in PDF) */}
                    <div className="hidden print:block text-sm text-zinc-400 italic">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Your Answer:</p>
                      "{item?.userAnswer || "No answer submitted."}"
                    </div>

                  </div>

                  {/* Right Side: Metric Bars */}
                  <div className="lg:col-span-4 flex flex-col gap-4 justify-center bg-[#111113] p-5 rounded-2xl border border-white/[0.05]">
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

// Premium Gradient Metric Bar
function MetricBar({ label, value }) {
  const safeValue = value || 0;
  const getColor = (val) => {
    if (val >= 80) return 'bg-gradient-to-r from-emerald-500 to-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.4)]';
    if (val >= 60) return 'bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.4)]';
    return 'bg-gradient-to-r from-rose-500 to-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.4)]';
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-zinc-400 font-medium">{label}</span>
        <span className="text-white font-mono font-bold">{safeValue}/100</span>
      </div>
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }} 
          animate={{ width: `${safeValue}%` }} 
          transition={{ duration: 1, delay: 0.5 }}
          className={`h-full rounded-full ${getColor(safeValue)}`}
        />
      </div>
    </div>
  );
}

export default Step3report;