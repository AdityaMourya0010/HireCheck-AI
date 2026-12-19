import React from 'react';
import {
  FiChevronRight,
  FiEye,
  FiHelpCircle,
  FiPlay,
  FiPause,
  FiLock,
  FiStar,
  FiPhoneOff,
  FiCheck,
} from 'react-icons/fi';

const RUBRIC_FIELDS = [
  { key: "communication", label: "Communication" },
  { key: "problemSolving", label: "Problem Solving" },
  { key: "depth", label: "Technical Depth" },
  { key: "confidence", label: "Confidence" },
];

function InterviewerPanel({
  questions = [],
  activeQuestionIndex = 0,
  revealedHints = [],
  privateNotes,
  onChangePrivateNotes,
  noteSavedAt,
  rubric,
  onChangeRubric,
  timerRunning,
  onToggleTimer,
  onSelectQuestion,
  onNextQuestion,
  onRevealHint,
  onEndInterview,
  status,
  canStart,
  onStartInterview,
}) {
  const currentQ = questions[activeQuestionIndex];
  const isHintRevealed = revealedHints.includes(activeQuestionIndex);

  return (
    <div className='rounded-2xl bg-[#0A0B0D]/90 backdrop-blur-xl border border-blue-500/25 shadow-[0_16px_48px_rgba(0,0,0,0.6)] p-4 sm:p-5 space-y-5'>
      {/* Header */}
      <div className='flex items-center justify-between border-b border-white/[0.08] pb-3'>
        <div>
          <div className='flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300'>
            <FiLock size={11} />
            <span>Interviewer Controls</span>
          </div>
          <h3 className='text-sm font-bold text-white mt-0.5'>Session Console</h3>
        </div>

        {status === "waiting" ? (
          <button
            type='button'
            disabled={!canStart}
            onClick={onStartInterview}
            className='inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-3 py-1.5 text-xs font-bold text-white shadow-[0_0_16px_rgba(59,130,246,0.35)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer'
          >
            <FiPlay size={12} /> Start
          </button>
        ) : (
          <button
            type='button'
            onClick={onEndInterview}
            className='inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/35 hover:bg-rose-500/25 px-3 py-1.5 text-xs font-bold text-rose-300 transition cursor-pointer'
          >
            <FiPhoneOff size={12} /> End Interview
          </button>
        )}
      </div>

      {/* Live Question & Timer Controls */}
      <div className='grid grid-cols-2 gap-2'>
        <button
          type='button'
          onClick={onToggleTimer}
          disabled={status !== "active"}
          className='flex items-center justify-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/45 py-2 text-xs font-semibold text-zinc-200 hover:text-white disabled:opacity-40 transition cursor-pointer'
        >
          {timerRunning ? <><FiPause size={13} className='text-amber-400' /> Pause Timer</> : <><FiPlay size={13} className='text-cyan-300' /> Start Timer</>}
        </button>

        <button
          type='button'
          onClick={onNextQuestion}
          disabled={status !== "active" || activeQuestionIndex >= questions.length - 1}
          className='flex items-center justify-center gap-1.5 rounded-xl bg-blue-500/15 border border-blue-500/30 hover:bg-blue-500/25 py-2 text-xs font-semibold text-cyan-200 disabled:opacity-40 transition cursor-pointer'
        >
          Next Question <FiChevronRight size={13} />
        </button>
      </div>

      <button
        type='button'
        onClick={() => onRevealHint(activeQuestionIndex)}
        disabled={status !== "active" || !currentQ?.hint || isHintRevealed}
        className='w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 py-2 text-xs font-semibold text-indigo-300 disabled:opacity-40 transition cursor-pointer'
      >
        <FiHelpCircle size={13} />
        {!currentQ?.hint
          ? "No Hint Attached"
          : isHintRevealed
          ? "Hint Revealed to Candidate"
          : "Reveal Hint to Candidate"}
      </button>

      {/* Question List */}
      <div>
        <p className='text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2'>
          Questions ({questions.length})
        </p>
        <div className='space-y-1.5 max-h-44 overflow-y-auto pr-1'>
          {questions.map((q, idx) => {
            const active = idx === activeQuestionIndex;
            return (
              <button
                key={idx}
                type='button'
                onClick={() => onSelectQuestion(idx)}
                className={`w-full text-left flex items-start gap-2.5 rounded-xl p-2.5 border transition cursor-pointer ${
                  active
                    ? "bg-blue-500/15 border-blue-500/40 text-white"
                    : "bg-white/[0.02] border-white/[0.07] text-zinc-400 hover:text-zinc-200 hover:border-white/15"
                }`}
              >
                <span className='font-mono-code text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 shrink-0'>
                  Q{idx + 1}
                </span>
                <span className='text-xs line-clamp-2 flex-1'>{q.text}</span>
                {active && <FiEye size={12} className='text-cyan-300 shrink-0 mt-0.5' />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Private Notes (CoderPad-style, invisible to candidate) */}
      <div>
        <div className='flex items-center justify-between mb-1.5'>
          <span className='text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5'>
            <FiLock size={11} className='text-amber-400' />
            Private Notes (Candidate Hidden)
          </span>
          {noteSavedAt && (
            <span className='inline-flex items-center gap-1 text-[10px] text-[#00D89E]'>
              <FiCheck size={10} /> Saved
            </span>
          )}
        </div>
        <textarea
          rows={4}
          value={privateNotes}
          onChange={(e) => onChangePrivateNotes(e.target.value)}
          placeholder='Jot down candidate observations, edge-case handling, or red/green flags...'
          className='w-full rounded-xl bg-white/5 border border-white/10 p-3 text-xs text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 resize-y'
        />
      </div>

      {/* Quick Scorecard Rubric */}
      <div>
        <p className='text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2'>
          Live Rubric (1–5)
        </p>
        <div className='space-y-2 rounded-xl bg-white/[0.03] border border-white/[0.08] p-3'>
          {RUBRIC_FIELDS.map(({ key, label }) => {
            const val = rubric?.[key] || 0;
            return (
              <div key={key} className='flex items-center justify-between gap-2'>
                <span className='text-xs text-zinc-300'>{label}</span>
                <div className='flex items-center gap-1'>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type='button'
                      onClick={() => onChangeRubric({ ...rubric, [key]: star })}
                      className='p-0.5 cursor-pointer'
                    >
                      <FiStar
                        size={13}
                        className={
                          star <= val
                            ? "text-amber-400 fill-amber-400"
                            : "text-zinc-600 hover:text-zinc-400"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default InterviewerPanel;
