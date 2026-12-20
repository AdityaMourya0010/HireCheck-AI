import React, { useState } from 'react';
import { motion } from "motion/react";
import { useNavigate } from 'react-router-dom';
import { GiTwoCoins } from 'react-icons/gi';
import { FiArrowLeft, FiMenu, FiShield } from 'react-icons/fi';
import PricingCard from '../components/PricingCard';
import api from "../utils/axios";

const plan = [
  {
    title: "Starter",
    price: "Free",
    coins: "0",
    button: "Current Plan",
    disabled: true,
    popular: false,
    features: ["5 Resume Score", "2 Roadmaps", "Basic AI Response"],
  },
  {
    title: "Pro",
    price: "199",
    coins: "500",
    button: "Buy Now",
    disabled: false,
    popular: true,
    features: ["Unlimited Resume Score", "Unlimited Roadmaps", "Priority AI Response"],
  },
  {
    title: "Premium",
    price: "499",
    coins: "1500",
    button: "Buy Now",
    disabled: false,
    popular: false,
    features: ["Unlimited Everything", "1-on-1 Mentorship", "Top Priority AI Response"],
  }
];

function Billing({ user, setUser }) {
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();

  const handlePayment = async (selectedPlan) => {
    if (selectedPlan.disabled) return;

    try {
      const result = await api.post("/api/billing/create", {
        planId: selectedPlan.title.toLowerCase(),
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: result.data.order.amount,
        currency: result.data.order.currency,
        name: "HireCheck AI",
        description: `${selectedPlan.title} - ${selectedPlan.coins} Interview Coins`,
        order_id: result.data.order.id,

        handler: async function (response) {
          try {
            const verifyRes = await api.post("/api/billing/verify", response, {
              skipCoinToast: true,
            });

            setUser((prev) => ({
              ...prev,
              interviewCoin: verifyRes.data.interviewCoin,
            }));

            window.dispatchEvent(
              new CustomEvent("coin-toast", {
                detail: {
                  type: "add",
                  amount: Number(selectedPlan.coins) || undefined,
                  label: "Payment Successful",
                  balance: verifyRes.data.interviewCoin,
                },
              })
            );
            navigate("/dashboard");
          } catch (error) {
            console.log(error);
            window.dispatchEvent(
              new CustomEvent("coin-toast", {
                detail: {
                  type: "error",
                  label: "Payment verification failed",
                  message:
                    error?.response?.data?.message ||
                    "Please contact support if coins were not added.",
                },
              })
            );
          }
        },

        theme: {
          color: "#000000",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className='relative min-h-screen bg-[#030305] text-white font-sans overflow-x-hidden'>
      {/* Obsidian Grid & Ambient Blue/Indigo Glows */}
      <div className='fixed inset-0 bg-obsidian-grid opacity-75 pointer-events-none' />
      <div className='fixed -top-36 left-1/2 -translate-x-1/2 w-[680px] h-[420px] rounded-full bg-blue-600/[0.14] blur-[130px] pointer-events-none' />
      <div className='fixed bottom-0 right-1/4 w-[460px] h-[400px] rounded-full bg-indigo-600/[0.12] blur-[130px] pointer-events-none' />

      {/* Obsidian Glass Navbar */}
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#030305]/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-blue-400/45 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <FiArrowLeft size={13} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            <div
              onClick={() => navigate("/dashboard")}
              className="flex cursor-pointer items-center gap-2"
            >
              <span className="text-sm font-extrabold sm:text-base text-white tracking-tight">
                HireCheck AI
              </span>
              <span className="hidden sm:inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                Interview Coins
              </span>
            </div>
          </div>

          {/* Profile / Coins Dropdown Button */}
          <div className="relative flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
              <GiTwoCoins className="text-amber-400" size={14} />
              <span>{user?.interviewCoin || 0}</span>
            </div>

            <button
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Toggle coin breakdown menu"
              className='flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 transition hover:border-blue-400/45 hover:text-white cursor-pointer'
            >
              <FiMenu size={16} />
            </button>

            {showMenu && (
              <>
                <div
                  onClick={() => setShowMenu(false)}
                  className='fixed inset-0 z-30 bg-black/50 backdrop-blur-xs lg:hidden'
                />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className='absolute right-0 top-11 z-40 w-[256px] max-w-[calc(100vw-24px)] rounded-2xl overflow-hidden bg-[#0A0B0D]/95 backdrop-blur-2xl border border-white/10 p-4 shadow-[0_16px_48px_rgba(0,0,0,0.7)]'
                >
                  <div className='absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent pointer-events-none' />

                  {/* Header: Available Coins */}
                  <div className='relative flex items-center gap-3 border-b border-white/10 pb-3.5'>
                    <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/30'>
                      <GiTwoCoins className='text-amber-400 text-base' />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-zinc-400">Available Coins</p>
                      <h3 className='text-lg font-extrabold text-white'>
                        {user?.interviewCoin || 0}
                      </h3>
                    </div>
                  </div>

                  {/* Features Cost List */}
                  <div className='relative mt-3.5 space-y-2'>
                    {[
                      { title: "Resume Builder", coin: "-10" },
                      { title: "Resume Scorer", coin: "-10" },
                      { title: "Roadmap Generator", coin: "-20" },
                      { title: "AI Interview", coin: "-50" },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className='flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2'
                      >
                        <span className="text-xs text-zinc-200">{item.title}</span>
                        <span className="text-xs font-mono-code font-bold text-amber-400">{item.coin}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </motion.nav>

      {/* MAIN BILLING PAGE CONTENT */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D89E]" />
            Flexible Credit Packs
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-[linear-gradient(90deg,#ffffff_0%,#67e8f9_45%,#6366f1_100%)] bg-clip-text text-transparent">
            Interview Coins
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Use coins for Resume Scoring, Resume Builder, AI Interviews, and Roadmap Generation—pay only for what you use.
          </p>
        </motion.div>

        <div className="mt-10 grid place-items-center gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plan.map((planItem) => (
            <PricingCard
              key={planItem.title}
              {...planItem}
              onBuy={() => handlePayment(planItem)}
            />
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <FiShield size={13} className="text-[#00D89E]" />
          <span>Instant coin top-up secured by Razorpay checkout</span>
        </div>
      </div>
    </div>
  );
}

export default Billing;
