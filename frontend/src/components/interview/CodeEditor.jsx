import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FiTerminal, FiX, FiCheck } from 'react-icons/fi';
import Editor from '@monaco-editor/react';

const LANG_OPTIONS = ["javascript", "python", "java", "cpp"];

const DEFAULT_CODE = {
  javascript: `// Write your solution here\nfunction solution() {\n    // your code\n}`,
  python: `# Write your solution here\ndef solution():\n    pass`,
  java: `// Write your solution here\npublic class Solution {\n    public static void main(String[] args) {\n        // your code\n    }\n}`,
  cpp: `// Write your solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // your code\n    return 0;\n}`
};

function CodeEditor({ onClose, onSubmitCode }) {
  const [lang, setLang] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE["javascript"]);

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className='fixed inset-0 z-50 bg-black/75 backdrop-blur-md'
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.25 }}
        className='fixed inset-x-3 top-4 bottom-4 sm:inset-x-6 sm:top-6 sm:bottom-6 md:inset-x-10 md:top-8 md:bottom-8 z-50 flex flex-col overflow-hidden rounded-2xl bg-[#080A10]/95 backdrop-blur-2xl border border-blue-500/25 shadow-[0_24px_80px_rgba(0,0,0,0.8)]'
      >
        <div className='absolute inset-0 bg-gradient-to-br from-blue-500/[0.04] via-transparent to-transparent pointer-events-none' />

        {/* Header */}
        <div className='relative flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-white/[0.08] bg-white/[0.02]'>
          <div className='flex items-center gap-2.5'>
            <div className='w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-300'>
              <FiTerminal size={14} />
            </div>
            <span className='text-sm font-bold text-white'>Code Editor</span>
          </div>

          <div className='flex items-center gap-1.5 mx-auto bg-white/[0.04] border border-white/10 p-1 rounded-xl'>
            {LANG_OPTIONS.map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLang(l);
                  setCode(DEFAULT_CODE[l] || "");
                }}
                className={`text-xs px-3 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                  lang === l
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold shadow-[0_0_12px_rgba(59,130,246,0.35)]"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            aria-label='Close editor'
            className='w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer'
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Editor Body */}
        <div className='relative flex-1 min-h-0'>
          <Editor
            height="100%"
            language={lang}
            value={code}
            onChange={(v) => setCode(v || "")}
            theme="vs-dark"
            options={{
              fontSize: 13,
              minimap: { enabled: false },
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              wordWrap: "on",
              padding: { top: 14 },
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
              fontLigatures: true,
              renderLineHighlight: "line",
              cursorBlinking: "smooth"
            }}
          />
        </div>

        {/* Footer */}
        <div className='relative border-t border-white/[0.08] bg-white/[0.02] px-5 py-3 flex justify-end gap-2.5'>
          <button
            onClick={onClose}
            className='px-4 py-2 rounded-xl text-xs font-medium bg-white/5 border border-white/10 text-zinc-300 hover:text-white hover:border-white/20 transition cursor-pointer'
          >
            Cancel
          </button>
          <button
            onClick={() => onSubmitCode?.(code)}
            className='flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-blue-400/25 transition-all cursor-pointer'
          >
            <FiCheck size={13} />
            Add To Answer
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default CodeEditor;
