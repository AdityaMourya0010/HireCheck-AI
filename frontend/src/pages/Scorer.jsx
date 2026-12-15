import React from 'react'
import { useNavigate } from 'react-router-dom'
import {motion} from "motion/react"
import { FiUploadCloud } from 'react-icons/fi';
import Navbar from '../components/Navbar.scorer'; // Adjust imports as per project structure
import axiosClient from '../utils/axios';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux'
import { setResume } from '../redux/resumeSlice';
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { FiUser } from 'react-icons/fi'; 
import ScoreRing from '../components/ScoreRing'
import { FiCheckCircle, FiAlertCircle, FiZap } from "react-icons/fi";
import { FiTrendingUp } from 'react-icons/fi';
import { use_Coins } from '../apis/user.api';
const Tag = ({ text, color }) => {
  const styles = {
    purple: "bg-purple-50 text-purple-700 border-purple-200",
    red: "bg-red-50 text-red-700 border-red-200",
    green: "bg-green-50 text-green-700 border-green-200",
    yellow: "bg-yellow-50 text-yellow-700 border-yellow-200",
  };

  return (
    <div
      className={`text-[10px] px-1.5 py-1 rounded-md border font-medium ${styles[color]}`}
    >
      {text}
    </div>
  );
};

function Scorer({ user, setUser }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch()
  const { resume } = useSelector((state) => state.resume)

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }
    try {
      setLoading(true);

      try{

        const coinResponse = await use_Coins({coins:10 , action: "resume-scorer"})

        setUser((prev) => ({
          ...prev , interviewCoin: coinResponse?.interviewCoin,
        }))

      } catch(error) {
        setLoading(false)
        alert("Failed to use coins")
        return;
      }
      const formData = new FormData();
      formData.append("resume", file);

      const response = await axiosClient.post("/api/resume/upload", formData);

      dispatch(setResume(response?.data?.data))
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Upload failed");
      setLoading(false);
    }
  };

  if (resume) return (
    <div className='min-h-screen bg-white text-[#0A0A0A]'>
      <Navbar label="Resume Scorer" />

      <section className='max-w-6xl mx-auto px-3 pt-18 sm:pt-20 pb-8 space-y-3.5'>
        {/* Header */}
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <p className='text-[10px] text-black/40 tracking-widest uppercase mb-0.5'>
              Resume Analysis
            </p>
            <h2 className='text-lg font-bold'>
              {resume?.name}
            </h2>
          </div>

          <button
            onClick={() => dispatch(setResume(null))}
            className='text-[10px] sm:text-xs text-black/50 hover:text-[#0A0A0A] border border-black/15 hover:border-black/35 px-2.5 py-1 rounded-lg transition-colors'
          >
            Re-upload
          </button>
        </div>

        <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 flex flex-col items-center gap-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
    >
      <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

      <div className='relative'>
        <ScoreRing score={resume?.score} />
      </div>

      <div className='relative'>
        <p className='text-white/50 text-xs mb-0.5'>Resume Score</p>
        <p className='text-lg sm:text-xl font-bold mb-1.5 text-white'>
          {resume?.score >= 75 ? "Strong" : resume?.score >= 50 ? "Average" : "Needs Work"}
        </p>

        <div className='flex items-center gap-1.5'>
          <FiUser className='text-purple-400 text-xs' />
          <span className='text-xs text-purple-300'>
            {resume?.suggestedRole}
          </span>
        </div>
      </div>
    </motion.div>

    <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
  {/* Strengths Card */}
  <motion.div
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5, delay: 0.05 }}
    className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
  >
    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

    <div className='relative flex items-center gap-1.5 mb-2.5'>
      <FiCheckCircle className='text-green-400' size={14} />
      <span className='text-xs font-semibold text-white'>Strengths</span>
    </div>

    <div className='relative flex flex-wrap gap-1.5'>
      {resume?.strengths?.map((s) => (
        <Tag key={s} text={s} color="green" />
      ))}
    </div>
  </motion.div>

  {/* Weaknesses Card */}
  <motion.div
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5, delay: 0.05 }}
    className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
  >
    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

    <div className='relative flex items-center gap-1.5 mb-2.5'>
      <FiAlertCircle className='text-yellow-400' size={14} />
      <span className='text-xs font-semibold text-white'>Weaknesses</span>
    </div>

    <div className='relative flex flex-wrap gap-1.5'>
      {resume?.weaknesses?.map((s) => (
        <Tag key={s} text={s} color="yellow" />
      ))}
    </div>
  </motion.div>

 {/* Missing Skills */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
      >
        <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />
        
        <div className='relative flex items-center gap-1.5 mb-2.5'>
          <FiZap className='text-red-400' size={14} />
          <span className='text-xs font-semibold text-white'>Missing Skills</span>
        </div>

        <div className='relative flex flex-wrap gap-1.5'>
          {resume?.missingSkills?.map(s => (
            <Tag key={s} text={s} color="red" />
          ))}
        </div>
      </motion.div>

  {/* Recommendations */}
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
    >
      <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />
      
      <div className='relative flex items-center gap-1.5 mb-2.5'>
        <FiTrendingUp className='text-purple-400' size={14} />
        <span className='text-xs font-semibold text-white'>Recommendations</span>
      </div>

      <div className='relative flex flex-wrap gap-1.5'>
        {resume?.recommendations?.map(s => (
          <Tag key={s} text={s} color="purple" />
        ))}
      </div>
    </motion.div>
    </div>
      </section>
    </div>
  );

  // upload section
  return (
    <div className='min-h-screen bg-white text-[#0A0A0A]'>
      <Navbar label="Resume Scorer" />

      <section className='flex min-h-screen items-center justify-center px-3 pt-18 pb-6'>
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className='relative w-full max-w-sm rounded-3xl overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.25)] sm:p-6'
        >
          <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

          <p className='relative text-[10px] text-white/40 tracking-widest uppercase mb-1.5'>
            Step 1 to 2
          </p>

          <h2 className='relative text-white font-semibold text-lg mb-1'>
            Upload Resume
          </h2>
          <p className='relative text-white/45 text-xs mb-4'>
            We'll score it and give you actionable feedback
          </p>

          <label className={`relative flex flex-col items-center justify-center w-full h-40 sm:h-48 rounded-2xl border-2 border-dashed cursor-pointer transition-colors ${
            file
              ? "border-white/40 bg-white/[0.06]"
              : "border-white/15 bg-white/[0.03] hover:border-white/30"
          }`}>
            <FiUploadCloud className={`text-4xl sm:text-5xl mb-2.5 ${
              file ? "text-white" : "text-white/30"
            }`} />
            <p className="text-xs font-medium text-white/80">
              {file ? file.name : "Click or drag PDF here"}
            </p>
            <p className="text-[10px] text-white/35 mt-1">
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
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.97 }}
            onClick={uploadResume}
            disabled={!file || loading}
            className='relative mt-4 w-full h-10 rounded-xl font-semibold text-xs bg-white text-[#0A0A0A] shadow-[0_4px_14px_rgba(255,255,255,0.15)] hover:bg-white/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all'
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </motion.button>


        </motion.div>
      </section>
    </div>
  ); 
}

export default Scorer
