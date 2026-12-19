import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiPlus,
  FiTrash2,
  FiArrowUp,
  FiArrowDown,
  FiEdit2,
  FiCheck,
  FiHelpCircle,
  FiClock,
  FiAward,
  FiLayers,
} from 'react-icons/fi';

const QUESTION_TEMPLATES = {
  DSA: [
    {
      text: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. Discuss time and space complexity.",
      hint: "Consider trading O(n) space with a HashMap for O(n) lookup time.",
      timeLimit: 600,
      marks: 15,
    },
    {
      text: "Implement an LRU Cache supporting get(key) and put(key, value) in O(1) average time complexity.",
      hint: "Combine a doubly linked list with a hash map.",
      timeLimit: 900,
      marks: 20,
    },
  ],
  Frontend: [
    {
      text: "Explain how React reconciliation works and when useMemo / useCallback actually improve performance versus adding overhead.",
      hint: "Focus on referential equality and child component re-renders.",
      timeLimit: 300,
      marks: 10,
    },
    {
      text: "Design a debounced search input hook in React that cancels stale in-flight requests cleanly.",
      hint: "Use useEffect cleanup or AbortController.",
      timeLimit: 600,
      marks: 15,
    },
  ],
  HR: [
    {
      text: "Tell me about a time you disagreed with a teammate on a technical or product decision. How did you resolve it?",
      hint: "Use the STAR framework: Situation, Task, Action, Result.",
      timeLimit: 240,
      marks: 10,
    },
    {
      text: "Walk me through a project you are most proud of and the hardest bottleneck you overcame.",
      hint: "Highlight measurable impact and trade-offs.",
      timeLimit: 300,
      marks: 10,
    },
  ],
  Custom: [
    {
      text: "Walk through your system architecture for a real-time collaborative notes app.",
      hint: "Discuss WebSockets, conflict handling, and persistence.",
      timeLimit: 480,
      marks: 15,
    },
  ],
};

function QuestionBuilder({ questions, setQuestions }) {
  const [text, setText] = useState("");
  const [hint, setHint] = useState("");
  const [timeLimitMin, setTimeLimitMin] = useState(5);
  const [marks, setMarks] = useState(10);
  const [editingIndex, setEditingIndex] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);

  const handleSaveQuestion = () => {
    if (!text.trim()) return;

    const item = {
      text: text.trim(),
      hint: hint.trim(),
      timeLimit: Math.max(1, Number(timeLimitMin) || 5) * 60,
      marks: Math.max(1, Number(marks) || 10),
      order: editingIndex !== null ? editingIndex : questions.length,
    };

    if (editingIndex !== null) {
      const updated = questions.map((q, idx) => (idx === editingIndex ? item : q));
      setQuestions(updated.map((q, idx) => ({ ...q, order: idx })));
      setEditingIndex(null);
    } else {
      setQuestions([...questions, item].map((q, idx) => ({ ...q, order: idx })));
    }

    setText("");
    setHint("");
    setTimeLimitMin(5);
    setMarks(10);
  };

  const handleEdit = (idx) => {
    const q = questions[idx];
    setEditingIndex(idx);
    setText(q.text || "");
    setHint(q.hint || "");
    setTimeLimitMin(Math.max(1, Math.round((q.timeLimit || 300) / 60)));
    setMarks(q.marks || 10);
  };

  const handleDelete = (idx) => {
    const filtered = questions.filter((_, i) => i !== idx).map((q, i) => ({ ...q, order: i }));
    setQuestions(filtered);
    if (editingIndex === idx) {
      setEditingIndex(null);
      setText("");
      setHint("");
    }
  };

  const moveQuestion = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    const copy = [...questions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setQuestions(copy.map((q, i) => ({ ...q, order: i })));
  };

  const applyTemplate = (key) => {
    const templateItems = QUESTION_TEMPLATES[key] || [];
    const merged = [...questions, ...templateItems].map((q, i) => ({ ...q, order: i }));
    setQuestions(merged);
  };

  const handleDrop = (dropIdx) => {
    if (dragIndex === null || dragIndex === dropIdx) return;
    const copy = [...questions];
    const [dragged] = copy.splice(dragIndex, 1);
    copy.splice(dropIdx, 0, dragged);
    setQuestions(copy.map((q, i) => ({ ...q, order: i })));
    setDragIndex(null);
  };

  return (
    <div className='space-y-4'>
      {/* 1-Click Starter Templates */}
      <div className='flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] border border-white/10 p-3'>
        <div className='flex items-center gap-2 text-xs font-medium text-zinc-300'>
          <FiLayers size={14} className='text-cyan-300' />
          <span>Quick Question Templates:</span>
        </div>
        <div className='flex flex-wrap gap-1.5'>
          {Object.keys(QUESTION_TEMPLATES).map((tpl) => (
            <button
              key={tpl}
              type='button'
              onClick={() => applyTemplate(tpl)}
              className='px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-500/10 border border-blue-500/25 text-cyan-300 hover:bg-blue-500/20 hover:border-blue-400/50 transition cursor-pointer'
            >
              + {tpl}
            </button>
          ))}
        </div>
      </div>

      {/* Add / Edit Question Form */}
      <div className='rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3'>
        <div className='flex items-center justify-between'>
          <p className='text-xs font-semibold uppercase tracking-wider text-cyan-300'>
            {editingIndex !== null ? `Editing Question #${editingIndex + 1}` : "Add Custom Question"}
          </p>
          {editingIndex !== null && (
            <button
              type='button'
              onClick={() => {
                setEditingIndex(null);
                setText("");
                setHint("");
              }}
              className='text-[11px] text-zinc-400 hover:text-white cursor-pointer'
            >
              Cancel Edit
            </button>
          )}
        </div>

        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Enter interview question (e.g. Explain event loop microtasks vs macrotasks)...'
          className='w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 resize-none transition'
        />

        <div className='grid grid-cols-1 sm:grid-cols-12 gap-2.5'>
          <div className='sm:col-span-6 relative'>
            <FiHelpCircle size={13} className='absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500' />
            <input
              type='text'
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder='Optional hint (hidden until revealed)'
              className='w-full rounded-xl bg-white/5 border border-white/10 pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-blue-400/60 transition'
            />
          </div>

          <div className='sm:col-span-3 relative'>
            <FiClock size={13} className='absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500' />
            <input
              type='number'
              min={1}
              max={60}
              value={timeLimitMin}
              onChange={(e) => setTimeLimitMin(e.target.value)}
              title='Time limit in minutes'
              className='w-full rounded-xl bg-white/5 border border-white/10 pl-8 pr-10 py-2 text-xs text-white outline-none focus:border-blue-400/60 transition'
            />
            <span className='absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400'>min</span>
          </div>

          <div className='sm:col-span-3 relative'>
            <FiAward size={13} className='absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500' />
            <input
              type='number'
              min={1}
              max={100}
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              title='Marks / Weightage'
              className='w-full rounded-xl bg-white/5 border border-white/10 pl-8 pr-10 py-2 text-xs text-white outline-none focus:border-blue-400/60 transition'
            />
            <span className='absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400'>pts</span>
          </div>
        </div>

        <button
          type='button'
          onClick={handleSaveQuestion}
          disabled={!text.trim()}
          className='inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 px-4 py-2 text-xs font-bold text-white shadow-[0_0_18px_rgba(59,130,246,0.35)] border border-blue-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer'
        >
          {editingIndex !== null ? <><FiCheck size={13} /> Update Question</> : <><FiPlus size={13} /> Add Question</>}
        </button>
      </div>

      {/* Question List (Drag & Drop + Arrow Reorder) */}
      <div className='space-y-2'>
        <div className='flex items-center justify-between text-[11px] text-zinc-400 px-1'>
          <span>Question Queue ({questions.length})</span>
          <span className='text-zinc-500'>Drag or use arrows to reorder</span>
        </div>

        <AnimatePresence>
          {questions.length === 0 ? (
            <div className='rounded-xl border border-dashed border-white/10 bg-white/[0.02] py-6 text-center text-xs text-zinc-500'>
              No questions yet. Add a custom question or click a template above.
            </div>
          ) : (
            questions.map((q, idx) => (
              <motion.div
                key={`${idx}-${q.text.slice(0, 14)}`}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className='group flex items-start justify-between gap-3 rounded-xl bg-[#0A0B0D]/80 border border-white/10 hover:border-blue-500/35 p-3.5 transition-all cursor-grab active:cursor-grabbing'
              >
                <div className='flex items-start gap-3 min-w-0 flex-1'>
                  <span className='w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 text-cyan-300 font-mono-code text-xs font-bold flex items-center justify-center shrink-0'>
                    Q{idx + 1}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='text-xs sm:text-sm text-white font-medium leading-snug break-words'>
                      {q.text}
                    </p>
                    <div className='flex flex-wrap items-center gap-2 mt-1.5 text-[10px] text-zinc-400'>
                      <span className='rounded-md bg-white/5 border border-white/10 px-2 py-0.5 font-mono-code'>
                        {Math.round((q.timeLimit || 300) / 60)}m
                      </span>
                      <span className='rounded-md bg-white/5 border border-white/10 px-2 py-0.5 font-mono-code'>
                        {q.marks || 10} pts
                      </span>
                      {q.hint && (
                        <span className='rounded-md bg-indigo-500/10 border border-indigo-500/25 px-2 py-0.5 text-indigo-300 truncate max-w-[220px]'>
                          Hint: {q.hint}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className='flex items-center gap-1 shrink-0'>
                  <button
                    type='button'
                    onClick={() => moveQuestion(idx, -1)}
                    disabled={idx === 0}
                    className='p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 disabled:opacity-25 cursor-pointer'
                    title='Move up'
                  >
                    <FiArrowUp size={13} />
                  </button>
                  <button
                    type='button'
                    onClick={() => moveQuestion(idx, 1)}
                    disabled={idx === questions.length - 1}
                    className='p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 disabled:opacity-25 cursor-pointer'
                    title='Move down'
                  >
                    <FiArrowDown size={13} />
                  </button>
                  <button
                    type='button'
                    onClick={() => handleEdit(idx)}
                    className='p-1.5 rounded-lg text-zinc-400 hover:text-cyan-300 hover:bg-blue-500/10 cursor-pointer'
                    title='Edit'
                  >
                    <FiEdit2 size={13} />
                  </button>
                  <button
                    type='button'
                    onClick={() => handleDelete(idx)}
                    className='p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer'
                    title='Delete'
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default QuestionBuilder;
