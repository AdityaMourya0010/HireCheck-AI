import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  FiStar,
  FiCheckCircle,
  FiArrowLeft,
  FiAward,
  FiTrendingUp,
  FiTarget,
  FiFileText,
  FiSend,
} from 'react-icons/fi';
import axiosClient from '../../utils/axios';

const RUBRIC_CRITERIA = [
  { key: "communication", label: "Communication" },
  { key: "problemSolving", label: "Problem Solving" },
  { key: "depth", label: "Technical Depth" },
  { key: "confidence", label: "Confidence" },
];

function PeerFeedbackView({
  room,
  role,
  initialRubric,
  onFeedbackSaved,
  onBackToLobby,
  onBackToDashboard,
}) {
  const existingFeedback = room?.feedback || {};
  const isAlreadySubmitted = Boolean(existingFeedback?.submittedAt);

  const [rating, setRating] = useState(existingFeedback.rating || 4);
  const [rubric, setRubric] = useState({
    communication: existingFeedback.rubric?.communication || initialRubric?.communication || 4,
    problemSolving: existingFeedback.rubric?.problemSolving || initialRubric?.problemSolving || 4,
    depth: existingFeedback.rubric?.depth || initialRubric?.depth || 4,
    confidence: existingFeedback.rubric?.confidence || initialRubric?.confidence || 4,
  });
  const [strengths, setStrengths] = useState(existingFeedback.strengths || "");
  const [improvements, setImprovements] = useState(existingFeedback.improvements || "");
  const [summary, setSummary] = useState(existingFeedback.summary || "");
  const [perQuestionNotes, setPerQuestionNotes] = useState(() =>
    (room?.questions || []).map((q, idx) => ({
      questionIndex: idx,
      questionText: q.text,
      note:
        existingFeedback.perQuestionNotes?.find((n) => n.questionIndex === idx)?.note || "",
    }))
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(isAlreadySubmitted);
  const [error, setError] = useState("");

  const handleNoteChange = (idx, value) => {
    setPerQuestionNotes((prev) =>
      prev.map((item) => (item.questionIndex === idx ? { ...item, note: value } : item))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await axiosClient.post("/api/peer-interview/feedback", {
        roomId: room.roomId,
        rating,
        rubric,
        strengths,
        improvements,
        perQuestionNotes,
        summary,
      });
      setSubmitted(true);
      onFeedbackSaved?.(response.data?.data);
    } catch (err) {
      console.error("Feedback submit error:", err);
      setError(err?.response?.data?.message || "Failed to save feedback");
    } finally {
      setSubmitting(false);
    }
  };

  // ======================================
  // CANDIDATE VIEW: Simple "Interview Ended" summary (NO private notes)
  // ======================================
  if (role !== "interviewer") {
    const publicFeedback = room?.feedback || {};
    const hasFeedback = Boolean(publicFeedback?.submittedAt);

    return (
      <div className='relative min-h-screen bg-[#030305] text-white flex items-center justify-center p-4 sm:p-6 font-sans overflow-x-hidden'>
        <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
        <div className='fixed -top-32 left-1/2 -translate-x-1/2 w-[540px] h-[380px] rounded-full bg-blue-600/[0.13] blur-[130px] pointer-events-none' />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className='relative z-10 w-full max-w-2xl rounded-2xl p-[1px] bg-gradient-to-br from-cyan-500/30 via-blue-500/20 to-indigo-500/30 shadow-[0_24px_80px_rgba(0,0,0,0.75)]'
        >
          <div className='rounded-2xl bg-[#0A0B0D]/90 backdrop-blur-2xl p-6 sm:p-8 space-y-6'>
            <div className='text-center'>
              <div className='w-14 h-14 mx-auto rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-[#00D89E] mb-4'>
                <FiCheckCircle size={26} />
              </div>
              <span className='inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-2'>
                Session Completed · {room?.roomId}
              </span>
              <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-white'>
                Interview Ended
              </h1>
              <p className='text-xs sm:text-sm text-zinc-400 mt-1.5'>
                Thank you for participating, <span className='text-white font-semibold'>{room?.candidateName || "Candidate"}</span>. Hosted by{" "}
                <span className='text-cyan-300 font-medium'>{room?.hostName}</span> ({room?.roleType}).
              </p>
            </div>

            {hasFeedback ? (
              <div className='space-y-4'>
                <div className='rounded-xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between'>
                  <div>
                    <p className='text-[11px] uppercase tracking-wider text-zinc-400'>Overall Rating</p>
                    <p className='text-xl font-extrabold text-white mt-0.5'>{publicFeedback.rating} / 5</p>
                  </div>
                  <div className='flex items-center gap-1'>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <FiStar
                        key={s}
                        size={18}
                        className={s <= (publicFeedback.rating || 0) ? "text-amber-400 fill-amber-400" : "text-zinc-700"}
                      />
                    ))}
                  </div>
                </div>

                {publicFeedback.summary && (
                  <div className='rounded-xl bg-blue-500/[0.06] border border-blue-500/20 p-4'>
                    <p className='text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-1.5'>Session Summary</p>
                    <p className='text-xs sm:text-sm text-zinc-200 leading-relaxed'>{publicFeedback.summary}</p>
                  </div>
                )}

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                  {publicFeedback.strengths && (
                    <div className='rounded-xl bg-white/[0.03] border border-white/10 p-4'>
                      <p className='text-xs font-bold text-[#00D89E] mb-1.5 flex items-center gap-1.5'>
                        <FiTrendingUp size={13} /> Strengths
                      </p>
                      <p className='text-xs text-zinc-300 leading-relaxed whitespace-pre-line'>{publicFeedback.strengths}</p>
                    </div>
                  )}
                  {publicFeedback.improvements && (
                    <div className='rounded-xl bg-white/[0.03] border border-white/10 p-4'>
                      <p className='text-xs font-bold text-amber-300 mb-1.5 flex items-center gap-1.5'>
                        <FiTarget size={13} /> Areas to Improve
                      </p>
                      <p className='text-xs text-zinc-300 leading-relaxed whitespace-pre-line'>{publicFeedback.improvements}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className='rounded-xl bg-white/[0.03] border border-white/10 p-5 text-center'>
                <p className='text-xs sm:text-sm text-zinc-300'>
                  Your interviewer has ended the live call and may share summary feedback shortly.
                </p>
              </div>
            )}

            <div className='flex flex-col sm:flex-row items-center justify-center gap-3 pt-2'>
              <button
                type='button'
                onClick={onBackToLobby}
                className='w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white transition cursor-pointer'
              >
                <FiArrowLeft size={14} /> Peer Interview Lobby
              </button>
              <button
                type='button'
                onClick={onBackToDashboard}
                className='w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] transition cursor-pointer'
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ======================================
  // INTERVIEWER VIEW: Feedback Form & Per-Question Notes
  // ======================================
  return (
    <div className='relative min-h-screen bg-[#030305] text-white py-10 px-4 sm:px-6 font-sans overflow-x-hidden'>
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed -top-32 left-1/3 w-[540px] h-[380px] rounded-full bg-blue-600/[0.12] blur-[130px] pointer-events-none' />

      <div className='relative z-10 max-w-4xl mx-auto'>
        <div className='flex flex-wrap items-center justify-between gap-3 mb-6'>
          <div>
            <span className='inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 mb-2'>
              Session Ended · {room?.roomId}
            </span>
            <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-white'>
              Interviewer Feedback &amp; Scorecard
            </h1>
            <p className='text-xs sm:text-sm text-zinc-400 mt-1'>
              Candidate: <span className='text-white font-semibold'>{room?.candidateName || "Guest Candidate"}</span> · Private notes remain hidden from the candidate.
            </p>
          </div>

          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={onBackToLobby}
              className='inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:text-white transition cursor-pointer'
            >
              <FiArrowLeft size={13} /> Lobby
            </button>
            <button
              type='button'
              onClick={onBackToDashboard}
              className='inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:text-white transition cursor-pointer'
            >
              Dashboard
            </button>
          </div>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className='rounded-2xl bg-[#0A0B0D]/90 backdrop-blur-xl border border-blue-500/30 p-8 text-center shadow-[0_0_40px_rgba(59,130,246,0.16)] space-y-4'
          >
            <div className='w-14 h-14 mx-auto rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-[#00D89E]'>
              <FiCheckCircle size={26} />
            </div>
            <h2 className='text-xl font-extrabold text-white'>Feedback Saved to Session</h2>
            <p className='text-xs sm:text-sm text-zinc-400 max-w-md mx-auto'>
              Your evaluation, rubric ratings, and summary have been stored. The candidate only sees the public summary without your private observations.
            </p>
            <div className='flex items-center justify-center gap-3 pt-2'>
              <button
                type='button'
                onClick={() => setSubmitted(false)}
                className='rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white transition cursor-pointer'
              >
                Edit Feedback
              </button>
              <button
                type='button'
                onClick={onBackToDashboard}
                className='rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] transition cursor-pointer'
              >
                Back to Dashboard
              </button>
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className='space-y-5'>
            {error && (
              <div className='rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-300'>
                {error}
              </div>
            )}

            {/* Overall Rating & Rubric */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
              <div className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-5'>
                <p className='text-xs font-bold uppercase tracking-wider text-cyan-300 mb-3 flex items-center gap-1.5'>
                  <FiAward size={14} /> Overall Rating
                </p>
                <div className='flex items-center gap-2'>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type='button'
                      onClick={() => setRating(star)}
                      className='p-1 cursor-pointer transition-transform hover:scale-110'
                    >
                      <FiStar
                        size={24}
                        className={
                          star <= rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-zinc-600 hover:text-zinc-400"
                        }
                      />
                    </button>
                  ))}
                  <span className='ml-2 text-sm font-bold text-white'>{rating} / 5</span>
                </div>

                {room?.privateNotes && (
                  <div className='mt-5 rounded-xl bg-white/[0.03] border border-white/10 p-3.5'>
                    <p className='text-[10px] font-semibold uppercase tracking-wider text-amber-300 mb-1'>
                      Your Live Private Notes (Reference)
                    </p>
                    <p className='text-xs text-zinc-400 whitespace-pre-line max-h-28 overflow-y-auto'>
                      {room.privateNotes}
                    </p>
                  </div>
                )}
              </div>

              <div className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-5'>
                <p className='text-xs font-bold uppercase tracking-wider text-cyan-300 mb-3'>
                  Skill Rubric
                </p>
                <div className='space-y-3'>
                  {RUBRIC_CRITERIA.map(({ key, label }) => (
                    <div key={key} className='flex items-center justify-between gap-2'>
                      <span className='text-xs text-zinc-300'>{label}</span>
                      <div className='flex items-center gap-1'>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type='button'
                            onClick={() => setRubric({ ...rubric, [key]: star })}
                            className='p-0.5 cursor-pointer'
                          >
                            <FiStar
                              size={15}
                              className={
                                star <= (rubric[key] || 0)
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-zinc-600 hover:text-zinc-400"
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Strengths, Improvements, Summary */}
            <div className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-5 space-y-4'>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                    Key Strengths
                  </label>
                  <textarea
                    rows={3}
                    value={strengths}
                    onChange={(e) => setStrengths(e.target.value)}
                    placeholder='Strong problem decomposition, clear communication...'
                    className='w-full rounded-xl bg-white/5 border border-white/10 p-3 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 resize-none'
                  />
                </div>
                <div>
                  <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                    Areas for Improvement
                  </label>
                  <textarea
                    rows={3}
                    value={improvements}
                    onChange={(e) => setImprovements(e.target.value)}
                    placeholder='Handle edge cases earlier, optimize space complexity...'
                    className='w-full rounded-xl bg-white/5 border border-white/10 p-3 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 resize-none'
                  />
                </div>
              </div>

              <div>
                <label className='block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5'>
                  Executive Summary (Visible to Candidate)
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder='Overall performance summary and hiring recommendation...'
                  className='w-full rounded-xl bg-white/5 border border-white/10 p-3 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 resize-none'
                />
              </div>
            </div>

            {/* Per-Question Notes (Interviewer Only) */}
            {perQuestionNotes.length > 0 && (
              <div className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 p-5 space-y-3'>
                <p className='text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5'>
                  <FiFileText size={13} /> Per-Question Notes (Private)
                </p>
                <div className='space-y-3'>
                  {perQuestionNotes.map((pq, idx) => (
                    <div key={pq.questionIndex} className='rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5 space-y-2'>
                      <p className='text-xs font-semibold text-white'>
                        <span className='text-cyan-300 font-mono-code mr-1.5'>Q{idx + 1}:</span>
                        {pq.questionText}
                      </p>
                      <input
                        type='text'
                        value={pq.note}
                        onChange={(e) => handleNoteChange(pq.questionIndex, e.target.value)}
                        placeholder='Observation for this question...'
                        className='w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-blue-400/60'
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className='flex justify-end'>
              <button
                type='submit'
                disabled={submitting}
                className='inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_0_24px_rgba(59,130,246,0.38)] border border-blue-400/25 disabled:opacity-50 transition cursor-pointer'
              >
                <FiSend size={14} />
                {submitting ? "Saving Feedback..." : "Submit Feedback & Complete"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default PeerFeedbackView;
