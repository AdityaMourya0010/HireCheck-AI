import React, { useState, useEffect } from 'react';
import { motion } from "motion/react";
import Sidebar from '../components/Sidebar';
import { FiSidebar, FiArrowRight, FiActivity } from 'react-icons/fi';
import { GiTwoCoins } from 'react-icons/gi';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../utils/axios';
import { getAllInterview } from '../apis/interview.api';
import Statbox from '../components/interview/Statbox';
import InterviewGraph from '../components/interview/InterviewGraph';

const Dashboard = ({ user, setUser }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalInterviews: 0,
    totalQuestions: 0,
    completed: 0,
    averageScore: 0
  });
  const [technicalData, setTechnicalData] = useState([]);
  const [hrData, setHrData] = useState([]);
  const [technicalCount, setTechnicalCount] = useState(0);
  const [hrCount, setHrCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await getAllInterview();
        if (response) {
          setStats(response.stats);
          setTechnicalData(response.technicalData);
          setHrData(response.hrData);
          setTechnicalCount(response.technicalCount);
          setHrCount(response.hrCount);
        }
      } catch (error) {
        console.error("Error fetching interviews:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await axiosClient.post("/api/auth/logout");

      if (response.data.success) {
        setUser(null);
        navigate("/");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className='relative min-h-screen bg-[#030305] text-white font-sans flex overflow-x-hidden'>
      {/* Ambient Obsidian Grid & Radial Glows */}
      <div className='fixed inset-0 bg-obsidian-grid opacity-70 pointer-events-none' />
      <div className='fixed -top-40 right-1/4 w-[520px] h-[420px] rounded-full bg-blue-600/[0.11] blur-[130px] pointer-events-none' />
      <div className='fixed bottom-0 left-1/3 w-[440px] h-[380px] rounded-full bg-indigo-600/[0.1] blur-[130px] pointer-events-none' />

      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <motion.main
        className={`relative z-10 flex-1 min-h-screen px-4 sm:px-6 md:px-8 py-5 md:py-7 transition-all duration-300 ${
          sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"
        }`}
      >
        <div className='max-w-6xl mx-auto'>
          {/* Top Header */}
          <div className='flex flex-wrap items-center justify-between gap-4 mb-6'>
            <div className='flex items-center gap-3'>
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setMobileOpen(true)}
                aria-label='Open sidebar'
                className='md:hidden w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer'
              >
                <FiSidebar size={17} />
              </motion.button>

              <div>
                <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-1'>
                  <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                  Command Center
                </span>
                <h1 className='text-xl sm:text-2xl font-extrabold tracking-tight text-white'>
                  Welcome back,{" "}
                  <span className='bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent'>
                    {user?.name?.split(" ")[0] || "Candidate"}
                  </span>
                </h1>
              </div>
            </div>

            <div className='flex items-center gap-2.5'>
              <button
                onClick={() => navigate("/pricing")}
                className='inline-flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/25 hover:border-amber-400/50 px-3 py-2 text-xs font-semibold text-amber-300 transition cursor-pointer'
              >
                <GiTwoCoins size={15} className='text-amber-400' />
                <span>{user?.interviewCoin ?? 0} Coins</span>
              </button>

              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/interview")}
                className='inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-4 py-2 text-xs font-bold text-white shadow-[0_0_22px_rgba(59,130,246,0.35)] border border-blue-400/25 transition cursor-pointer'
              >
                New Interview <FiArrowRight size={13} />
              </motion.button>
            </div>
          </div>

          {/* Status Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className='mb-6 rounded-2xl p-[1px] bg-gradient-to-r from-cyan-500/25 via-blue-500/20 to-indigo-500/25'
          >
            <div className='rounded-2xl bg-gradient-to-r from-blue-950/40 via-[#0A0B0D]/90 to-[#050609]/95 backdrop-blur-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
              <div className='flex items-start sm:items-center gap-3'>
                <div className='w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-300 shrink-0'>
                  <FiActivity size={17} />
                </div>
                <div>
                  <div className='flex items-center gap-2 text-[11px] font-medium text-cyan-300'>
                    <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E] animate-pulse' />
                    AI Interview Studio Active
                  </div>
                  <p className='text-xs sm:text-sm text-zinc-300 mt-0.5'>
                    Launch a Technical or HR simulation, score your resume, or compile a custom career roadmap.
                  </p>
                </div>
              </div>

              <button
                onClick={() => navigate("/scorer")}
                className='shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/40 px-3.5 py-2 text-xs font-medium text-white transition cursor-pointer'
              >
                Score Resume <FiArrowRight size={13} className='text-cyan-300' />
              </button>
            </div>
          </motion.div>

          {/* Statboxes Grid */}
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 md:gap-4 mb-8'>
            <Statbox
              label="Total Interviews"
              value={stats?.totalInterviews || 0}
              subHighlight="All Time"
              sub="Interviews Created"
              index={0}
            />
            <Statbox
              label="Questions Solved"
              value={stats?.totalQuestions || 0}
              subHighlight="Answered"
              sub="Across All Sessions"
              index={1}
            />
            <Statbox
              label="Completed"
              value={stats?.completed || 0}
              subHighlight={`${stats?.totalInterviews || 0} Total`}
              sub="Interviews Finished"
              index={2}
            />
            <Statbox
              label="Average Score"
              value={`${Math.round(stats?.averageScore || 0)}/100`}
              subHighlight="Completed Only"
              sub="Overall Performance"
              index={3}
            />
          </div>

          {/* Radar Graphs Section */}
          <div className="mb-6">
            <div className='flex items-center justify-between mb-4'>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Performance Analytics
                </h2>
                <p className='text-xs text-zinc-400'>
                  Skill distribution across Technical and HR rounds
                </p>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[0, 1].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-60 rounded-2xl bg-[#0A0B0D]/80 border border-white/10 p-5 flex items-center justify-center animate-pulse"
                  >
                    <span className="text-xs text-zinc-500">Loading telemetry...</span>
                  </div>
                ))}
              </div>
            ) : (
              <InterviewGraph
                technicalData={technicalData}
                hrData={hrData}
                technicalCount={technicalCount}
                hrCount={hrCount}
              />
            )}
          </div>
        </div>
      </motion.main>
    </div>
  );
};

export default Dashboard;
