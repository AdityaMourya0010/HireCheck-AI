import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiMessageSquare,
  FiArrowRight,
  FiMic,
  FiMicOff,
  FiCamera,
  FiCameraOff,
  FiCode,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Timer from './Timer';
import CodeEditor from './CodeEditor';
import maleVideo from '../../assets/male-ai.mp4';
import femaleVideo from '../../assets/female-ai.mp4';
import { submitAnswer } from '../../apis/interview.api';

function Step2interview({ interviewData, user }) {
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [question, setQuestion] = useState(interviewData?.question || {});
  const [timeLeft, setTimeLeft] = useState(interviewData?.question?.timer || 60);
  const [timerActive, setTimerActive] = useState(true);

  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [voiceGender, setVoiceGender] = useState("female");
  const [introSpoken, setIntroSpoken] = useState(false);

  const aiVideoRef = useRef(null);
  const userVideoRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);
  const isMountedRef = useRef(true);
  const micOnRef = useRef(false);
  const speechSessionRef = useRef(0);
  const speakTimeoutRef = useRef(null);
  const resolveSpeechRef = useRef(null);
  const delayTimersRef = useRef(new Set());
  const spokenQuestionRef = useRef(null);
  const isSubmittingRef = useRef(false);

  const videoSource = voiceGender === "female" ? femaleVideo : maleVideo;
  const progress = ((currentIndex + 1) / (interviewData?.totalQuestions || 1)) * 100;

  useEffect(() => {
    micOnRef.current = micOn;
  }, [micOn]);

  const waitMs = (ms, sessionId) =>
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        delayTimersRef.current.delete(timer);
        resolve(
          isMountedRef.current &&
            (sessionId === undefined || sessionId === speechSessionRef.current)
        );
      }, ms);
      delayTimersRef.current.add(timer);
    });

  const clearPendingDelays = () => {
    delayTimersRef.current.forEach((timer) => clearTimeout(timer));
    delayTimersRef.current.clear();
  };

  const startAiVideo = () => {
    const video = aiVideoRef.current;
    if (!video) return;
    video.loop = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  };

  const stopAiVideo = (reset = true) => {
    const video = aiVideoRef.current;
    if (video) {
      video.pause();
      if (reset) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors before video metadata is loaded
        }
      }
    }
    if (isMountedRef.current) {
      setIsAIPlaying(false);
    }
  };

  const cancelSpeech = () => {
    speechSessionRef.current += 1;

    if (speakTimeoutRef.current) {
      clearTimeout(speakTimeoutRef.current);
      speakTimeoutRef.current = null;
    }

    clearPendingDelays();

    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis cancel errors
      }
    }

    stopAiVideo(true);

    if (isMountedRef.current) {
      setSubtitle("");
    }

    if (resolveSpeechRef.current) {
      const resolvePending = resolveSpeechRef.current;
      resolveSpeechRef.current = null;
      resolvePending();
    }
  };

  useEffect(() => {
    const loadVoices = () => {
      if (!window.speechSynthesis) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      const female = voices.find((v) => /zira|samantha|female/i.test(v.name));
      const male = voices.find((v) => /david|mark|male/i.test(v.name));

      if (female) {
        setSelectedVoice(female);
        setVoiceGender("female");
      } else if (male) {
        setSelectedVoice(male);
        setVoiceGender("male");
      } else {
        setSelectedVoice(voices[0]);
        setVoiceGender("female");
      }
    };

    loadVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelSpeech();
      stopMic();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const speakText = (text) => {
    cancelSpeech();

    const trimmed = text?.trim();
    if (!window.speechSynthesis || !trimmed) {
      return Promise.resolve();
    }

    const sessionId = speechSessionRef.current;

    return new Promise((resolve) => {
      let settled = false;

      const cancelFinish = () => finish(true);

      const finish = (resetSubtitle = true) => {
        if (settled) return;
        settled = true;

        if (resolveSpeechRef.current === cancelFinish) {
          resolveSpeechRef.current = null;
        }

        if (sessionId === speechSessionRef.current) {
          stopAiVideo(true);
          if (micOnRef.current) startMic();
          if (resetSubtitle && isMountedRef.current) {
            setSubtitle("");
          }
        }

        resolve();
      };

      resolveSpeechRef.current = cancelFinish;

      speakTimeoutRef.current = setTimeout(() => {
        speakTimeoutRef.current = null;

        if (!isMountedRef.current || sessionId !== speechSessionRef.current) {
          finish(false);
          return;
        }

        try {
          const utter = new SpeechSynthesisUtterance(trimmed);

          if (selectedVoice) {
            utter.voice = selectedVoice;
          }
          utter.rate = 0.92;
          utter.pitch = 1.05;
          utter.volume = 1;

          utter.onstart = () => {
            if (!isMountedRef.current || sessionId !== speechSessionRef.current) return;
            stopMic();
            setIsAIPlaying(true);
            startAiVideo();
          };

          utter.onend = () => {
            if (sessionId !== speechSessionRef.current) {
              finish(false);
              return;
            }
            stopAiVideo(true);
            if (micOnRef.current) startMic();

            const clearTimer = setTimeout(() => {
              delayTimersRef.current.delete(clearTimer);
              finish(true);
            }, 250);
            delayTimersRef.current.add(clearTimer);
          };

          utter.onerror = () => {
            finish(sessionId === speechSessionRef.current);
          };

          setSubtitle(trimmed);
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
          window.speechSynthesis.speak(utter);
        } catch {
          finish(true);
        }
      }, 100);
    });
  };

  useEffect(() => {
    if (!selectedVoice || introSpoken) return;

    let active = true;
    setIntroSpoken(true);
    spokenQuestionRef.current = question?.question || null;

    const runIntro = async () => {
      const ok1 = await waitMs(800);
      if (!active || !isMountedRef.current || !ok1) return;

      const firstName = user?.name?.split(" ")[0] || "Candidate";
      await speakText(`Welcome ${firstName}! Let's begin your interview.`);

      if (!active || !isMountedRef.current) return;
      const ok2 = await waitMs(500, speechSessionRef.current);
      if (!active || !isMountedRef.current || !ok2) return;

      await speakText(question?.question);
    };

    runIntro();

    return () => {
      active = false;
    };
  }, [selectedVoice]);

  useEffect(() => {
    setQuestion(interviewData.question);
    setCurrentIndex(interviewData.currentQuestion);
    setTimeLeft(interviewData.question.timer || 60);
  }, [interviewData]);

  useEffect(() => {
    if (!selectedVoice || !introSpoken || !question?.question) return;
    if (spokenQuestionRef.current === question.question) return;

    let active = true;
    spokenQuestionRef.current = question.question;
    cancelSpeech();

    const speakQuestion = async () => {
      const ok = await waitMs(400, speechSessionRef.current);
      if (!active || !isMountedRef.current || !ok) return;
      await speakText(question.question);
    };

    speakQuestion();

    return () => {
      active = false;
      cancelSpeech();
    };
  }, [question, selectedVoice, introSpoken]);

  useEffect(() => {
    setTimeLeft(question.timer || 60);
    setTimerActive(true);
  }, [question]);

  useEffect(() => {
    if (timeLeft <= 0 || !timerActive) return;
    const t = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, timerActive]);

  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) return;
    const rec = new window.webkitSpeechRecognition();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const t = e.results[e.results.length - 1][0].transcript;
      setAnswer((prev) => (prev ? prev + " " + t : t));
    };
    recognitionRef.current = rec;
  }, []);

  const startMic = () => {
    try {
      recognitionRef.current?.start();
    } catch {
      // Ignore InvalidStateError if recognition is already active
    }
  };
  const stopMic = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore errors if recognition is not running
    }
  };
  const toggleMic = () => {
    if (micOn) stopMic();
    else startMic();
    setMicOn(!micOn);
  };

  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        setCameraOn(true);
      } catch (error) {
        setCameraOn(false);
      }
    }
  };

  useEffect(() => {
    if (cameraOn && streamRef.current && userVideoRef.current) {
      userVideoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  useEffect(() => {
    if (timeLeft !== 0 || isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    const autoSubmit = async () => {
      setTimerActive(false);
      cancelSpeech();
      await speakText("Time is up. Submitting your answer now.");
      if (!isMountedRef.current) return;

      const finalAnswer = answer.trim() || "No answer provided . Time over.";
      setLoading(true);

      try {
        const res = await submitAnswer({
          interviewId: interviewData.interviewId,
          answer: finalAnswer
        });

        if (!isMountedRef.current) return;

        if (!res) {
          alert("Backend server is down or an error occurred. Please check the console.");
          setLoading(false);
          setTimerActive(true);
          isSubmittingRef.current = false;
          return;
        }

        if (res.completed) {
          setFeedback(res.feedback);
          await waitMs(400);
          if (!isMountedRef.current) return;
          await speakText(
            res.feedback?.feedback || "Great job! Your interview is complete. Preparing your report now."
          );
          if (!isMountedRef.current) return;
          cancelSpeech();
          setLoading(false);
          isSubmittingRef.current = false;
          navigate(`/interview/${interviewData.interviewId}/report`);
          return;
        }

        setFeedback(res.feedback);
        await waitMs(400);
        if (!isMountedRef.current) return;
        await speakText(
          res.feedback?.feedback || "Noted your answer. Let's move to the next question."
        );

        if (!isMountedRef.current) return;
        cancelSpeech();
        setLoading(false);
        setQuestion(res.question);
        setCurrentIndex(res.currentQuestion);
        setAnswer("");
        setFeedback(null);
        isSubmittingRef.current = false;
      } catch (error) {
        console.log(error);
        if (isMountedRef.current) {
          setLoading(false);
        }
        isSubmittingRef.current = false;
      }
    };

    autoSubmit();
  }, [timeLeft]);

  const submit = async () => {
    if (!answer.trim() || loading || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setTimerActive(false);
    cancelSpeech();
    setLoading(true);

    try {
      const res = await submitAnswer({
        interviewId: interviewData.interviewId,
        answer
      });

      if (!isMountedRef.current) return;

      if (!res) {
        alert("Backend server is down or an error occurred. Please check the console.");
        setLoading(false);
        setTimerActive(true);
        isSubmittingRef.current = false;
        return;
      }

      if (res.completed) {
        setFeedback(res.feedback);
        await waitMs(400);
        if (!isMountedRef.current) return;
        await speakText(
          res.feedback?.feedback || "Great job! Your interview is complete. Preparing your report now."
        );
        if (!isMountedRef.current) return;
        cancelSpeech();
        setLoading(false);
        isSubmittingRef.current = false;
        navigate(`/interview/${interviewData.interviewId}/report`);
        return;
      }

      setFeedback(res.feedback);
      await waitMs(400);
      if (!isMountedRef.current) return;
      await speakText(
        res.feedback?.feedback || "Noted your answer. Let's move to the next question."
      );

      if (!isMountedRef.current) return;
      cancelSpeech();
      setLoading(false);
      setQuestion(res.question);
      setCurrentIndex(res.currentQuestion);
      setAnswer("");
      setFeedback(null);
      isSubmittingRef.current = false;
    } catch (error) {
      console.log(error);
      if (isMountedRef.current) {
        setLoading(false);
      }
      isSubmittingRef.current = false;
    }
  };

  const handleSubmitCode = (code) => {
    setAnswer((prev) => {
      const separator = prev.trim() ? "\n\n --- Code --- \n" : "--- Code ---\n";
      return prev + separator + code;
    });
    setCodeOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#030305] text-white flex items-center justify-center p-3 sm:p-5 font-sans overflow-x-hidden">
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed -top-36 left-1/4 w-[520px] h-[400px] rounded-full bg-blue-600/[0.12] blur-[130px] pointer-events-none' />
      <div className='fixed bottom-0 right-1/4 w-[420px] h-[360px] rounded-full bg-indigo-600/[0.1] blur-[130px] pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-6xl rounded-2xl p-[1px] bg-gradient-to-br from-cyan-500/25 via-blue-500/20 to-indigo-500/25 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        <div className="bg-[#0A0B0D]/90 backdrop-blur-2xl rounded-2xl overflow-hidden grid lg:grid-cols-[36%_64%]">
          {/* LEFT SIDE (Video & Controls) */}
          <div className='flex flex-col border-b lg:border-b-0 lg:border-r border-white/[0.08] p-4 sm:p-5 gap-3.5 bg-gradient-to-b from-blue-950/15 to-transparent'>
            <div className='relative rounded-xl overflow-hidden bg-black border border-white/10 aspect-video'>
              <video ref={aiVideoRef} src={videoSource} loop playsInline muted preload="auto" className="w-full h-full object-cover" />
              {isAIPlaying && (
                <div className='absolute bottom-2.5 left-2.5 flex items-center gap-2 bg-[#06080F]/85 backdrop-blur-md border border-blue-500/30 rounded-full px-3 py-1'>
                  <div className='flex gap-0.5 items-end h-3'>
                    {[1, 2, 3].map(i => (
                      <motion.div
                        key={i}
                        className="w-0.5 bg-cyan-400 rounded-full"
                        animate={{ height: ["4px", "12px", "4px"] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                  <span className='text-[10px] font-medium text-cyan-200'>AI Speaking</span>
                </div>
              )}
            </div>

            <div className='min-h-[52px] flex items-center'>
              <AnimatePresence>
                {subtitle && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className='w-full rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5'
                  >
                    <p className='text-xs text-zinc-200 leading-relaxed text-center'>{subtitle}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className='relative rounded-xl overflow-hidden bg-white/[0.03] border border-white/10 aspect-video flex items-center justify-center'>
              {cameraOn ? (
                <>
                  <video ref={userVideoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                  <div className='absolute top-2.5 left-2.5 bg-[#06080F]/80 backdrop-blur-md border border-white/15 rounded-full px-2.5 py-0.5'>
                    <span className="text-[10px] text-zinc-200">You</span>
                  </div>
                </>
              ) : (
                <div className='flex flex-col items-center gap-2'>
                  <div className='w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_24px_rgba(59,130,246,0.35)]'>
                    <span className='text-2xl font-bold text-white'>{user?.name?.charAt(0).toUpperCase() || "U"}</span>
                  </div>
                  <span className='text-xs text-zinc-400'>{user?.name?.split(" ")[0] || "Candidate"}</span>
                </div>
              )}
            </div>

            <div className='flex items-center gap-2.5 pt-1'>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleMic}
                title={micOn ? "Mute microphone" : "Enable microphone"}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition cursor-pointer ${
                  micOn
                    ? "bg-blue-500/20 text-cyan-300 border-blue-500/40 shadow-[0_0_16px_rgba(59,130,246,0.25)]"
                    : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                }`}
              >
                {micOn ? <FiMic size={16} /> : <FiMicOff size={16} />}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleCamera}
                title={cameraOn ? "Turn off camera" : "Turn on camera"}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition cursor-pointer ${
                  cameraOn
                    ? "bg-blue-500/20 text-cyan-300 border-blue-500/40 shadow-[0_0_16px_rgba(59,130,246,0.25)]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {cameraOn ? <FiCamera size={16} /> : <FiCameraOff size={16} />}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setCodeOpen(true)}
                className="flex-1 h-10 rounded-xl flex items-center justify-center gap-2 border border-white/10 bg-white/5 text-zinc-200 hover:text-cyan-300 hover:border-blue-400/45 transition text-xs font-medium cursor-pointer"
              >
                <FiCode size={15} />
                <span>Open Code Editor</span>
              </motion.button>
            </div>
          </div>

          {/* RIGHT SIDE (Question, Timer, Answer) */}
          <div className="flex flex-col p-5 sm:p-6 relative">
            {/* Header */}
            <div className="flex justify-between items-start gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-[0_0_16px_rgba(59,130,246,0.35)]">
                    <FiMessageSquare size={14} />
                  </div>
                  <span className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    Question {currentIndex + 1}
                  </span>
                </div>
                <p className="text-white text-sm sm:text-base font-medium leading-7 max-w-2xl">
                  {question?.question}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <Timer timeLeft={timeLeft} totalTime={question?.timer || 60} />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-3">
              <div className="flex justify-between text-[11px] font-mono-code text-zinc-400 mb-1.5">
                <span>Session Progress</span>
                <span className="text-cyan-300">{currentIndex + 1}/{interviewData?.totalQuestions || 10}</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(59,130,246,0.45)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Textarea */}
            <div className="flex-1 flex flex-col min-h-0 mt-5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Your Answer
              </label>
              <textarea
                onChange={(e) => setAnswer(e.target.value)}
                value={answer}
                rows={6}
                onKeyDown={(e) => {
                  if (e.ctrlKey && e.key === "Enter" && answer.trim() && !loading) submit();
                }}
                placeholder="Write your answer here... or speak while mic is active"
                className="flex-1 w-full rounded-xl bg-white/5 border border-white/10 p-4 text-sm text-white outline-none resize-none focus:border-blue-400/60 focus:bg-white/[0.07] transition placeholder-zinc-500"
              />
            </div>

            {/* Feedback */}
            <div className="mt-3">
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="rounded-xl border border-blue-500/25 bg-blue-500/10 p-4 max-h-40 overflow-y-auto"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-300 mb-1.5">
                      AI Feedback
                    </p>
                    <p className="text-sm text-zinc-200 leading-6">{feedback.feedback}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/[0.08]">
              <span className="text-xs text-zinc-500 hidden sm:block">
                Press <span className="mx-1 rounded-md bg-white/10 border border-white/10 px-2 py-0.5 text-zinc-200 font-mono-code text-[10px]">Ctrl+Enter</span> to Submit
              </span>
              <motion.button
                whileHover={{ scale: loading || !answer.trim() ? 1 : 1.02 }}
                whileTap={{ scale: loading || !answer.trim() ? 1 : 0.98 }}
                onClick={submit}
                disabled={loading || !answer.trim()}
                className="ml-auto h-11 min-w-[165px] justify-center px-5 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-sm font-bold flex items-center gap-2 shadow-[0_0_22px_rgba(59,130,246,0.35)] border border-blue-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {loading ? "Submitting..." : <><FiArrowRight size={15} /> Submit Answer</>}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {codeOpen && <CodeEditor onClose={() => setCodeOpen(false)} onSubmitCode={handleSubmitCode} />}
    </div>
  );
}

export default Step2interview;
