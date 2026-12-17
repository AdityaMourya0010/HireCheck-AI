import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiEye, FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { FaHandPointUp } from 'react-icons/fa';
import ResumeForm from '../components/resume/ResumeForm';
import initialData from '../components/resume/initialData';
import PreviewResume from '../components/resume/PreviewResume';

const STEPS = [
  { step: 1, title: "Personal Information", subtitle: "Your basic contact details" },
  { step: 2, title: "Professional Summary", subtitle: "A quick intro about yourself" },
  { step: 3, title: "Skills", subtitle: "Your technical skills" },
  { step: 4, title: "Work Experience", subtitle: "Your past jobs & internships" },
  { step: 5, title: "Projects", subtitle: "Projects you have built" },
  { step: 6, title: "Education", subtitle: "Your academic background" },
];

const TOTAL_STEPS = STEPS.length;

function ResumeBuilder({ user, setUser }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState(initialData);
  const [showPreview, setShowPreview] = useState(false);
  const navigate = useNavigate();

  const progressPct = (currentStep / TOTAL_STEPS) * 100;
  const activeStep = STEPS.find((s) => s.step === currentStep);

  const goPrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const isLastStep = currentStep === STEPS.length;

  if (showPreview) {
    return (
      <PreviewResume
        data={data}
        user={user}
        setUser={setUser}
        onBack={() => setShowPreview(false)}
      />
    );
  }

  return (
    <div className='relative min-h-screen bg-[#030305] text-white flex flex-col font-sans overflow-x-hidden'>
      {/* Obsidian Grid & Ambient Blue/Indigo Glow */}
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[380px] rounded-full bg-blue-600/[0.12] blur-[130px] pointer-events-none' />

      {/* Navbar */}
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className='fixed inset-x-0 top-0 z-30 border-b border-white/[0.08] bg-[#030305]/80 backdrop-blur-xl'
      >
        <div className='mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6'>
          <div className='flex items-center gap-3'>
            <button
              onClick={() => navigate("/dashboard")}
              className='inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer'
            >
              <FiArrowLeft size={13} />
              <span className='hidden sm:inline'>Dashboard</span>
            </button>

            <div
              onClick={() => navigate("/dashboard")}
              className='flex cursor-pointer items-center gap-2'
            >
              <div className='w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_16px_rgba(59,130,246,0.35)]'>
                <FaHandPointUp size={13} className='text-white' />
              </div>
              <span className='text-sm font-extrabold sm:text-base text-white tracking-tight'>
                HireCheck AI
              </span>
              <span className='hidden sm:inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                Resume Builder
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowPreview(true)}
            className='inline-flex items-center gap-1.5 h-9 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 text-zinc-200 hover:text-white transition px-3 text-xs font-medium cursor-pointer'
          >
            <FiEye size={14} className='text-cyan-300' />
            <span className='hidden sm:inline'>Preview</span>
          </button>
        </div>
      </motion.nav>

      {/* Main Content Area */}
      <div className='relative z-10 pt-22 pb-14 flex-1 flex flex-col items-center justify-center px-4'>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className='w-full max-w-2xl mx-auto rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-5 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
        >
          {/* Header & Progress Bar */}
          <div className='mb-6'>
            <div className='flex items-center justify-between mb-2.5'>
              <span className='inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                Step {currentStep} of {TOTAL_STEPS}
              </span>
              <p className='text-[11px] font-mono-code text-zinc-400'>
                {Math.round(progressPct)}% complete
              </p>
            </div>

            <div className='w-full h-1.5 bg-white/[0.07] rounded-full overflow-hidden'>
              <div
                className='h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(59,130,246,0.5)]'
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className='mt-4'>
              <h2 className='text-xl sm:text-2xl font-extrabold tracking-tight text-white'>
                {activeStep.title}
              </h2>
              <p className='mt-1 text-xs sm:text-sm text-zinc-400'>
                {activeStep.subtitle}
              </p>
            </div>
          </div>

          <div className='border-t border-white/[0.08] mb-5' />

          {/* Form Step Component */}
          <ResumeForm step={currentStep} data={data} setData={setData} />

          <div className='border-t border-white/[0.08] mt-6 mb-5' />

          {/* Navigation buttons */}
          <div className='flex items-center justify-between gap-3'>
            <button
              onClick={goPrev}
              disabled={currentStep === 1}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                currentStep === 1
                  ? "border-white/5 text-zinc-600 cursor-not-allowed"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:border-blue-400/45 hover:text-white cursor-pointer"
              }`}
            >
              <FiArrowLeft size={14} />
              <span className='hidden sm:block'>Previous</span>
            </button>

            {/* Step Indicators */}
            <div className='flex items-center gap-1.5'>
              {STEPS.map((s) => (
                <button
                  key={s.step}
                  onClick={() => setCurrentStep(s.step)}
                  aria-label={`Go to step ${s.step}`}
                  className={`rounded-full transition-all cursor-pointer ${
                    s.step === currentStep
                      ? "w-5 h-1.5 bg-gradient-to-r from-cyan-400 to-blue-500"
                      : s.step < currentStep
                      ? "w-1.5 h-1.5 bg-blue-400/60"
                      : "w-1.5 h-1.5 bg-white/15"
                  }`}
                />
              ))}
            </div>

            {isLastStep ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowPreview(true)}
                className='flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-blue-400/25 transition-all cursor-pointer'
              >
                <FiEye size={13} />
                <span className='hidden sm:block'>Preview Resume</span>
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={goNext}
                className='flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-blue-400/25 transition-all cursor-pointer'
              >
                <span className='hidden sm:block'>Next</span>
                <FiArrowRight size={14} />
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default ResumeBuilder;
