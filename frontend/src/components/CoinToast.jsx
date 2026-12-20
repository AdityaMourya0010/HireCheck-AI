import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GiTwoCoins } from 'react-icons/gi';
import { FiCheckCircle, FiAlertCircle, FiX } from 'react-icons/fi';

const TOAST_DURATION = 3500;
const MAX_VISIBLE = 3;

const VARIANT_STYLES = {
  deduct: {
    container:
      'border-amber-500/35 shadow-[0_18px_48px_rgba(0,0,0,0.7),0_0_28px_rgba(245,158,11,0.16)]',
    glow: 'from-amber-500/[0.14] via-orange-500/[0.04] to-transparent',
    iconWrap: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
    amountText: 'text-amber-300',
    bar: 'bg-gradient-to-r from-amber-400 to-orange-500',
    badge: 'bg-amber-500/15 text-amber-200 border-amber-500/25',
  },
  add: {
    container:
      'border-emerald-400/35 shadow-[0_18px_48px_rgba(0,0,0,0.7),0_0_28px_rgba(16,185,129,0.18)]',
    glow: 'from-emerald-500/[0.14] via-cyan-500/[0.06] to-transparent',
    iconWrap: 'bg-emerald-500/15 border-cyan-400/35 text-emerald-300',
    amountText: 'text-emerald-300',
    bar: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
    badge: 'bg-cyan-500/10 text-cyan-200 border-cyan-400/25',
  },
  error: {
    container:
      'border-rose-500/35 shadow-[0_18px_48px_rgba(0,0,0,0.7),0_0_28px_rgba(244,63,94,0.18)]',
    glow: 'from-rose-500/[0.14] via-amber-500/[0.04] to-transparent',
    iconWrap: 'bg-rose-500/15 border-rose-400/35 text-rose-300',
    amountText: 'text-rose-300',
    bar: 'bg-gradient-to-r from-rose-400 to-amber-400',
    badge: 'bg-rose-500/10 text-rose-200 border-rose-500/25',
  },
};

function CoinToast() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const handleCoinToast = (event) => {
      const detail = event?.detail;
      if (!detail) return;

      const type =
        detail.type === 'add' || detail.type === 'error' ? detail.type : 'deduct';
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const toast = {
        id,
        type,
        amount:
          detail.amount !== undefined && detail.amount !== null && detail.amount !== ''
            ? Number(detail.amount)
            : null,
        label: detail.label || (type === 'add' ? 'Coins Added' : type === 'error' ? 'Not enough Interview Coins' : 'Interview Coins'),
        message: detail.message || '',
        balance:
          detail.balance !== undefined && detail.balance !== null
            ? detail.balance
            : null,
      };

      setToasts((prev) => {
        const next = [...prev, toast];
        if (next.length > MAX_VISIBLE) {
          const removed = next.shift();
          const removedTimer = timersRef.current.get(removed.id);
          if (removedTimer) {
            clearTimeout(removedTimer);
            timersRef.current.delete(removed.id);
          }
        }
        return next;
      });

      const timer = setTimeout(() => {
        dismiss(id);
      }, TOAST_DURATION);
      timersRef.current.set(id, timer);
    };

    window.addEventListener('coin-toast', handleCoinToast);
    return () => {
      window.removeEventListener('coin-toast', handleCoinToast);
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, [dismiss]);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[356px] z-[9999] flex flex-col gap-2.5 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const styles = VARIANT_STYLES[toast.type] || VARIANT_STYLES.deduct;

          const headline =
            toast.type === 'error'
              ? toast.label
              : toast.amount !== null && !Number.isNaN(toast.amount) && toast.amount > 0
                ? `${toast.type === 'add' ? '+' : '-'}${toast.amount} Interview Coins`
                : toast.type === 'add'
                  ? 'Coins Added'
                  : 'Coins Updated';

          const subline =
            toast.type === 'error'
              ? toast.message || 'Top up your balance to continue.'
              : toast.label;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto relative overflow-hidden rounded-2xl bg-[#0A0B0D]/92 backdrop-blur-2xl border p-3.5 ${styles.container}`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${styles.glow} pointer-events-none`}
              />

              <div className="relative flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${styles.iconWrap}`}
                >
                  {toast.type === 'add' ? (
                    <FiCheckCircle size={17} />
                  ) : toast.type === 'error' ? (
                    <FiAlertCircle size={17} />
                  ) : (
                    <GiTwoCoins size={17} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-bold leading-tight tracking-tight ${styles.amountText}`}>
                      {headline}
                    </p>
                    <button
                      type="button"
                      onClick={() => dismiss(toast.id)}
                      aria-label="Dismiss notification"
                      className="text-zinc-500 hover:text-zinc-200 transition cursor-pointer -mt-0.5 -mr-0.5 p-0.5"
                    >
                      <FiX size={14} />
                    </button>
                  </div>

                  {subline && (
                    <p className="mt-0.5 text-xs text-zinc-300 leading-snug truncate">
                      {subline}
                    </p>
                  )}

                  {toast.balance !== null && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-mono-code font-medium tracking-wide bg-white/[0.03] border-white/10 text-zinc-300">
                      <GiTwoCoins size={11} className="text-amber-400" />
                      <span>Balance: {toast.balance}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Auto-dismiss progress bar */}
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: TOAST_DURATION / 1000, ease: 'linear' }}
                style={{ transformOrigin: 'left center' }}
                className={`absolute bottom-0 left-0 right-0 h-[2px] ${styles.bar}`}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default CoinToast;
