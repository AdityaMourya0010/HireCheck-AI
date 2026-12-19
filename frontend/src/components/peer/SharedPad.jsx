import React, { useState } from 'react';
import { FiFileText, FiCode, FiCopy, FiCheck } from 'react-icons/fi';
import Editor from '@monaco-editor/react';

const LANGUAGES = ["javascript", "python", "java", "cpp"];

function SharedPad({
  content,
  padMode,
  onChangeContent,
  onChangeMode,
  lastUpdatedBy,
}) {
  const [lang, setLang] = useState("javascript");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className='rounded-2xl bg-[#0A0B0D]/85 backdrop-blur-xl border border-white/10 shadow-[0_16px_44px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col'>
      {/* Header Tabs */}
      <div className='flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.08] bg-white/[0.02]'>
        <div className='flex items-center gap-1.5 bg-white/[0.04] border border-white/10 p-1 rounded-xl'>
          <button
            type='button'
            onClick={() => onChangeMode("notepad")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              padMode === "notepad"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_14px_rgba(59,130,246,0.35)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <FiFileText size={12} />
            Notepad
          </button>

          <button
            type='button'
            onClick={() => onChangeMode("code")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              padMode === "code"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_14px_rgba(59,130,246,0.35)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <FiCode size={12} />
            Code Pad
          </button>
        </div>

        <div className='flex items-center gap-2'>
          {lastUpdatedBy && (
            <span className='hidden sm:inline-flex items-center gap-1.5 text-[10px] text-zinc-400'>
              <span className='w-1.5 h-1.5 rounded-full bg-[#00D89E]' />
              Synced ({lastUpdatedBy})
            </span>
          )}

          {padMode === "code" && (
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className='rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-[11px] text-zinc-200 outline-none focus:border-blue-400/50 capitalize cursor-pointer'
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l} className='bg-[#0A0B0D] text-white'>
                  {l}
                </option>
              ))}
            </select>
          )}

          <button
            type='button'
            onClick={handleCopy}
            className='inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 hover:border-blue-400/45 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white transition cursor-pointer'
          >
            {copied ? <FiCheck size={12} className='text-[#00D89E]' /> : <FiCopy size={12} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* Pad Body */}
      {padMode === "notepad" ? (
        <textarea
          value={content}
          onChange={(e) => onChangeContent(e.target.value)}
          placeholder='Shared live workspace — type notes, explanations, pseudocode, or structured answers here. Both Interviewer and Candidate see changes in real time.'
          className='w-full min-h-[300px] sm:min-h-[360px] bg-[#04060B] p-4 sm:p-5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-600 outline-none resize-y leading-relaxed font-mono-code'
        />
      ) : (
        <div className='h-[320px] sm:h-[380px] bg-[#04060B]'>
          <Editor
            height='100%'
            language={lang}
            value={content}
            onChange={(v) => onChangeContent(v ?? "")}
            theme='vs-dark'
            options={{
              fontSize: 13,
              minimap: { enabled: false },
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              wordWrap: "on",
              padding: { top: 14 },
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              cursorBlinking: "smooth",
            }}
          />
        </div>
      )}
    </div>
  );
}

export default SharedPad;
