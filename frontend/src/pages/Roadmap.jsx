import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from "motion/react";
import { FiClock, FiChevronDown, FiCheck, FiFileText, FiZap, FiSend, FiX, FiArrowLeft } from 'react-icons/fi';
import { SiRocket } from 'react-icons/si';
import { FaHandPointUp } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { use_Coins } from '../apis/user.api';
import axiosClient from '../utils/axios';
import RoadmapResult from '../components/roadmap/RoadmapResult';

const PACKAGE_OPTIONS = ["10 LPA", "15 LPA", "20 LPA", "30 LPA", "40 LPA"];

function Roadmap({ user, setUser }) {
  const navigate = useNavigate();
  const { resume } = useSelector((state) => state.resume);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [role, setRole] = useState("");
  const [targetPackage, setTargetPackage] = useState(PACKAGE_OPTIONS[2]);
  const [packageOpen, setPackageOpen] = useState(false);
  const [useResume, setUseResume] = useState(false);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const getAllRoadmaps = async () => {
      setHistoryLoading(true);
      try {
        const response = await axiosClient.get("/api/roadmap/all");
        setHistory(response.data.data);
        setHistoryLoading(false);
      } catch (error) {
        console.log(error);
        setHistoryLoading(false);
      }
    };
    getAllRoadmaps();
  }, []);

  const getInterviewById = async (id) => {
    try {
      const response = await axiosClient.get(`/api/roadmap/${id}`);
      setRoadmap(response.data.data);
      setHistoryOpen(false);
    } catch (error) {
      console.log(error);
    }
  };

  const handleGenerate = async () => {
    if (!role.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      try {
        const coinResponse = await use_Coins({ coins: 20, action: "roadmap-builder" });
        setUser((prev) => ({
          ...prev,
          interviewCoin: coinResponse?.interviewCoin,
        }));
      } catch (error) {
        setLoading(false);
        console.error(" Coins API Error:", error);
        alert("Failed to use coins: " + error.message);
        return;
      }

      const response = await axiosClient.post("/api/roadmap/generate", {
        role: role.trim(),
        targetPackage,
        useResume,
        resume,
      });

      setRoadmap(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Failed:", error);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#030305] text-white flex flex-col font-sans overflow-x-hidden">
      {/* Background grid + ambient blue/indigo glows */}
      <div className="fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none" />
      <div className="fixed -top-36 left-1/2 -translate-x-1/2 w-[560px] h-[380px] rounded-full bg-blue-600/[0.12] blur-[130px] pointer-events-none" />
      <div className="fixed bottom-12 right-1/4 w-[420px] h-[360px] rounded-full bg-indigo-600/[0.1] blur-[130px] pointer-events-none" />

      {/* Top Navbar */}
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#030305]/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <FiArrowLeft size={13} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            <div onClick={() => navigate("/dashboard")} className="flex cursor-pointer items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_16px_rgba(59,130,246,0.35)]">
                <FaHandPointUp size={13} className="text-white" />
              </div>
              <span className="text-sm font-extrabold sm:text-base text-white tracking-tight">HireCheck AI</span>
              <span className="hidden sm:inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                Roadmap Builder
              </span>
            </div>
          </div>

          <button
            onClick={() => setHistoryOpen(true)}
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 text-zinc-200 transition px-3 hover:border-blue-400/45 hover:text-white cursor-pointer"
          >
            <FiClock size={14} className="text-cyan-300" />
            <span className="hidden sm:inline text-xs font-medium">History</span>
          </button>
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 pt-8 flex-1 w-full pb-36">
        <AnimatePresence mode="wait">
          {roadmap ? (
            <RoadmapResult roadmap={roadmap} onClear={() => setRoadmap(null)} />
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center px-2 sm:px-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 flex items-center justify-center text-cyan-300 text-3xl mb-5 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                <SiRocket />
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D89E]" />
                Adaptive Career Path
              </span>

              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent mb-2">
                AI Roadmap Generator
              </h3>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-md mb-1">
                Generate a personalised, structured learning roadmap for your target role and compensation tier.
              </p>

              {error && (
                <p className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 px-3 py-1.5 rounded-xl max-w-md">
                  {error}
                </p>
              )}

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-md">
                {["Frontend Dev", "Backend Eng", "ML Engineer"].map((r) => (
                  <motion.button
                    key={r}
                    onClick={() => setRole(r)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className={`text-xs font-medium py-2.5 px-3 rounded-xl backdrop-blur-xl border transition-all cursor-pointer ${
                      role === r
                        ? "bg-blue-500/20 border-blue-400/50 text-cyan-200 shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                        : "bg-[#0A0B0D]/80 border-white/10 text-zinc-300 hover:text-white hover:border-blue-400/40"
                    }`}
                  >
                    {r}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Input Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 pb-4 pt-6 px-3 sm:px-4 bg-gradient-to-t from-[#030305] via-[#030305]/95 to-transparent">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="relative overflow-visible flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded-2xl bg-[#0A0B0D]/90 backdrop-blur-2xl border border-white/15 focus-within:border-blue-400/55 shadow-[0_12px_40px_rgba(0,0,0,0.7)] transition-colors"
          >
            <input
              type="text"
              placeholder="Enter target role (e.g. Backend Developer)"
              onChange={(e) => setRole(e.target.value)}
              value={role}
              className="relative flex-1 min-w-[160px] bg-transparent text-xs sm:text-sm text-white placeholder-zinc-500 outline-none px-3 py-2"
            />

            <div className="relative">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPackageOpen(!packageOpen)}
                className="relative flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border border-white/10 text-zinc-200 hover:text-white hover:border-blue-400/40 transition-all whitespace-nowrap bg-white/5 cursor-pointer"
              >
                {targetPackage}
                <FiChevronDown size={12} className={`transition-transform ${packageOpen ? "rotate-180" : ""}`} />
              </motion.button>

              <AnimatePresence>
                {packageOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-full mb-2 right-0 w-32 rounded-xl overflow-hidden border border-white/10 bg-[#0A0B0D]/95 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.7)] z-20"
                  >
                    {PACKAGE_OPTIONS.map((pkg) => (
                      <button
                        key={pkg}
                        onClick={() => {
                          setTargetPackage(pkg);
                          setPackageOpen(false);
                        }}
                        className={`w-full text-left text-xs px-3 py-2 transition-colors cursor-pointer ${
                          pkg === targetPackage
                            ? "bg-blue-500/20 text-cyan-300 font-semibold"
                            : "text-zinc-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {pkg}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => setUseResume(!useResume)}
              className={`flex items-center text-xs font-medium gap-1.5 px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                useResume
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-white/5 border-white/10 text-zinc-300 hover:text-white"
              }`}
            >
              {useResume ? (
                <><FiCheck size={12} className="text-[#00D89E]" /><span className="hidden sm:inline">Added</span></>
              ) : (
                <><FiFileText size={12} /><span className="hidden sm:inline">Resume</span></>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              disabled={loading || !role.trim()}
              onClick={handleGenerate}
              className="relative flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-blue-400/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ml-auto cursor-pointer"
            >
              {loading ? (
                <><motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="inline-block"><FiZap size={12} /></motion.span><span className="hidden sm:inline">Generating...</span></>
              ) : (
                <><FiSend size={12} /><span className="hidden sm:inline">Generate</span></>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* History Sidebar */}
      <AnimatePresence>
        {historyOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistoryOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-[#090B12]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
                <h2 className="text-base font-bold text-white">Roadmap History</h2>
                <button
                  onClick={() => setHistoryOpen(false)}
                  className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <FiX size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {historyLoading ? (
                  <div className="text-center text-xs text-zinc-500 mt-10">Loading history...</div>
                ) : history.length > 0 ? (
                  history.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => getInterviewById(item._id)}
                      className="p-3.5 bg-white/[0.03] border border-white/10 rounded-xl hover:border-blue-400/45 hover:bg-blue-500/10 cursor-pointer transition-all"
                    >
                      <h3 className="font-semibold text-sm text-white">{item.role}</h3>
                      <p className="text-xs text-zinc-400 mt-1">{item.targetPackage} • {item.level}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-xs text-zinc-500 mt-10">No history found.</div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Roadmap;
