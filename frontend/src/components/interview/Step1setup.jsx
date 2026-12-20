import React, { useState } from 'react';
import { motion } from "motion/react";
import {
  FiArrowLeft,
  FiBriefcase,
  FiCheck,
  FiCheckCircle,
  FiFileText,
  FiUploadCloud,
  FiArrowRight,
} from 'react-icons/fi';
import { GiTwoCoins } from 'react-icons/gi';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { use_Coins } from '../../apis/user.api';
import { setResume } from '../../redux/resumeSlice';
import { startInterview } from '../../apis/interview.api';
import axiosClient from '../../utils/axios';

function Step1setup({ user, setUser }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { resume } = useSelector((state) => state.resume);

  const [role, setRole] = useState("");
  const [type, setType] = useState("technical");
  const [useResume, setUseResume] = useState(!!resume);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }
    try {
      setUploading(true);

      try {
        const coinResponse = await use_Coins({ coins: 10, action: "resume-scorer" });

        setUser((prev) => ({
          ...prev,
          interviewCoin: coinResponse?.interviewCoin,
        }));
      } catch (error) {
        setUploading(false);
        return;
      }
      const formData = new FormData();
      formData.append("resume", file);

      const response = await axiosClient.post("/api/resume/upload", formData);

      dispatch(setResume(response?.data?.data));
      setUploading(false);
    } catch (error) {
      console.log(error);
      alert("Upload failed");
      setUploading(false);
    }
  };

  const start = async () => {
    setStarting(true);
    try {
        const response = await startInterview({ role, type, useResume, resume });

        if (response?.interviewId) {
            if (response?.interviewCoin !== undefined) {
                setUser((prev) => ({
                    ...prev,
                    interviewCoin: response.interviewCoin,
                }));
            }
            navigate(`/interview/${response.interviewId}`);
        }
        setStarting(false);
    } catch (error) {
        console.log(error);
        alert(error?.response?.data?.message || "Failed to start interview");
        setStarting(false);
    }
};

  return (
    <div className='relative min-h-screen bg-[#030305] text-white flex items-center justify-center p-4 sm:p-6 font-sans overflow-x-hidden'>
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed -top-36 left-1/3 w-[520px] h-[420px] rounded-full bg-blue-600/[0.13] blur-[130px] pointer-events-none' />
      <div className='fixed bottom-0 right-1/4 w-[440px] h-[380px] rounded-full bg-indigo-600/[0.12] blur-[130px] pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className='relative z-10 w-full max-w-5xl rounded-2xl sm:rounded-3xl p-[1px] bg-gradient-to-br from-cyan-500/25 via-blue-500/20 to-indigo-500/25 shadow-[0_24px_80px_rgba(0,0,0,0.75)]'
      >
        <div className='bg-[#0A0B0D]/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl overflow-hidden grid lg:grid-cols-[40%_60%]'>
          {/* Left Panel */}
          <div className='p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-between gap-6 bg-gradient-to-b from-blue-950/20 to-transparent'>
            <div>
              <button
                onClick={() => navigate("/dashboard")}
                className='inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 px-3 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer'
              >
                <FiArrowLeft size={13} />
                <span>Back to Dashboard</span>
              </button>

              <div className='mt-6'>
                <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-3'>
                  <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                  Interview Studio
                </span>
                <h2 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug'>
                  Welcome back, <br />
                  <span className='bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent'>
                    {user?.name || "Candidate"}
                  </span>
                </h2>
                <p className='mt-2.5 text-xs sm:text-sm leading-6 text-zinc-400'>
                  Practice realistic AI interviews, receive instant telemetry feedback, and sharpen your responses before the real round.
                </p>
              </div>
            </div>

            <div className='space-y-2.5'>
              {[
                "Personalized AI Questions",
                "Resume-Aware Context",
                "Detailed Performance Report",
                "Voice & Live Code Simulation"
              ].map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ x: 4 }}
                  className='flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3'
                >
                  <div className='w-7 h-7 shrink-0 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center'>
                    <FiCheck className='text-[#00D89E]' size={13} />
                  </div>
                  <span className='text-xs sm:text-sm text-zinc-200'>{item}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Panel */}
          <div className='p-6 sm:p-8 flex flex-col'>
            <div className='flex items-start justify-between gap-3'>
              <div>
                <h2 className='text-lg sm:text-xl font-bold text-white'>
                  Configure Interview
                </h2>
                <p className='mt-1 text-xs text-zinc-400'>
                  Set your target role, round type, and optional resume context.
                </p>
              </div>
              <span className='inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 text-[11px] font-semibold text-amber-300 shrink-0'>
                <GiTwoCoins size={12} className='text-amber-400' /> 50 Coins
              </span>
            </div>

            <div className='mt-6 flex-1 space-y-4 overflow-y-auto'>
              {/* Target Role */}
              <div>
                <label className='text-[11px] font-semibold uppercase tracking-wider text-zinc-400'>
                  Target Role
                </label>
                <div className='mt-1.5 relative'>
                  <FiBriefcase
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                    size={15}
                  />
                  <input
                    type="text"
                    onChange={(e) => setRole(e.target.value)}
                    value={role}
                    placeholder='e.g. Backend Developer'
                    className='w-full h-11 rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 focus:bg-white/[0.07] transition'
                  />
                </div>
              </div>

              {/* Interview Type */}
              <div>
                <label className='text-[11px] font-semibold uppercase tracking-wider text-zinc-400'>
                  Interview Type
                </label>
                <div className='mt-1.5 flex rounded-xl bg-white/5 p-1 border border-white/10 gap-1'>
                  {["technical", "hr"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setType(item)}
                      className={`flex-1 h-9 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-all cursor-pointer ${
                        type === item
                          ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_16px_rgba(59,130,246,0.35)]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Use Resume Toggle */}
              <div className='rounded-xl border border-white/10 bg-white/[0.04] p-4'>
                <div className='flex items-center justify-between gap-4'>
                  <div>
                    <h3 className='text-sm font-semibold text-white'>Use Resume</h3>
                    <p className='mt-0.5 text-xs text-zinc-400'>
                      AI will personalize questions using your uploaded resume.
                    </p>
                  </div>
                  <button
                    onClick={() => setUseResume(!useResume)}
                    aria-label='Toggle use resume'
                    className={`relative shrink-0 w-12 h-7 rounded-full transition-colors cursor-pointer ${
                      useResume
                        ? "bg-gradient-to-r from-blue-500 to-indigo-600"
                        : "bg-zinc-700"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${
                        useResume ? "left-5.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Resume Status */}
              {resume && useResume && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4'
                >
                  <div className='flex items-center gap-3'>
                    <div className='w-9 h-9 shrink-0 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center'>
                      <FiFileText size={16} className='text-[#00D89E]' />
                    </div>
                    <div className='flex-1 min-w-0'>
                      <h4 className='text-sm font-semibold text-white'>
                        Resume Ready{" "}
                        <span className='text-xs text-emerald-300 font-normal'>
                          ({resume?.suggestedRole})
                        </span>
                      </h4>
                      <p className='text-xs text-zinc-400'>
                        Resume context attached successfully.
                      </p>
                    </div>
                    <FiCheckCircle size={18} className='text-[#00D89E] shrink-0' />
                  </div>
                </motion.div>
              )}

              {/* Upload Section */}
              {useResume && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='rounded-xl border-2 border-dashed border-white/15 hover:border-blue-400/45 bg-white/[0.03] p-5 transition-colors'
                >
                  <label className='cursor-pointer flex flex-col items-center'>
                    <div className='w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 text-cyan-300 flex items-center justify-center'>
                      <FiUploadCloud size={20} />
                    </div>
                    <h3 className='mt-3 text-sm font-semibold text-white'>
                      Upload Resume PDF
                    </h3>
                    <p className='mt-1 text-xs text-zinc-400 text-center max-w-sm'>
                      {resume
                        ? "Resume detected. Upload a new resume anytime to refresh your interview questions."
                        : "Upload your resume to generate personalized interview questions."}
                    </p>
                    <input
                      type="file"
                      className='hidden'
                      accept='.pdf'
                      onChange={(e) => {
                        if (e.target.files[0]) setFile(e.target.files[0]);
                      }}
                    />
                  </label>

                  {file && (
                    <div className='mt-4'>
                      <div className='rounded-xl bg-white/5 border border-white/10 p-2.5'>
                        <p className='text-xs text-zinc-200 truncate'>
                          {file.name}
                        </p>
                      </div>

                      <button
                        onClick={uploadResume}
                        disabled={uploading}
                        className='mt-3 w-full h-10 rounded-xl bg-white/10 border border-white/15 hover:border-blue-400/45 text-white text-xs sm:text-sm font-semibold transition disabled:opacity-60 cursor-pointer'
                      >
                        {uploading ? "Uploading..." : "Upload Resume (10 Coins)"}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <motion.button
              whileHover={{ scale: !role || starting || (useResume && !resume) ? 1 : 1.01 }}
              whileTap={{ scale: !role || starting || (useResume && !resume) ? 1 : 0.98 }}
              disabled={!role || starting || (useResume && !resume)}
              onClick={start}
              className='mt-6 h-12 w-full rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(59,130,246,0.38)] border border-blue-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer'
            >
              {starting ? (
                "Starting Interview..."
              ) : (
                <>
                  Start Interview <FiArrowRight size={15} />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Step1setup;
