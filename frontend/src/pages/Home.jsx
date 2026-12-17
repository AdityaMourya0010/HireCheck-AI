import React, { useState } from 'react';
import { motion } from "motion/react";
import { FaHandPointUp } from "react-icons/fa";
import {
  FiMic,
  FiFileText,
  FiBarChart2,
  FiMap,
  FiArrowRight,
  FiCheckCircle,
  FiCpu,
  FiCode,
  FiTerminal,
  FiShield,
  FiActivity,
} from "react-icons/fi";
import { GiTwoCoins } from "react-icons/gi";
import LoginModel from '../components/LoginModel';

const AGENTS = [
  {
    icon: <FiFileText size={18} />,
    tag: "ATS Engine",
    title: "Resume Agent",
    desc: "Build ATS-optimized resumes and get instant 0–100 scoring with missing keyword diagnostics.",
    accent: "text-cyan-300 bg-cyan-500/10 border-cyan-500/25",
  },
  {
    icon: <FiMic size={18} />,
    tag: "Voice & Code",
    title: "Interview Agent",
    desc: "Run realistic HR, Technical, and live coding simulations tailored to your target role.",
    accent: "text-blue-400 bg-blue-500/10 border-blue-500/25",
  },
  {
    icon: <FiBarChart2 size={18} />,
    tag: "Deep Telemetry",
    title: "Feedback Agent",
    desc: "Receive granular answer breakdowns, radar skill telemetry, and actionable fixes.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/25",
  },
  {
    icon: <FiMap size={18} />,
    tag: "Adaptive Path",
    title: "Roadmap Agent",
    desc: "Generate structured week-by-week learning roadmaps aligned to your skill gaps.",
    accent: "text-sky-300 bg-sky-500/10 border-sky-500/25",
  },
];

const PIPELINE_AGENTS = [
  {
    name: "resume.agent",
    status: "ATS Score 91/100 · Verified",
    progress: 91,
    barClass: "from-cyan-400 via-blue-500 to-indigo-500",
    delay: 0.45,
  },
  {
    name: "interview.agent",
    status: "Technical + Live Code Active",
    progress: 78,
    barClass: "from-blue-400 via-indigo-500 to-violet-500",
    delay: 0.6,
  },
  {
    name: "roadmap.agent",
    status: "Compiling 4-Week Sprint Plan",
    progress: 86,
    barClass: "from-cyan-300 via-sky-500 to-blue-600",
    delay: 0.75,
  },
];

const PIPELINE_LINES = [
  { num: "01", text: "import { resume, interview, roadmap } from '@hirecheck/agents';", cls: "text-zinc-400" },
  { num: "02", text: "", cls: "" },
  { num: "03", text: "const profile = await resume.agent.score({ atsMode: 'strict' });", cls: "text-cyan-300" },
  { num: "04", text: "// → score: 91/100 · gaps: ['Distributed Cache', 'System Design']", cls: "text-zinc-500" },
  { num: "05", text: "", cls: "" },
  { num: "06", text: "const session = await interview.agent.simulate({", cls: "text-blue-300" },
  { num: "07", text: "  role: profile.suggestedRole,", cls: "text-indigo-200" },
  { num: "08", text: "  rounds: ['technical', 'live-coding', 'hr'],", cls: "text-indigo-200" },
  { num: "09", text: "});", cls: "text-blue-300" },
  { num: "10", text: "", cls: "" },
  { num: "11", text: "export default await roadmap.agent.compile(session.telemetry);", cls: "text-sky-300" },
];

const TELEMETRY_METRICS = [
  { label: "System Architecture", value: 92, bar: "from-cyan-400 to-blue-500" },
  { label: "Problem Solving", value: 87, bar: "from-blue-400 to-indigo-500" },
  { label: "Communication Clarity", value: 90, bar: "from-indigo-400 to-cyan-400" },
];

const heroContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const Home = ({ setUser }) => {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className='relative min-h-screen bg-[#030305] text-white font-sans overflow-x-hidden'>
      {/* Fine Grid + Dot Textures */}
      <div className='fixed inset-0 bg-obsidian-grid opacity-80 pointer-events-none' />
      <div className='fixed inset-0 bg-obsidian-dots opacity-35 pointer-events-none' />

      {/* Slow Floating / Breathing Aurora Blobs */}
      <motion.div
        animate={{ x: [0, 35, -20, 0], y: [0, -25, 18, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className='fixed -top-44 left-1/2 -translate-x-1/2 w-[820px] h-[520px] rounded-full bg-blue-600/[0.14] blur-[130px] pointer-events-none'
      />
      <motion.div
        animate={{ x: [0, -30, 20, 0], y: [0, 30, -15, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className='fixed top-[28%] -left-44 w-[520px] h-[520px] rounded-full bg-indigo-600/[0.13] blur-[135px] pointer-events-none'
      />
      <motion.div
        animate={{ x: [0, 28, -24, 0], y: [0, -28, 20, 0], scale: [1, 0.94, 1.08, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className='fixed bottom-[-120px] -right-36 w-[540px] h-[540px] rounded-full bg-cyan-500/[0.11] blur-[135px] pointer-events-none'
      />
      <div className='fixed top-[58%] right-[12%] w-[260px] h-[260px] rounded-full bg-[#00D89E]/[0.03] blur-[120px] pointer-events-none' />

      {/* Sticky Glass Navbar */}
      <motion.nav
        initial={{ y: -48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className='fixed top-0 left-0 right-0 z-50 h-14 flex items-center px-4 sm:px-8 bg-[#030305]/75 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
      >
        <div className='max-w-6xl w-full mx-auto flex items-center justify-between'>
          <a href='#top' className='flex items-center gap-2.5 group'>
            <div className='w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-transform group-hover:scale-105'>
              <FaHandPointUp size={15} className='text-white' />
            </div>
            <div className='flex items-center gap-2'>
              <span className='font-extrabold text-base tracking-tight text-white'>
                HireCheck AI
              </span>
              <span className='hidden sm:inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                AI OS
              </span>
            </div>
          </a>

          <div className='hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400'>
            <a href='#platform' className='hover:text-cyan-300 transition-colors'>Platform</a>
            <a href='#agents' className='hover:text-cyan-300 transition-colors'>AI Agents</a>
            <a href='#workflow' className='hover:text-cyan-300 transition-colors'>Workflow</a>
          </div>

          <div className='flex items-center gap-2.5'>
            <motion.button
              onClick={() => setShowLogin(true)}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className='px-3.5 py-1.5 text-xs font-medium bg-white/[0.04] border border-white/10 hover:border-blue-400/50 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] text-zinc-200 hover:text-white rounded-xl transition cursor-pointer'
            >
              Log In
            </motion.button>
            <motion.button
              onClick={() => setShowLogin(true)}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className='hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white rounded-xl shadow-[0_0_22px_rgba(59,130,246,0.4)] transition cursor-pointer'
            >
              Start Free <FiArrowRight size={13} />
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* HERO SECTION */}
      <section id='top' className='relative pt-28 sm:pt-32 pb-16 px-4 sm:px-6 z-10'>
        <motion.div
          variants={heroContainer}
          initial='hidden'
          animate='show'
          className='max-w-5xl mx-auto text-center'
        >
          {/* Pill Badge */}
          <motion.div
            variants={heroItem}
            className='inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-6 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
          >
            <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E] shadow-[0_0_8px_#00D89E] animate-pulse' />
            Multi-Agent Interview Platform
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={heroItem}
            className='text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.08] tracking-tight mb-5'
          >
            <span className='text-white'>Job Interviews</span>
            <br />
            <span className='text-white'>Don&apos;t </span>
            <span className='bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_32%,#3b82f6_68%,#6366f1_100%)] bg-clip-text text-transparent'>
              Have to Suck Anymore.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            variants={heroItem}
            className='text-zinc-400 text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8'
          >
            HireCheck AI orchestrates specialized AI agents to score your resume, simulate real technical &amp; HR interviews, and compile an adaptive career roadmap.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={heroItem}
            className='flex flex-col sm:flex-row items-center justify-center gap-3 mb-9'
          >
            <motion.button
              onClick={() => setShowLogin(true)}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className='w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold rounded-xl shadow-[0_0_30px_rgba(59,130,246,0.45)] hover:shadow-[0_0_38px_rgba(99,102,241,0.55)] border border-blue-400/30 transition-all cursor-pointer'
            >
              Get Started For Free <FiArrowRight size={15} />
            </motion.button>

            <motion.a
              href='#platform'
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className='w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm bg-white/[0.04] border border-white/10 hover:border-cyan-400/45 hover:shadow-[0_0_24px_rgba(34,211,238,0.18)] text-white font-medium rounded-xl transition-all'
            >
              <FiTerminal size={14} className='text-cyan-300' />
              Explore Architecture
            </motion.a>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            variants={heroItem}
            className='flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-zinc-400 mb-12'
          >
            {[
              "ATS Resume Scoring",
              "Voice & Live Code Rounds",
              "Radar Skill Analytics",
              "Personalized AI Roadmaps",
            ].map((item) => (
              <span key={item} className='inline-flex items-center gap-1.5'>
                <FiCheckCircle size={12} className='text-[#00D89E]' />
                {item}
              </span>
            ))}
          </motion.div>

          {/* Floating Glassmorphic Code-Window / AI Agent Pipeline Preview Card Below Hero */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.38, ease: "easeOut" }}
            className='relative max-w-4xl mx-auto text-left mb-10'
          >
            <div className='absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-500/25 via-blue-600/25 to-indigo-600/25 blur-2xl opacity-75 pointer-events-none' />

            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className='relative rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-indigo-500/35 shadow-[0_28px_80px_rgba(0,0,0,0.8)]'
            >
              <div className='rounded-2xl bg-[#06070B]/95 backdrop-blur-2xl overflow-hidden'>
                {/* Window Header (clean icon + filename, no traffic light dots) */}
                <div className='flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]'>
                  <div className='flex items-center gap-2'>
                    <div className='w-6 h-6 rounded-md bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-300'>
                      <FiTerminal size={12} />
                    </div>
                    <span className='text-[11px] font-mono-code text-zinc-300'>
                      agent-pipeline.runtime.ts
                    </span>
                  </div>
                  <span className='inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 px-2.5 py-0.5 text-[10px] font-medium text-cyan-300'>
                    <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E] animate-pulse' />
                    Streaming
                  </span>
                </div>

                {/* Split Interior: Pipeline Progress + Live Code */}
                <div className='grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]'>
                  {/* Agent Telemetry Bars */}
                  <div className='md:col-span-5 p-5 space-y-4 bg-gradient-to-b from-blue-950/20 to-transparent'>
                    <div className='flex items-center justify-between'>
                      <span className='text-[11px] font-semibold uppercase tracking-wider text-zinc-400'>
                        Active Pipeline
                      </span>
                      <span className='text-[10px] font-mono-code text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2 py-0.5 rounded-full'>
                        3 Agents
                      </span>
                    </div>

                    <div className='space-y-3.5'>
                      {PIPELINE_AGENTS.map((agent) => (
                        <div
                          key={agent.name}
                          className='rounded-xl bg-white/[0.03] border border-white/[0.07] p-3'
                        >
                          <div className='flex items-center justify-between mb-1.5'>
                            <div className='flex items-center gap-2'>
                              <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                              <span className='font-mono-code text-xs font-semibold text-white'>
                                {agent.name}
                              </span>
                            </div>
                            <span className='font-mono-code text-[11px] text-cyan-300'>
                              {agent.progress}%
                            </span>
                          </div>
                          <div className='h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden mb-1.5'>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${agent.progress}%` }}
                              transition={{ duration: 1.1, delay: agent.delay, ease: "easeOut" }}
                              className={`h-full rounded-full bg-gradient-to-r ${agent.barClass} shadow-[0_0_12px_rgba(59,130,246,0.5)]`}
                            />
                          </div>
                          <p className='text-[10px] text-zinc-400'>{agent.status}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Monospace Code Stream */}
                  <div className='md:col-span-7 p-5 bg-[#040509] font-mono-code text-[11px] sm:text-xs leading-6 overflow-x-auto flex flex-col justify-between'>
                    <div>
                      {PIPELINE_LINES.map((line) => (
                        <div key={line.num} className='flex gap-4 whitespace-pre'>
                          <span className='text-zinc-600 select-none w-5 shrink-0 text-right'>
                            {line.num}
                          </span>
                          <span className={line.cls}>{line.text || " "}</span>
                        </div>
                      ))}
                    </div>

                    <div className='mt-4 pt-3 border-t border-white/[0.06] flex items-center gap-2 text-[11px] text-zinc-400'>
                      <span className='text-cyan-400'>❯</span>
                      <span>hirecheck run --profile=fullstack --ready</span>
                      <span className='inline-block w-2 h-4 bg-cyan-400 animate-cursor-blink' />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* BENTO PLATFORM SHOWCASE */}
      <section id='platform' className='relative py-16 px-4 sm:px-6 z-10'>
        <div className='max-w-6xl mx-auto'>
          <div className='flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10'>
            <div>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-3'>
                <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                Autonomous Workspace
              </span>
              <h2 className='text-2xl sm:text-4xl font-extrabold tracking-tight bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent'>
                Engineered Like Developer Infrastructure
              </h2>
            </div>
            <p className='text-zinc-400 text-xs sm:text-sm max-w-md leading-relaxed'>
              Every stage passes structured context forward—turning your raw PDF into targeted interview prompts and a concrete upskilling plan.
            </p>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-12 gap-4'>
            {/* Featured Pure Tailwind/SVG Candidate Telemetry Card (Zero Screenshots / Hardcoded Names) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              whileHover={{ y: -4 }}
              className='lg:col-span-7 rounded-2xl p-[1px] bg-gradient-to-br from-cyan-500/35 via-blue-500/20 to-indigo-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.65)] hover:shadow-[0_0_40px_rgba(59,130,246,0.2)] transition-all'
            >
              <div className='h-full rounded-2xl bg-[#070910]/95 backdrop-blur-xl p-5 sm:p-6 flex flex-col justify-between'>
                <div className='flex flex-wrap items-center justify-between gap-3 mb-5'>
                  <div>
                    <div className='flex items-center gap-2 text-xs font-semibold text-cyan-300 mb-1'>
                      <FiCpu size={14} />
                      <span>Command Center</span>
                    </div>
                    <h3 className='text-lg sm:text-xl font-bold text-white tracking-tight'>
                      Candidate Telemetry &amp; Radar Analytics
                    </h3>
                  </div>
                  <span className='inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 px-2.5 py-1 text-[10px] font-mono-code text-cyan-300'>
                    <FiActivity size={11} className='text-[#00D89E]' />
                    Live Session
                  </span>
                </div>

                {/* Pure SVG + Tailwind Dark-Glass Telemetry Mockup */}
                <div className='rounded-xl bg-[#04060B] border border-white/10 p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'>
                  {/* Top Bar */}
                  <div className='flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/[0.07]'>
                    <div className='flex items-center gap-2.5'>
                      <div className='w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 border border-blue-400/30 flex items-center justify-center text-cyan-300 text-xs font-bold'>
                        CT
                      </div>
                      <div>
                        <p className='text-xs font-semibold text-white'>Candidate Telemetry</p>
                        <p className='text-[10px] text-zinc-500'>Multi-Round Benchmark</p>
                      </div>
                    </div>
                    <span className='rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1 text-[10px] font-mono-code text-blue-300'>
                      Role: Full-Stack Engineer
                    </span>
                  </div>

                  {/* Mini Stat Chips */}
                  <div className='grid grid-cols-3 gap-2.5 mb-5'>
                    {[
                      { label: "Avg Score", value: "89%", accent: "text-cyan-300" },
                      { label: "Interviews", value: "14", accent: "text-blue-300" },
                      { label: "ATS Match", value: "92%", accent: "text-indigo-300" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className='rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5'
                      >
                        <p className='text-[10px] uppercase tracking-wider text-zinc-500'>
                          {stat.label}
                        </p>
                        <p className={`text-base sm:text-lg font-extrabold tracking-tight mt-0.5 ${stat.accent}`}>
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* SVG Radar + Live Skill Bars */}
                  <div className='grid grid-cols-1 sm:grid-cols-12 gap-4 items-center'>
                    {/* Custom SVG Radar Chart */}
                    <div className='sm:col-span-5 flex flex-col items-center justify-center rounded-xl bg-white/[0.02] border border-white/[0.06] p-3'>
                      <svg viewBox='0 0 220 200' className='w-full max-w-[190px] h-auto overflow-visible'>
                        <defs>
                          <linearGradient id='telemetryRadarFill' x1='0%' y1='0%' x2='100%' y2='100%'>
                            <stop offset='0%' stopColor='#22d3ee' stopOpacity='0.42' />
                            <stop offset='55%' stopColor='#3b82f6' stopOpacity='0.28' />
                            <stop offset='100%' stopColor='#6366f1' stopOpacity='0.38' />
                          </linearGradient>
                          <linearGradient id='telemetryRadarStroke' x1='0%' y1='0%' x2='100%' y2='100%'>
                            <stop offset='0%' stopColor='#22d3ee' />
                            <stop offset='100%' stopColor='#6366f1' />
                          </linearGradient>
                        </defs>

                        {/* Concentric Pentagon Web Rings */}
                        {[70, 50, 30].map((r) => {
                          const pts = [0, 1, 2, 3, 4]
                            .map((idx) => {
                              const angle = (Math.PI * 2 * idx) / 5 - Math.PI / 2;
                              return `${110 + r * Math.cos(angle)},${102 + r * Math.sin(angle)}`;
                            })
                            .join(" ");
                          return (
                            <polygon
                              key={r}
                              points={pts}
                              fill='none'
                              stroke='rgba(255,255,255,0.08)'
                              strokeWidth='1'
                            />
                          );
                        })}

                        {/* Axes Spokes */}
                        {[0, 1, 2, 3, 4].map((idx) => {
                          const angle = (Math.PI * 2 * idx) / 5 - Math.PI / 2;
                          return (
                            <line
                              key={idx}
                              x1='110'
                              y1='102'
                              x2={110 + 70 * Math.cos(angle)}
                              y2={102 + 70 * Math.sin(angle)}
                              stroke='rgba(255,255,255,0.07)'
                              strokeWidth='1'
                            />
                          );
                        })}

                        {/* Animated Data Polygon */}
                        <motion.polygon
                          initial={{ opacity: 0, scale: 0.7 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          style={{ transformOrigin: "110px 102px" }}
                          points='110,38 172,82 152,155 72,149 52,83'
                          fill='url(#telemetryRadarFill)'
                          stroke='url(#telemetryRadarStroke)'
                          strokeWidth='2'
                        />

                        {/* Vertex Nodes */}
                        {[
                          [110, 38],
                          [172, 82],
                          [152, 155],
                          [72, 149],
                          [52, 83],
                        ].map(([cx, cy], idx) => (
                          <circle
                            key={idx}
                            cx={cx}
                            cy={cy}
                            r='3.2'
                            fill='#22d3ee'
                            stroke='#04060B'
                            strokeWidth='1.5'
                          />
                        ))}

                        {/* Axis Labels */}
                        <text x='110' y='20' textAnchor='middle' fill='#94a3b8' fontSize='9' fontWeight='600'>DSA</text>
                        <text x='190' y='80' textAnchor='start' fill='#94a3b8' fontSize='9' fontWeight='600'>System</text>
                        <text x='164' y='182' textAnchor='middle' fill='#94a3b8' fontSize='9' fontWeight='600'>Backend</text>
                        <text x='56' y='182' textAnchor='middle' fill='#94a3b8' fontSize='9' fontWeight='600'>Frontend</text>
                        <text x='30' y='80' textAnchor='end' fill='#94a3b8' fontSize='9' fontWeight='600'>Clarity</text>
                      </svg>
                    </div>

                    {/* Live Progress Bars */}
                    <div className='sm:col-span-7 space-y-3.5'>
                      {TELEMETRY_METRICS.map((metric, idx) => (
                        <div key={metric.label} className='rounded-xl bg-white/[0.025] border border-white/[0.06] p-3'>
                          <div className='flex items-center justify-between text-xs mb-1.5'>
                            <span className='text-zinc-300 font-medium'>{metric.label}</span>
                            <span className='font-mono-code text-cyan-300 font-semibold'>{metric.value}%</span>
                          </div>
                          <div className='h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden'>
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${metric.value}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.9, delay: 0.15 * idx, ease: "easeOut" }}
                              className={`h-full rounded-full bg-gradient-to-r ${metric.bar} shadow-[0_0_12px_rgba(59,130,246,0.45)]`}
                            />
                          </div>
                        </div>
                      ))}

                      <div className='flex items-center justify-between pt-1 text-[11px] text-zinc-400'>
                        <span className='inline-flex items-center gap-1.5'>
                          <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
                          Readiness Index: <strong className='text-white'>Strong Hire</strong>
                        </span>
                        <span className='font-mono-code text-blue-300'>v2.4 Telemetry</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Stack of 2 Bento Cards */}
            <div className='lg:col-span-5 grid grid-cols-1 gap-4'>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.08 }}
                whileHover={{ y: -4 }}
                className='rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] p-5 sm:p-6 transition-all'
              >
                <div className='flex items-center justify-between mb-4'>
                  <div className='w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400'>
                    <FiCode size={18} />
                  </div>
                  <span className='text-[11px] font-mono-code text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2.5 py-0.5 rounded-full'>
                    Monaco + Voice AI
                  </span>
                </div>
                <h3 className='text-base sm:text-lg font-bold text-white mb-1.5'>
                  Real-Time Technical &amp; Coding Rounds
                </h3>
                <p className='text-zinc-400 text-xs sm:text-sm leading-relaxed'>
                  Write code inside an embedded editor while our AI interviewer probes edge cases, complexity, and system trade-offs in real time.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.14 }}
                whileHover={{ y: -4 }}
                className='rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-indigo-500/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.18)] p-5 sm:p-6 transition-all'
              >
                <div className='flex items-center justify-between mb-4'>
                  <div className='w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400'>
                    <GiTwoCoins size={19} />
                  </div>
                  <span className='text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 rounded-full'>
                    Pay-As-You-Grow
                  </span>
                </div>
                <h3 className='text-base sm:text-lg font-bold text-white mb-1.5'>
                  Transparent Interview Coins
                </h3>
                <p className='text-zinc-400 text-xs sm:text-sm leading-relaxed'>
                  No bloated subscriptions. Spend Interview Coins only when you score resumes, generate roadmaps, or launch full AI mock sessions.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIALIZED AGENTS SECTION */}
      <section id='agents' className='relative py-16 px-4 sm:px-6 z-10'>
        <div className='max-w-6xl mx-auto'>
          <div className='text-center mb-12'>
            <div className='inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-300 mb-4'>
              <span className='w-1.5 h-1.5 rounded-full bg-cyan-400' />
              AI Powered Agents
            </div>

            <h2 className='text-2xl sm:text-4xl font-extrabold tracking-tight text-white'>
              Specialized Agents For{" "}
              <span className='bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_35%,#3b82f6_70%,#6366f1_100%)] bg-clip-text text-transparent'>
                Every Interview Stage
              </span>
            </h2>

            <p className='text-zinc-400 text-xs sm:text-sm max-w-2xl mx-auto mt-3 leading-relaxed'>
              Four coordinated agents work together to elevate your resume, sharpen your answers, benchmark performance, and guide your learning.
            </p>
          </div>

          <div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-4'>
            {AGENTS.map((agent, i) => (
              <motion.div
                key={agent.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className='group relative overflow-hidden bg-[#090B12]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-blue-500/40 hover:shadow-[0_0_32px_rgba(59,130,246,0.18)] shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all'
              >
                <div className='absolute inset-0 bg-gradient-to-br from-white/[0.05] via-transparent to-transparent pointer-events-none' />
                <div className='absolute -top-12 -right-12 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none' />

                <div className='relative'>
                  <div className='flex items-center justify-between mb-4'>
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${agent.accent}`}>
                      {agent.icon}
                    </div>
                    <span className='text-[10px] font-mono-code text-zinc-500 uppercase tracking-wider'>
                      {agent.tag}
                    </span>
                  </div>

                  <h3 className='text-base font-bold mb-2 text-white'>
                    {agent.title}
                  </h3>

                  <p className='text-zinc-400 text-xs leading-relaxed'>
                    {agent.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STATUS BANNER CTA */}
      <section id='workflow' className='relative py-12 px-4 sm:px-6 z-10'>
        <div className='max-w-5xl mx-auto'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className='rounded-2xl p-[1px] bg-gradient-to-r from-cyan-500/35 via-blue-500/30 to-indigo-500/35 shadow-[0_0_45px_rgba(59,130,246,0.16)]'
          >
            <div className='rounded-2xl bg-gradient-to-r from-blue-950/45 via-[#070911] to-[#040509] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6'>
              <div>
                <div className='inline-flex items-center gap-2 text-xs font-medium text-cyan-300 mb-2'>
                  <span className='w-2 h-2 rounded-full bg-[#00D89E] shadow-[0_0_10px_#00D89E] animate-pulse' />
                  All AI Agents Operational · Instant Access
                </div>
                <h3 className='text-xl sm:text-2xl font-extrabold text-white tracking-tight'>
                  Ready to ace your next technical or HR interview?
                </h3>
                <p className='text-zinc-400 text-xs sm:text-sm mt-1'>
                  Sign in with Google in seconds and start your first resume audit or mock interview.
                </p>
              </div>

              <motion.button
                onClick={() => setShowLogin(true)}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className='shrink-0 inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold rounded-xl shadow-[0_0_24px_rgba(59,130,246,0.4)] border border-blue-400/30 transition cursor-pointer'
              >
                Launch Workspace <FiArrowRight size={15} />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {showLogin && <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />}

      {/* FOOTER */}
      <footer className='relative z-10 border-t border-white/[0.08] py-8 px-4 bg-[#030305]/90 backdrop-blur-xl'>
        <div className='max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <div className='w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center'>
              <FaHandPointUp size={12} className='text-white' />
            </div>
            <span className='font-bold text-xs text-white'>HireCheck AI</span>
          </div>

          <div className='flex items-center gap-1.5 text-xs text-zinc-500'>
            <FiShield size={12} className='text-[#00D89E]' />
            <span>© {new Date().getFullYear()} HireCheck AI · All rights reserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
