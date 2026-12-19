import React, { useEffect, useRef } from 'react';
import { FiMic, FiMicOff, FiVideo, FiVideoOff, FiMonitor } from 'react-icons/fi';

function VideoCabin({
  title,
  roleLabel,
  participantName,
  stream,
  muted = false,
  isLocal = false,
  micOn = true,
  camOn = true,
  screenSharing = false,
  connected = false,
  onToggleMic,
  onToggleCam,
  onToggleScreenShare,
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream || null;
    }
  }, [stream]);

  const initial = participantName
    ? participantName.trim().charAt(0).toUpperCase()
    : roleLabel.charAt(0).toUpperCase();

  const hasLiveVideo =
    stream &&
    stream.getVideoTracks &&
    stream.getVideoTracks().some((t) => t.readyState === "live" && t.enabled);

  return (
    <div className='relative overflow-hidden rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.45)] flex flex-col'>
      {/* Top Cabin Label */}
      <div className='flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.08] bg-white/[0.02]'>
        <div className='flex items-center gap-2 min-w-0'>
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              connected || isLocal
                ? "bg-[#00D89E] shadow-[0_0_8px_#00D89E]"
                : "bg-zinc-600"
            }`}
          />
          <span className='text-[10px] font-mono-code uppercase tracking-wider text-zinc-400 truncate'>
            {title}
          </span>
        </div>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
            roleLabel === "Interviewer"
              ? "bg-blue-500/15 border-blue-500/35 text-cyan-300"
              : "bg-indigo-500/15 border-indigo-500/35 text-indigo-300"
          }`}
        >
          {roleLabel}
        </span>
      </div>

      {/* Video Surface */}
      <div className='relative aspect-video bg-[#04060B] flex items-center justify-center overflow-hidden'>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className={`w-full h-full object-cover ${isLocal && !screenSharing ? "scale-x-[-1]" : ""} ${
            hasLiveVideo ? "opacity-100" : "opacity-0 absolute inset-0"
          }`}
        />

        {!hasLiveVideo && (
          <div className='flex flex-col items-center justify-center gap-2 p-4 text-center'>
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-extrabold text-white shadow-[0_0_24px_rgba(59,130,246,0.3)] ${
                roleLabel === "Interviewer"
                  ? "bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600"
                  : "bg-gradient-to-br from-indigo-500 via-blue-600 to-cyan-500"
              }`}
            >
              {initial}
            </div>
            <p className='text-xs font-semibold text-white truncate max-w-[180px]'>
              {participantName || `Waiting for ${roleLabel.toLowerCase()}...`}
            </p>
            <p className='text-[10px] text-zinc-500'>
              {isLocal
                ? camOn
                  ? "Camera initializing..."
                  : "Camera is off"
                : connected
                ? "Connected (Camera off)"
                : "Not connected yet"}
            </p>
          </div>
        )}

        {/* Bottom Participant Badge */}
        <div className='absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-full bg-[#05070D]/80 backdrop-blur-md border border-white/10 px-2.5 py-1'>
          <span className='text-[11px] font-medium text-white truncate max-w-[140px]'>
            {participantName || roleLabel} {isLocal ? "(You)" : ""}
          </span>
          {!micOn && <FiMicOff size={11} className='text-rose-400' />}
        </div>

        {/* Local Controls */}
        {isLocal && (
          <div className='absolute bottom-2.5 right-2.5 flex items-center gap-1.5'>
            <button
              type='button'
              onClick={onToggleMic}
              title={micOn ? "Mute Mic" : "Unmute Mic"}
              className={`w-8 h-8 rounded-xl flex items-center justify-center border backdrop-blur-md transition cursor-pointer ${
                micOn
                  ? "bg-[#05070D]/80 border-white/15 text-white hover:border-blue-400/50"
                  : "bg-rose-500/20 border-rose-500/40 text-rose-300"
              }`}
            >
              {micOn ? <FiMic size={13} /> : <FiMicOff size={13} />}
            </button>
            <button
              type='button'
              onClick={onToggleCam}
              title={camOn ? "Turn Camera Off" : "Turn Camera On"}
              className={`w-8 h-8 rounded-xl flex items-center justify-center border backdrop-blur-md transition cursor-pointer ${
                camOn
                  ? "bg-[#05070D]/80 border-white/15 text-white hover:border-blue-400/50"
                  : "bg-rose-500/20 border-rose-500/40 text-rose-300"
              }`}
            >
              {camOn ? <FiVideo size={13} /> : <FiVideoOff size={13} />}
            </button>
            {onToggleScreenShare && (
              <button
                type='button'
                onClick={onToggleScreenShare}
                title={screenSharing ? "Stop Screen Share" : "Share Screen"}
                className={`w-8 h-8 rounded-xl flex items-center justify-center border backdrop-blur-md transition cursor-pointer ${
                  screenSharing
                    ? "bg-blue-500/30 border-cyan-400/50 text-cyan-200"
                    : "bg-[#05070D]/80 border-white/15 text-zinc-300 hover:border-blue-400/50 hover:text-white"
                }`}
              >
                <FiMonitor size={13} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default VideoCabin;
