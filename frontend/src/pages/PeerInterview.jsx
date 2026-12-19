import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaHandPointUp } from 'react-icons/fa';
import {
  FiUsers,
  FiUserPlus,
  FiCopy,
  FiCheck,
  FiArrowRight,
  FiArrowLeft,
  FiLogIn,
  FiVideo,
} from 'react-icons/fi';
import axiosClient from '../utils/axios';
import QuestionBuilder from '../components/peer/QuestionBuilder';
import PeerRoom from './PeerRoom';
import LoginModel from '../components/LoginModel';

const ROLE_OPTIONS = ["Friend", "Senior", "Teacher", "Custom"];

function PeerInterview({ user, setUser }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryRoom = searchParams.get("room") || "";

  const [activeTab, setActiveTab] = useState(queryRoom ? "join" : "create");
  const [showLogin, setShowLogin] = useState(false);

  // Create Room state
  const [roleType, setRoleType] = useState("Friend");
  const [customRole, setCustomRole] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [questions, setQuestions] = useState([
    {
      text: "Walk me through your strongest project and explain a key architectural decision you made.",
      hint: "Focus on trade-offs, scalability, and measurable outcome.",
      timeLimit: 300,
      marks: 10,
      order: 0,
    },
  ]);
  const [creating, setCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copied, setCopied] = useState(false);

  // Join Room state
  const [joinRoomId, setJoinRoomId] = useState(queryRoom);
  const [joinName, setJoinName] = useState(user?.name || "");
  const [joining, setJoining] = useState(false);

  // Active Live Room state
  const [activeSession, setActiveSession] = useState(null); // { room, role, participantName }
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.name && !joinName) {
      setJoinName(user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    if (queryRoom) {
      setJoinRoomId(queryRoom);
      setActiveTab("join");
    }
  }, [queryRoom]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowLogin(true);
      return;
    }
    setError("");
    setCreating(true);
    try {
      const res = await axiosClient.post("/api/peer-interview/create", {
        roleType,
        customRole: roleType === "Custom" ? customRole : "",
        candidateName,
        candidateEmail,
        questions,
      });
      const room = res.data?.data;
      setCreatedRoom(room);
    } catch (err) {
      console.error("Create room error:", err);
      setError(err?.response?.data?.message || "Failed to create peer interview room.");
    } finally {
      setCreating(false);
    }
  };

  const handleEnterCreatedRoom = () => {
    if (!createdRoom) return;
    setSearchParams({ room: createdRoom.roomId });
    setActiveSession({
      room: createdRoom,
      role: "interviewer",
      participantName: user?.name || createdRoom.hostName || "Interviewer",
    });
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!joinRoomId.trim()) {
      setError("Please enter a Room ID.");
      return;
    }
    setError("");
    setJoining(true);
    try {
      const res = await axiosClient.post("/api/peer-interview/join", {
        roomId: joinRoomId.trim().toUpperCase(),
        candidateName: joinName.trim() || user?.name || "",
      });
      const { room, data, role } = res.data;
      const roomObj = data || room;
      setSearchParams({ room: roomObj.roomId });
      setActiveSession({
        room: roomObj,
        role: role || "candidate",
        participantName:
          role === "interviewer"
            ? user?.name || roomObj.hostName
            : joinName.trim() || user?.name || roomObj.candidateName || "Candidate",
      });
    } catch (err) {
      console.error("Join room error:", err);
      setError(err?.response?.data?.message || "Unable to join room. Check the Room ID and try again.");
    } finally {
      setJoining(false);
    }
  };

  const shareLink = createdRoom
    ? `${window.location.origin}/peer-interview?room=${createdRoom.roomId}`
    : "";

  const handleCopyShareLink = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render Live Room once created/joined
  if (activeSession?.room) {
    return (
      <PeerRoom
        initialRoom={activeSession.room}
        role={activeSession.role}
        participantName={activeSession.participantName}
        user={user}
        onExit={() => {
          setActiveSession(null);
          setCreatedRoom(null);
        }}
      />
    );
  }

  return (
    <div className='relative min-h-screen bg-[#030305] text-white font-sans overflow-x-hidden'>
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed -top-36 left-1/2 -translate-x-1/2 w-[660px] h-[420px] rounded-full bg-blue-600/[0.13] blur-[130px] pointer-events-none' />
      <div className='fixed bottom-0 right-1/4 w-[440px] h-[380px] rounded-full bg-indigo-600/[0.11] blur-[130px] pointer-events-none' />

      {/* Navbar */}
      <nav className='sticky top-0 z-30 border-b border-white/[0.08] bg-[#030305]/80 backdrop-blur-xl'>
        <div className='mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6'>
          <div className='flex items-center gap-3'>
            <button
              type='button'
              onClick={() => navigate(user ? "/dashboard" : "/")}
              className='inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer'
            >
              <FiArrowLeft size={13} />
              <span className='hidden sm:inline'>{user ? "Dashboard" : "Home"}</span>
            </button>

            <div className='flex items-center gap-2'>
              <div className='w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_16px_rgba(59,130,246,0.35)]'>
                <FaHandPointUp size={13} className='text-white' />
              </div>
              <span className='text-sm font-extrabold sm:text-base text-white tracking-tight'>
                HireCheck AI
              </span>
              <span className='hidden sm:inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
                Peer Interview
              </span>
            </div>
          </div>

          {!user && (
            <button
              type='button'
              onClick={() => setShowLogin(true)}
              className='inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white transition cursor-pointer'
            >
              <FiLogIn size={13} className='text-cyan-300' /> Sign In to Host
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className='relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-10'>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className='text-center max-w-2xl mx-auto mb-8'
        >
          <span className='inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-3'>
            <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
            1-on-1 Live Mock Studio
          </span>
          <h1 className='text-3xl sm:text-4xl font-extrabold tracking-tight bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent'>
            Custom Peer Interview
          </h1>
          <p className='mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed'>
            Host a structured interview with a friend, senior, or mentor—complete with live WebRTC video, shared Notepad &amp; Code Pad, private notes, and scorecard evaluation.
          </p>
        </motion.div>

        {/* Tabs */}
        <div className='max-w-md mx-auto mb-7 flex rounded-2xl bg-[#0A0B0D]/90 border border-white/10 p-1.5'>
          <button
            type='button'
            onClick={() => {
              setActiveTab("create");
              setError("");
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "create"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_18px_rgba(59,130,246,0.35)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <FiUsers size={14} /> Create Room
          </button>
          <button
            type='button'
            onClick={() => {
              setActiveTab("join");
              setError("");
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "join"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_18px_rgba(59,130,246,0.35)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <FiUserPlus size={14} /> Join Room
          </button>
        </div>

        {error && (
          <div className='mb-5 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-300 text-center'>
            {error}
          </div>
        )}

        {/* CREATE ROOM TAB */}
        {activeTab === "create" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-5 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
          >
            {createdRoom ? (
              <div className='text-center space-y-5 py-4'>
                <div className='w-14 h-14 mx-auto rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-300'>
                  <FiVideo size={24} />
                </div>
                <div>
                  <span className='inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 mb-2'>
                    Room Ready
                  </span>
                  <h2 className='text-2xl font-extrabold text-white tracking-tight font-mono-code'>
                    {createdRoom.roomId}
                  </h2>
                  <p className='text-xs text-zinc-400 mt-1'>
                    Share this invite link with your candidate, then enter the live room.
                  </p>
                </div>

                <div className='max-w-lg mx-auto flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2'>
                  <input
                    type='text'
                    readOnly
                    value={shareLink}
                    className='flex-1 bg-transparent px-2.5 text-xs font-mono-code text-cyan-300 outline-none truncate'
                  />
                  <button
                    type='button'
                    onClick={handleCopyShareLink}
                    className='inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer shrink-0'
                  >
                    {copied ? <FiCheck size={13} className='text-[#00D89E]' /> : <FiCopy size={13} />}
                    {copied ? "Copied" : "Copy Link"}
                  </button>
                </div>

                <div className='flex flex-col sm:flex-row items-center justify-center gap-3 pt-2'>
                  <button
                    type='button'
                    onClick={() => setCreatedRoom(null)}
                    className='w-full sm:w-auto rounded-xl bg-white/5 border border-white/10 hover:border-white/20 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white transition cursor-pointer'
                  >
                    Create Another
                  </button>
                  <button
                    type='button'
                    onClick={handleEnterCreatedRoom}
                    className='w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_0_24px_rgba(59,130,246,0.38)] transition cursor-pointer'
                  >
                    Enter Interview Room <FiArrowRight size={14} />
                  </button>
                </div>
              </div>
            ) : !user ? (
              <div className='text-center py-8 space-y-4'>
                <h2 className='text-lg font-bold text-white'>Sign in required to host a peer room</h2>
                <p className='text-xs text-zinc-400 max-w-md mx-auto'>
                  Guests can join any room via Room ID without signing in. To create and host a custom peer interview, please sign in first.
                </p>
                <button
                  type='button'
                  onClick={() => setShowLogin(true)}
                  className='inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_22px_rgba(59,130,246,0.35)] transition cursor-pointer'
                >
                  <FiLogIn size={14} /> Sign In with Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateRoom} className='space-y-6'>
                {/* Interviewer Role Selection */}
                <div>
                  <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2'>
                    Your Role
                  </label>
                  <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
                    {ROLE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type='button'
                        onClick={() => setRoleType(opt)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                          roleType === opt
                            ? "bg-blue-500/20 border-blue-400/50 text-cyan-200 shadow-[0_0_16px_rgba(59,130,246,0.2)]"
                            : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {roleType === "Custom" && (
                    <input
                      type='text'
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value)}
                      placeholder='e.g. Staff Backend Engineer / Alumni Mentor'
                      className='mt-2.5 w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60'
                    />
                  )}
                </div>

                {/* Candidate Info (Optional) */}
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
                  <div>
                    <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                      Candidate Name (Optional)
                    </label>
                    <input
                      type='text'
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder='e.g. Alex Rivera'
                      className='w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60'
                    />
                  </div>
                  <div>
                    <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                      Candidate Email (Optional)
                    </label>
                    <input
                      type='email'
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder='candidate@email.com'
                      className='w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60'
                    />
                  </div>
                </div>

                <div className='border-t border-white/[0.08]' />

                {/* Question Builder */}
                <div>
                  <h2 className='text-sm font-bold text-white mb-3'>Question Builder</h2>
                  <QuestionBuilder questions={questions} setQuestions={setQuestions} />
                </div>

                <div className='flex justify-end pt-2'>
                  <button
                    type='submit'
                    disabled={creating}
                    className='inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_0_24px_rgba(59,130,246,0.38)] border border-blue-400/25 disabled:opacity-50 transition cursor-pointer'
                  >
                    {creating ? "Creating Room..." : <>Create Peer Room <FiArrowRight size={14} /></>}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}

        {/* JOIN ROOM TAB */}
        {activeTab === "join" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className='max-w-md mx-auto rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
          >
            <h2 className='text-lg font-bold text-white mb-1'>Join Peer Interview Room</h2>
            <p className='text-xs text-zinc-400 mb-5'>
              Enter the Room ID shared by your interviewer and confirm your name.
            </p>

            <form onSubmit={handleJoinRoom} className='space-y-4'>
              <div>
                <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                  Room ID
                </label>
                <input
                  type='text'
                  value={joinRoomId}
                  onChange={(e) => setJoinRoomId(e.target.value.toUpperCase())}
                  placeholder='HC-XXXXXX'
                  className='w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm font-mono-code text-cyan-300 placeholder-zinc-600 outline-none focus:border-blue-400/60 uppercase'
                />
              </div>

              <div>
                <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                  Your Name
                </label>
                <input
                  type='text'
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
                  placeholder='Enter your display name'
                  className='w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60'
                />
              </div>

              <button
                type='submit'
                disabled={joining || !joinRoomId.trim()}
                className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_0_24px_rgba(59,130,246,0.38)] border border-blue-400/25 disabled:opacity-45 transition cursor-pointer'
              >
                {joining ? "Joining Room..." : <>Join Interview Room <FiArrowRight size={14} /></>}
              </button>
            </form>
          </motion.div>
        )}
      </main>

      {showLogin && <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />}
    </div>
  );
}

export default PeerInterview;
