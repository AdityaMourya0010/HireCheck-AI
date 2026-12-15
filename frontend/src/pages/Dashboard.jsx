import React, { useState, useEffect } from 'react';
import { motion } from "motion/react";
import Sidebar from '../components/Sidebar';
import { FiSidebar } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../utils/axios';
import { getAllInterview } from '../apis/interview.api';

// Naye Components Import kiye
import Statbox from '../components/interview/Statbox';
import InterviewGraph from '../components/interview/InterviewGraph';


const Dashboard = ({ user, setUser }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  // --- Naya State Data ke liye ---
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

  // --- Naya useEffect Data Fetch karne ke liye ---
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
    <div className='bg-white min-h-screen text-[#0A0A0A] font-sans flex'>
      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <motion.main className={`flex-1 min-h-screen px-3 sm:px-4 md:px-6 py-4 md:py-6 transition-all duration-300 ${sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"}`}>
        
        {/* Top Area (Tumhara Purana Code) */}
        <div className='flex items-center justify-between mb-5 md:mb-6'>
          <div className='flex items-center gap-2.5'>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMobileOpen(true)}
              className='md:hidden text-black/40 hover:text-[#0A0A0A] transition-colors'
            >
              <FiSidebar size={17} />
            </motion.button>

            <motion.div>
              <p className='text-black/40 text-[11px] md:text-xs font-medium mb-0.5'>Overview</p>
              <h2 className='text-lg md:text-xl font-bold text-[#0A0A0A]'>
                Hello, {user?.name?.split(" ")[0]} 👋
              </h2>
            </motion.div>
          </div>
        </div>

        {/* --- NAYA UI SECTION START --- */}
        
        {/* 1. Statboxes Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-8'>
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
            sub="Across All Interviews" 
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
            sub="Average Performance" 
            index={3} 
          />
        </div>

        {/* 2. Radar Graphs Section */}
        <div className="mb-6">
          <h3 className="text-lg font-bold mb-4">Performance Analytics</h3>
          {loading ? (
             <div className="h-48 flex items-center justify-center text-gray-400">Loading graphs...</div>
          ) : (
            <InterviewGraph 
              technicalData={technicalData} 
              hrData={hrData} 
              technicalCount={technicalCount} 
              hrCount={hrCount} 
            />
          )}
        </div>
        
        {/* --- NAYA UI SECTION END --- */}

      </motion.main>
    </div>
  );
};

export default Dashboard;