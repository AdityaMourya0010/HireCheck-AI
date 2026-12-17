import React, { useRef, useState, useEffect } from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import DownloadBtn from './Downloadbtn';
import ATSTemplate from './ATSTemplate';

function PreviewResume({ data, onBack, user, setUser }) {
  const resumeRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth < 640) {
        setScale(0.42);
      } else if (window.innerWidth < 768) {
        setScale(0.58);
      } else if (window.innerWidth < 1024) {
        setScale(0.72);
      } else {
        setScale(0.9);
      }
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return (
    <div className='min-h-screen bg-[#030305] text-white font-sans'>
      {/* Header */}
      <div className='sticky top-0 z-20 border-b border-white/[0.08] bg-[#030305]/85 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6'>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-base font-extrabold sm:text-lg text-white'>Resume Preview</h2>
              <span className='rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                ATS Ready
              </span>
            </div>
            <p className='mt-0.5 text-[11px] text-zinc-400'>
              Review your formatted resume before exporting to PDF
            </p>
          </div>

          <div className='flex items-center justify-between lg:justify-end gap-2.5'>
            <button
              onClick={onBack}
              className='flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-zinc-200 transition hover:border-blue-400/45 hover:text-white cursor-pointer'
            >
              <FiArrowLeft size={14} />
              <span>Back to Edit</span>
            </button>

            <DownloadBtn docRef={resumeRef} user={user} setUser={setUser} />
          </div>
        </div>
      </div>

      {/* Template Section with Dynamic Scaling */}
      <div className='overflow-auto bg-obsidian-grid px-3 py-6 sm:px-6 sm:py-10'>
        <div className='mx-auto flex justify-center'>
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "top center"
            }}
          >
            <div
              ref={resumeRef}
              className='rounded-md bg-white text-black shadow-[0_24px_80px_rgba(0,0,0,0.85)] ring-1 ring-white/15'
            >
              <ATSTemplate data={data} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PreviewResume;
