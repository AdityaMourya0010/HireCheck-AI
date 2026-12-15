import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from "motion/react";
import { FiClock, FiChevronDown, FiCheck, FiFileText, FiZap, FiSend, FiX } from 'react-icons/fi';
import { SiRocket } from 'react-icons/si';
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

  // Fetch All History on Load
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

  // 👇 Fetch Single Roadmap (Jab history item pe click hoga)
  const getInterviewById = async (id) => {
    try {
      const response = await axiosClient.get(`/api/roadmap/${id}`);
      setRoadmap(response.data.data);
      setHistoryOpen(false);
    } catch (error) {
      console.log(error);
    }
  };

  // Generate Roadmap
  const handleGenerate = async () => {
    if (!role.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      // Coins deduct karo
      try {
        const coinResponse = await use_Coins({ coins: 20, action: "roadmap-builder" });
        setUser((prev) => ({
          ...prev,
          interviewCoin: coinResponse?.interviewCoin,
        }));
      } catch (error) {
        setLoading(false);
        console.error(" Coins API Error:", error); // 👈 YE LINE ADD KAR
        alert("Failed to use coins: " + error.message); // 👈 Alert me error dikhao
        return;
      }

      // Generate API call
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
    <div className="min-h-screen bg-white text-[#0A0A0A] flex flex-col relative">
      
      {/* Top Navbar */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="sticky top-0 z-20 border-b border-black/8 bg-white/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-3 sm:px-5">
          <div onClick={() => navigate("/dashboard")} className="flex cursor-pointer items-center gap-1.5">
            <span className="text-sm font-extrabold sm:text-base text-[#0A0A0A]">FresherAI</span>
            <span className="hidden rounded bg-black/5 px-1.5 py-0.5 text-[10px] text-black/50 sm:block">Roadmap Builder</span>
          </div>
          <button 
            onClick={() => setHistoryOpen(true)}
            className="flex h-8 items-center justify-center rounded-lg border border-black/15 text-black/60 transition px-2 hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <FiClock />
            <span className="hidden sm:inline ml-1 text-xs">History</span>
          </button>
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-3 sm:px-4 pt-5 sm:pt-6 flex-1 w-full pb-32">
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
              <div className="text-4xl sm:text-5xl mb-4 sm:mb-5">
                <SiRocket />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#0A0A0A] mb-2">AI Roadmap Generator</h3>
              <p className="text-black/45 text-sm max-w-xs sm:max-w-md mb-1">Generate a personalised roadmap for your dream job.</p>
              <p className="text-black/35 text-xs sm:text-sm max-w-xs sm:max-w-md">Choose a role and let AI build a complete learning path.</p>

              {error && <p className="mt-4 text-xs text-red-500 max-w-xs sm:max-w-md">{error}</p>}

              <div className="mt-6 sm:mt-8 grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-xs sm:max-w-sm">
                {["Frontend Dev", "Backend Eng", "ML Engineer"].map((r) => (
                  <motion.button
                    key={r}
                    onClick={() => setRole(r)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="relative overflow-hidden text-xs py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl bg-[#000000]/90 backdrop-blur-2xl border border-white/10 text-white/55 hover:text-white hover:border-white/25 shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-all"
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
      <div className="fixed bottom-0 left-0 right-0 z-30 pb-3 sm:pb-4 pt-3 px-3 sm:px-4 bg-gradient-to-t from-white via-white/95 to-transparent">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative overflow-visible flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-xl sm:rounded-2xl bg-[#000000]/90 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.25)]"
          >
            <input
              type="text"
              placeholder="Backend Developer"
              onChange={(e) => setRole(e.target.value)}
              value={role}
              className="relative flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder-white/30 outline-none px-2 py-1.5"
            />
            
            <div className="relative">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPackageOpen(!packageOpen)}
                className="relative flex items-center gap-1 text-xs px-2.5 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white/90 hover:border-white/20 transition-all whitespace-nowrap bg-white/5"
              >
                {targetPackage}
                <FiChevronDown size={11} className={`transition-transform ${packageOpen ? "rotate-180" : ""}`} />
              </motion.button>

              <AnimatePresence>
                {packageOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-full mb-2 right-0 w-28 rounded-xl overflow-hidden border border-white/10 bg-[#0A0A0A] shadow-[0_8px_24px_rgba(0,0,0,0.35)] z-10"
                  >
                    {PACKAGE_OPTIONS.map((pkg) => (
                      <button
                        key={pkg}
                        onClick={() => {
                          setTargetPackage(pkg);
                          setPackageOpen(false);
                        }}
                        className={`w-full text-left text-xs px-3 py-2 transition-colors ${
                          pkg === targetPackage ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white/90"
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
              className={`flex items-center text-xs gap-1 px-2 py-2 rounded-xl transition-colors ${
                useResume ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-white/60"
              }`}
            >
              {useResume ? (
                <><FiCheck size={12} /><span className="hidden sm:inline">Added</span></>
              ) : (
                <><FiFileText size={12} /><span className="hidden sm:inline">Resume</span></>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              disabled={loading || !role.trim()}
              onClick={handleGenerate}
              className="relative flex items-center gap-1.5 text-xs px-3 sm:px-4 py-2 rounded-xl font-semibold text-[#0A0A0A] bg-white hover:bg-white/90 shadow-[0_2px_10px_rgba(255,255,255,0.12)] transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ml-auto"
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
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-white shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-black/5">
                <h2 className="text-lg font-bold">Your History</h2>
                <button onClick={() => setHistoryOpen(false)} className="p-2 rounded-full hover:bg-black/5">
                  <FiX size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {historyLoading ? (
                  <div className="text-center text-sm text-black/50 mt-10">Loading history...</div>
                ) : history.length > 0 ? (
                  history.map((item) => (
                    <div 
                      key={item._id} 
                      onClick={() => getInterviewById(item._id)} // 👈 Click event lagaya
                      className="p-3 border border-black/10 rounded-xl hover:bg-black/5 cursor-pointer transition-colors"
                    >
                      <h3 className="font-semibold text-sm text-[#0A0A0A]">{item.role}</h3>
                      <p className="text-xs text-black/50 mt-1">{item.targetPackage} • {item.level}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-black/50 mt-10">No history found.</div>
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