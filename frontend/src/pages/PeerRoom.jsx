import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { io } from 'socket.io-client';
import Peer from 'peerjs';
import {
  FiCopy,
  FiCheck,
  FiClock,
  FiHelpCircle,
  FiAlertTriangle,
  FiSliders,
  FiX,
  FiPlay,
  FiArrowLeft,
  FiUsers,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../utils/axios';
import VideoCabin from '../components/peer/VideoCabin';
import SharedPad from '../components/peer/SharedPad';
import InterviewerPanel from '../components/peer/InterviewerPanel';
import PeerFeedbackView from '../components/peer/PeerFeedbackView';

const SOCKET_URL = `${axiosClient.defaults.baseURL || "http://localhost:8000"}/peer-interview`;

const formatDuration = (secs) => {
  const safe = Math.max(0, Math.floor(secs || 0));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const rem = String(safe % 60).padStart(2, "0");
  return `${mins}:${rem}`;
};

function PeerRoom({ initialRoom, role, participantName, user, onExit }) {
  const navigate = useNavigate();

  const [room, setRoom] = useState(initialRoom);
  const [participants, setParticipants] = useState([]);
  const [padContent, setPadContent] = useState(initialRoom?.sharedPad || "");
  const [padMode, setPadMode] = useState(initialRoom?.padMode || "notepad");
  const [padUpdatedBy, setPadUpdatedBy] = useState("");
  const [privateNotes, setPrivateNotes] = useState(initialRoom?.privateNotes || "");
  const [noteSavedAt, setNoteSavedAt] = useState(null);
  const [rubric, setRubric] = useState(
    initialRoom?.feedback?.rubric || {
      communication: 4,
      problemSolving: 4,
      depth: 4,
      confidence: 4,
    }
  );

  // Timers
  const [questionTimeLeft, setQuestionTimeLeft] = useState(
    initialRoom?.questions?.[initialRoom?.activeQuestionIndex || 0]?.timeLimit || 300
  );
  const [timerRunning, setTimerRunning] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);

  // Media & WebRTC states
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [peerConnected, setPeerConnected] = useState(false);

  // UI states
  const [copiedLink, setCopiedLink] = useState(false);
  const [roomError, setRoomError] = useState("");
  const [tabSwitchAlert, setTabSwitchAlert] = useState(0);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // Refs
  const socketRef = useRef(null);
  const peerRef = useRef(null);
  const myPeerIdRef = useRef(null);
  const remotePeerIdRef = useRef(null);
  const activeCallRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const padThrottleRef = useRef(null);
  const noteThrottleRef = useRef(null);

  const isInterviewer = role === "interviewer";
  const roomId = room?.roomId || initialRoom?.roomId;

  const stopAllMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    if (activeCallRef.current) {
      try {
        activeCallRef.current.close();
      } catch (e) {}
      activeCallRef.current = null;
    }
    setLocalStream(null);
    setRemoteStream(null);
    setScreenSharing(false);
  };

  // ======================================
  // 1. MEDIA + PEERJS + SOCKET.IO LIFECYCLE
  // ======================================
  useEffect(() => {
    let mounted = true;

    const callRemotePeer = (remoteId) => {
      if (!remoteId || !peerRef.current) return;
      if (activeCallRef.current && activeCallRef.current.peer === remoteId && activeCallRef.current.open) {
        return;
      }
      const streamToSend = localStreamRef.current || new MediaStream();
      const call = peerRef.current.call(remoteId, streamToSend);
      if (!call) return;
      activeCallRef.current = call;

      call.on("stream", (rStream) => {
        if (mounted) {
          setRemoteStream(rStream);
          setPeerConnected(true);
        }
      });
      call.on("close", () => {
        if (mounted) {
          setRemoteStream(null);
          setPeerConnected(false);
        }
      });
    };

    const setupMediaAndConnections = async () => {
      // Request camera/mic gracefully
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        setLocalStream(stream);
      } catch (err) {
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (!mounted) {
            audioOnly.getTracks().forEach((t) => t.stop());
            return;
          }
          localStreamRef.current = audioOnly;
          setLocalStream(audioOnly);
          setCamOn(false);
        } catch (audioErr) {
          setCamOn(false);
          setMicOn(false);
        }
      }

      // Initialize PeerJS with Google STUN
      const peer = new Peer(undefined, {
        config: {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
          ],
        },
      });
      peerRef.current = peer;

      // Connect Socket.IO
      const socket = io(SOCKET_URL, {
        withCredentials: true,
        transports: ["websocket", "polling"],
      });
      socketRef.current = socket;

      peer.on("open", (peerId) => {
        myPeerIdRef.current = peerId;
        socket.emit("webrtc-offer", { roomId, peerId });
      });

      peer.on("call", (incomingCall) => {
        incomingCall.answer(localStreamRef.current || undefined);
        activeCallRef.current = incomingCall;
        incomingCall.on("stream", (rStream) => {
          if (mounted) {
            setRemoteStream(rStream);
            setPeerConnected(true);
          }
        });
        incomingCall.on("close", () => {
          if (mounted) {
            setRemoteStream(null);
            setPeerConnected(false);
          }
        });
      });

      socket.on("connect", () => {
        socket.emit("join-room", {
          roomId,
          role,
          name: participantName || user?.name || (isInterviewer ? "Interviewer" : "Candidate"),
          userId: user?._id || null,
        });
        if (myPeerIdRef.current) {
          socket.emit("webrtc-offer", { roomId, peerId: myPeerIdRef.current });
        }
      });

      socket.on("room-state", ({ room: serverRoom, participants: list, timer }) => {
        if (!mounted || !serverRoom) return;
        setRoom(serverRoom);
        setParticipants(list || []);
        setPadContent(serverRoom.sharedPad || "");
        setPadMode(serverRoom.padMode || "notepad");
        if (isInterviewer && typeof serverRoom.privateNotes === "string") {
          setPrivateNotes(serverRoom.privateNotes);
        }

        const qIdx = serverRoom.activeQuestionIndex || 0;
        const activeQ = serverRoom.questions?.[qIdx];
        if (timer && typeof timer.remaining === "number") {
          const elapsed = timer.running && timer.updatedAt
            ? Math.floor((Date.now() - timer.updatedAt) / 1000)
            : 0;
          setQuestionTimeLeft(Math.max(0, timer.remaining - elapsed));
          setTimerRunning(Boolean(timer.running));
        } else if (activeQ?.timeLimit) {
          setQuestionTimeLeft(activeQ.timeLimit);
        }
      });

      socket.on("room-full", ({ message }) => {
        if (mounted) setRoomError(message || "Room is locked (max 2 participants).");
      });

      socket.on("room-error", ({ message }) => {
        if (mounted) setRoomError(message || "Room connection error.");
      });

      socket.on("participant-joined", ({ participants: list }) => {
        if (!mounted) return;
        setParticipants(list || []);
        if (myPeerIdRef.current) {
          socket.emit("webrtc-offer", { roomId, peerId: myPeerIdRef.current });
        }
      });

      socket.on("participant-left", ({ participants: list }) => {
        if (!mounted) return;
        setParticipants(list || []);
        setRemoteStream(null);
        setPeerConnected(false);
      });

      socket.on("webrtc-offer", ({ peerId: remotePeerId }) => {
        if (!remotePeerId || remotePeerId === myPeerIdRef.current) return;
        remotePeerIdRef.current = remotePeerId;
        if (myPeerIdRef.current) {
          socket.emit("webrtc-answer", { roomId, peerId: myPeerIdRef.current });
        }
        if (isInterviewer) {
          callRemotePeer(remotePeerId);
        }
      });

      socket.on("webrtc-answer", ({ peerId: remotePeerId }) => {
        if (!remotePeerId || remotePeerId === myPeerIdRef.current) return;
        remotePeerIdRef.current = remotePeerId;
        if (isInterviewer) {
          callRemotePeer(remotePeerId);
        }
      });

      socket.on("question-reveal", ({ activeQuestionIndex, status, question }) => {
        if (!mounted) return;
        setRoom((prev) => {
          const nextQuestions = [...(prev?.questions || [])];
          if (question) {
            nextQuestions[activeQuestionIndex] = {
              ...(nextQuestions[activeQuestionIndex] || {}),
              ...question,
            };
          }
          return {
            ...prev,
            status: status || "active",
            activeQuestionIndex,
            questions: nextQuestions,
          };
        });
        if (question?.timeLimit) {
          setQuestionTimeLeft(question.timeLimit);
        }
      });

      socket.on("next-question", ({ activeQuestionIndex, question }) => {
        if (!mounted) return;
        setRoom((prev) => {
          const nextQuestions = [...(prev?.questions || [])];
          if (question) {
            nextQuestions[activeQuestionIndex] = {
              ...(nextQuestions[activeQuestionIndex] || {}),
              ...question,
            };
          }
          return {
            ...prev,
            activeQuestionIndex,
            questions: nextQuestions,
          };
        });
        if (question?.timeLimit) {
          setQuestionTimeLeft(question.timeLimit);
        }
      });

      socket.on("hint-reveal", ({ questionIndex, hint }) => {
        if (!mounted) return;
        setRoom((prev) => {
          const revealed = new Set(prev?.revealedHints || []);
          revealed.add(questionIndex);
          const nextQuestions = [...(prev?.questions || [])];
          if (nextQuestions[questionIndex]) {
            nextQuestions[questionIndex] = {
              ...nextQuestions[questionIndex],
              hint,
              hintRevealed: true,
            };
          }
          return {
            ...prev,
            revealedHints: Array.from(revealed),
            questions: nextQuestions,
          };
        });
      });

      socket.on("pad-update", ({ content, padMode: nextMode, updatedBy }) => {
        if (!mounted) return;
        if (typeof content === "string") setPadContent(content);
        if (nextMode) setPadMode(nextMode);
        if (updatedBy) setPadUpdatedBy(updatedBy);
      });

      socket.on("private-note-saved", ({ savedAt }) => {
        if (mounted) setNoteSavedAt(savedAt);
      });

      socket.on("timer-start", ({ remaining }) => {
        if (!mounted) return;
        if (typeof remaining === "number") setQuestionTimeLeft(remaining);
        setTimerRunning(true);
      });

      socket.on("timer-pause", ({ remaining }) => {
        if (!mounted) return;
        if (typeof remaining === "number") setQuestionTimeLeft(remaining);
        setTimerRunning(false);
      });

      socket.on("candidate-tab-switch", () => {
        if (mounted && isInterviewer) {
          setTabSwitchAlert((c) => c + 1);
        }
      });

      socket.on("end-session", async () => {
        if (!mounted) return;
        setTimerRunning(false);
        stopAllMedia();
        try {
          const refreshed = await axiosClient.get(`/api/peer-interview/${roomId}`);
          if (refreshed.data?.data) {
            setRoom(refreshed.data.data);
          } else {
            setRoom((prev) => ({ ...prev, status: "ended" }));
          }
        } catch (err) {
          setRoom((prev) => ({ ...prev, status: "ended" }));
        }
      });
    };

    setupMediaAndConnections();

    return () => {
      mounted = false;
      if (padThrottleRef.current) clearTimeout(padThrottleRef.current);
      if (noteThrottleRef.current) clearTimeout(noteThrottleRef.current);
      socketRef.current?.emit("leave-room");
      socketRef.current?.disconnect();
      peerRef.current?.destroy();
      stopAllMedia();
    };
  }, [roomId]);

  // ======================================
  // 2. TIMERS & ANTI-CHEAT VISIBILITY
  // ======================================
  useEffect(() => {
    if (!timerRunning || room?.status !== "active") return;
    const interval = setInterval(() => {
      setQuestionTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, room?.status]);

  useEffect(() => {
    if (room?.status !== "active") return;
    const interval = setInterval(() => {
      setTotalElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [room?.status]);

  useEffect(() => {
    if (isInterviewer || room?.status !== "active") return;
    const onVisibilityChange = () => {
      if (document.hidden) {
        socketRef.current?.emit("tab-switch", { roomId });
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [isInterviewer, room?.status, roomId]);

  // ======================================
  // 3. LOCAL MEDIA CONTROLS
  // ======================================
  const toggleMic = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !micOn;
    stream.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  };

  const toggleCam = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !camOn;
    stream.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCamOn(next);
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      setScreenSharing(false);
      setLocalStream(localStreamRef.current);
      const videoTrack = localStreamRef.current?.getVideoTracks()?.[0];
      if (videoTrack && activeCallRef.current?.peerConnection) {
        const sender = activeCallRef.current.peerConnection
          .getSenders()
          .find((s) => s.track?.kind === "video");
        if (sender) sender.replaceTrack(videoTrack);
      }
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = displayStream;
      setScreenSharing(true);
      setLocalStream(displayStream);

      const screenTrack = displayStream.getVideoTracks()[0];
      if (screenTrack && activeCallRef.current?.peerConnection) {
        const sender = activeCallRef.current.peerConnection
          .getSenders()
          .find((s) => s.track?.kind === "video");
        if (sender) sender.replaceTrack(screenTrack);
      }

      screenTrack.onended = () => {
        setScreenSharing(false);
        setLocalStream(localStreamRef.current);
        const origTrack = localStreamRef.current?.getVideoTracks()?.[0];
        if (origTrack && activeCallRef.current?.peerConnection) {
          const sender = activeCallRef.current.peerConnection
            .getSenders()
            .find((s) => s.track?.kind === "video");
          if (sender) sender.replaceTrack(origTrack);
        }
      };
    } catch (err) {
      setScreenSharing(false);
    }
  };

  // ======================================
  // 4. PAD, PRIVATE NOTES & HOST CONTROLS
  // ======================================
  const handlePadChange = (nextText) => {
    setPadContent(nextText);
    if (padThrottleRef.current) clearTimeout(padThrottleRef.current);
    padThrottleRef.current = setTimeout(() => {
      socketRef.current?.emit("pad-update", {
        roomId,
        content: nextText,
        padMode,
      });
    }, 220);
  };

  const handlePadModeChange = (nextMode) => {
    setPadMode(nextMode);
    socketRef.current?.emit("pad-update", {
      roomId,
      content: padContent,
      padMode: nextMode,
    });
  };

  const handlePrivateNotesChange = (nextNotes) => {
    if (!isInterviewer) return;
    setPrivateNotes(nextNotes);
    if (noteThrottleRef.current) clearTimeout(noteThrottleRef.current);
    noteThrottleRef.current = setTimeout(() => {
      socketRef.current?.emit("private-note", {
        roomId,
        privateNotes: nextNotes,
      });
    }, 350);
  };

  const handleStartInterview = async () => {
    if (!isInterviewer) return;
    try {
      const res = await axiosClient.post("/api/peer-interview/start", { roomId });
      const startedRoom = res.data?.data;
      if (startedRoom) {
        setRoom(startedRoom);
      }
      const q0 = startedRoom?.questions?.[0] || room?.questions?.[0];
      socketRef.current?.emit("question-reveal", { roomId, questionIndex: 0 });
      socketRef.current?.emit("timer-start", {
        roomId,
        duration: q0?.timeLimit || 300,
        remaining: q0?.timeLimit || 300,
        questionIndex: 0,
      });
    } catch (err) {
      alert(err?.response?.data?.message || "Unable to start interview");
    }
  };

  const handleSelectQuestion = (idx) => {
    if (!isInterviewer) return;
    const q = room?.questions?.[idx];
    socketRef.current?.emit("question-reveal", { roomId, questionIndex: idx });
    socketRef.current?.emit("timer-start", {
      roomId,
      duration: q?.timeLimit || 300,
      remaining: q?.timeLimit || 300,
      questionIndex: idx,
    });
  };

  const handleNextQuestion = () => {
    if (!isInterviewer) return;
    const nextIdx = Math.min((room?.activeQuestionIndex || 0) + 1, (room?.questions?.length || 1) - 1);
    const nextQ = room?.questions?.[nextIdx];
    socketRef.current?.emit("next-question", { roomId });
    socketRef.current?.emit("timer-start", {
      roomId,
      duration: nextQ?.timeLimit || 300,
      remaining: nextQ?.timeLimit || 300,
      questionIndex: nextIdx,
    });
  };

  const handleRevealHint = (qIdx) => {
    if (!isInterviewer) return;
    socketRef.current?.emit("hint-reveal", { roomId, questionIndex: qIdx });
  };

  const handleToggleTimer = () => {
    if (!isInterviewer) return;
    const activeIdx = room?.activeQuestionIndex || 0;
    const q = room?.questions?.[activeIdx];
    if (timerRunning) {
      socketRef.current?.emit("timer-pause", {
        roomId,
        remaining: questionTimeLeft,
        questionIndex: activeIdx,
      });
    } else {
      socketRef.current?.emit("timer-start", {
        roomId,
        duration: q?.timeLimit || 300,
        remaining: questionTimeLeft,
        questionIndex: activeIdx,
      });
    }
  };

  const handleEndInterview = async () => {
    if (!isInterviewer) return;
    try {
      stopAllMedia();
      await axiosClient.post("/api/peer-interview/end", { roomId });
      socketRef.current?.emit("end-session", { roomId });
      setRoom((prev) => ({
        ...prev,
        status: "ended",
        privateNotes,
      }));
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to end interview");
    }
  };

  const handleCopyInvite = () => {
    const shareUrl = `${window.location.origin}/peer-interview?room=${roomId}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // ======================================
  // STEP 4: ENDED SESSION VIEW
  // ======================================
  if (room?.status === "ended") {
    return (
      <PeerFeedbackView
        room={room}
        role={role}
        initialRubric={rubric}
        onFeedbackSaved={(updatedRoom) => {
          if (updatedRoom) setRoom(updatedRoom);
        }}
        onBackToLobby={onExit}
        onBackToDashboard={() => navigate(user ? "/dashboard" : "/")}
      />
    );
  }

  // Room full / fatal error screen
  if (roomError) {
    return (
      <div className='min-h-screen bg-[#030305] text-white flex items-center justify-center p-4'>
        <div className='max-w-md w-full rounded-2xl bg-[#0A0B0D]/90 border border-rose-500/30 p-6 text-center space-y-4'>
          <FiAlertTriangle size={28} className='text-rose-400 mx-auto' />
          <h2 className='text-lg font-bold'>{roomError}</h2>
          <button
            type='button'
            onClick={onExit}
            className='rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white cursor-pointer'
          >
            Back to Lobby
          </button>
        </div>
      </div>
    );
  }

  const activeIdx = room?.activeQuestionIndex || 0;
  const activeQuestion = room?.questions?.[activeIdx];
  const candidateParticipant = participants.find((p) => p.role === "candidate");
  const interviewerParticipant = participants.find((p) => p.role === "interviewer");
  const candidateJoined = Boolean(candidateParticipant || room?.candidateName);
  const canStart = Boolean((room?.questions?.length || 0) >= 1 && candidateParticipant);
  const hintVisible =
    Boolean(activeQuestion?.hint) &&
    (activeQuestion?.hintRevealed || (room?.revealedHints || []).includes(activeIdx));

  return (
    <div className='relative min-h-screen bg-[#030305] text-white font-sans overflow-x-hidden'>
      <div className='fixed inset-0 bg-obsidian-grid opacity-70 pointer-events-none' />
      <div className='fixed -top-40 left-1/3 w-[560px] h-[380px] rounded-full bg-blue-600/[0.11] blur-[130px] pointer-events-none' />

      {/* Top Room Header */}
      <header className='sticky top-0 z-30 border-b border-white/[0.08] bg-[#030305]/85 backdrop-blur-xl'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3'>
          <div className='flex items-center gap-2.5 min-w-0'>
            <button
              type='button'
              onClick={onExit}
              className='inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer'
            >
              <FiArrowLeft size={13} />
              <span className='hidden sm:inline'>Lobby</span>
            </button>

            <span className='font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-cyan-300'>
              {roomId}
            </span>

            <span
              className={`hidden sm:inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                isInterviewer
                  ? "bg-blue-500/10 border-blue-500/30 text-cyan-300"
                  : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
              }`}
            >
              {isInterviewer ? "Interviewer" : "Candidate"} · {room?.roleType}
            </span>
          </div>

          <div className='flex items-center gap-2'>
            {isInterviewer && tabSwitchAlert > 0 && (
              <span className='inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 text-[10px] font-semibold text-amber-300'>
                <FiAlertTriangle size={11} /> Tab Switch ({tabSwitchAlert})
              </span>
            )}

            <div className='hidden md:flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs'>
              <FiClock size={13} className='text-cyan-300' />
              <span className='font-mono-code text-white font-semibold'>
                {formatDuration(questionTimeLeft)}
              </span>
              <span className='text-zinc-500 font-mono-code text-[10px]'>
                / Total {formatDuration(totalElapsed)}
              </span>
            </div>

            <button
              type='button'
              onClick={handleCopyInvite}
              className='inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white transition cursor-pointer'
            >
              {copiedLink ? <FiCheck size={13} className='text-[#00D89E]' /> : <FiCopy size={13} className='text-cyan-300' />}
              <span className='hidden sm:inline'>{copiedLink ? "Link Copied" : "Share Link"}</span>
            </button>

            {isInterviewer && (
              <button
                type='button'
                onClick={() => setMobileSheetOpen(true)}
                className='lg:hidden inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer'
              >
                <FiSliders size={13} /> Console
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Live Room Workspace */}
      <main className='relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5'>
        {/* Waiting Room Banner (Before Host Starts) */}
        {room?.status === "waiting" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className='rounded-2xl p-[1px] bg-gradient-to-r from-cyan-500/35 via-blue-500/25 to-indigo-500/35'
          >
            <div className='rounded-2xl bg-[#090B12]/95 backdrop-blur-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
              {isInterviewer ? (
                <>
                  <div>
                    <div className='flex items-center gap-2 text-xs font-semibold text-cyan-300 mb-1'>
                      <FiUsers size={14} />
                      <span>
                        {candidateParticipant
                          ? `Candidate joined (${candidateParticipant.name})`
                          : "Waiting for candidate to join via share link..."}
                      </span>
                    </div>
                    <p className='text-xs text-zinc-400'>
                      {room?.questions?.length || 0} question(s) queued.{" "}
                      {!candidateParticipant
                        ? "Share the invite link; Start Interview unlocks once candidate joins."
                        : "Ready to start and reveal Question 1."}
                    </p>
                  </div>
                  <button
                    type='button'
                    disabled={!canStart}
                    onClick={handleStartInterview}
                    className='shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_22px_rgba(59,130,246,0.38)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer'
                  >
                    <FiPlay size={13} /> Start Interview
                  </button>
                </>
              ) : (
                <div className='flex items-center gap-3'>
                  <div className='w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-300 shrink-0'>
                    <FiClock size={16} className='animate-pulse' />
                  </div>
                  <div>
                    <p className='text-sm font-bold text-white'>
                      Interviewer is preparing questions…
                    </p>
                    <p className='text-xs text-zinc-400 mt-0.5'>
                      Waiting for {room?.hostName || "the interviewer"} to start the live session. Your camera &amp; mic are ready.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Shared Question Panel (Top) */}
        {room?.status === "active" && activeQuestion && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-blue-500/30 p-5 shadow-[0_0_30px_rgba(59,130,246,0.12)]'
          >
            <div className='flex flex-wrap items-center justify-between gap-2 mb-2.5'>
              <div className='flex items-center gap-2'>
                <span className='font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-cyan-300'>
                  Question {activeIdx + 1} of {room?.totalQuestions || room?.questions?.length || 1}
                </span>
                <span className='text-[11px] font-mono-code text-zinc-400'>
                  {activeQuestion.marks || 10} pts
                </span>
              </div>
              <div className='flex items-center gap-1.5 font-mono-code text-xs text-cyan-300'>
                <FiClock size={13} />
                <span>{formatDuration(questionTimeLeft)}</span>
              </div>
            </div>

            <p className='text-sm sm:text-base font-semibold text-white leading-relaxed'>
              {activeQuestion.text}
            </p>

            {hintVisible && (
              <div className='mt-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 px-3.5 py-2.5 flex items-start gap-2'>
                <FiHelpCircle size={14} className='text-indigo-300 shrink-0 mt-0.5' />
                <p className='text-xs text-indigo-200'>
                  <strong className='text-indigo-100'>Hint:</strong> {activeQuestion.hint}
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Main Split Grid: Video Cabins + SharedPad | InterviewerPanel */}
        <div className={`grid grid-cols-1 ${isInterviewer ? "lg:grid-cols-12" : ""} gap-5`}>
          <div className={`${isInterviewer ? "lg:col-span-8" : ""} space-y-5`}>
            {/* Split Video Cabins (Mobile stacked, Tablet/Desktop side-by-side) */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <VideoCabin
                title='INTERVIEWER CABIN'
                roleLabel='Interviewer'
                participantName={interviewerParticipant?.name || room?.hostName || "Interviewer"}
                stream={isInterviewer ? localStream : remoteStream}
                muted={isInterviewer}
                isLocal={isInterviewer}
                micOn={isInterviewer ? micOn : true}
                camOn={isInterviewer ? camOn : Boolean(remoteStream)}
                screenSharing={isInterviewer ? screenSharing : false}
                connected={isInterviewer ? true : peerConnected || Boolean(interviewerParticipant)}
                onToggleMic={toggleMic}
                onToggleCam={toggleCam}
                onToggleScreenShare={toggleScreenShare}
              />

              <VideoCabin
                title='CANDIDATE CABIN'
                roleLabel='Candidate'
                participantName={
                  candidateParticipant?.name ||
                  room?.candidateName ||
                  (isInterviewer ? "Waiting for Candidate" : participantName)
                }
                stream={!isInterviewer ? localStream : remoteStream}
                muted={!isInterviewer}
                isLocal={!isInterviewer}
                micOn={!isInterviewer ? micOn : true}
                camOn={!isInterviewer ? camOn : Boolean(remoteStream)}
                screenSharing={!isInterviewer ? screenSharing : false}
                connected={!isInterviewer ? true : peerConnected || candidateJoined}
                onToggleMic={toggleMic}
                onToggleCam={toggleCam}
                onToggleScreenShare={toggleScreenShare}
              />
            </div>

            {/* Shared Notepad / Code Pad */}
            <SharedPad
              content={padContent}
              padMode={padMode}
              onChangeContent={handlePadChange}
              onChangeMode={handlePadModeChange}
              lastUpdatedBy={padUpdatedBy}
            />
          </div>

          {/* Desktop Interviewer-Only Console */}
          {isInterviewer && (
            <div className='hidden lg:block lg:col-span-4'>
              <InterviewerPanel
                questions={room?.questions || []}
                activeQuestionIndex={activeIdx}
                revealedHints={room?.revealedHints || []}
                privateNotes={privateNotes}
                onChangePrivateNotes={handlePrivateNotesChange}
                noteSavedAt={noteSavedAt}
                rubric={rubric}
                onChangeRubric={setRubric}
                timerRunning={timerRunning}
                onToggleTimer={handleToggleTimer}
                onSelectQuestion={handleSelectQuestion}
                onNextQuestion={handleNextQuestion}
                onRevealHint={handleRevealHint}
                onEndInterview={handleEndInterview}
                status={room?.status || "waiting"}
                canStart={canStart}
                onStartInterview={handleStartInterview}
              />
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Sheet for Interviewer-Only Panel */}
      <AnimatePresence>
        {isInterviewer && mobileSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className='fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden'
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className='fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-[#070910] border-t border-white/15 p-4 lg:hidden'
            >
              <div className='flex items-center justify-between mb-3 px-1'>
                <span className='text-xs font-bold uppercase tracking-wider text-cyan-300'>
                  Interviewer Panel
                </span>
                <button
                  type='button'
                  onClick={() => setMobileSheetOpen(false)}
                  className='p-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-white cursor-pointer'
                >
                  <FiX size={16} />
                </button>
              </div>
              <InterviewerPanel
                questions={room?.questions || []}
                activeQuestionIndex={activeIdx}
                revealedHints={room?.revealedHints || []}
                privateNotes={privateNotes}
                onChangePrivateNotes={handlePrivateNotesChange}
                noteSavedAt={noteSavedAt}
                rubric={rubric}
                onChangeRubric={setRubric}
                timerRunning={timerRunning}
                onToggleTimer={handleToggleTimer}
                onSelectQuestion={handleSelectQuestion}
                onNextQuestion={handleNextQuestion}
                onRevealHint={handleRevealHint}
                onEndInterview={handleEndInterview}
                status={room?.status || "waiting"}
                canStart={canStart}
                onStartInterview={handleStartInterview}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PeerRoom;
