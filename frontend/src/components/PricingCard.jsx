import React from "react";
import { motion } from "motion/react";
import { GiTwoCoins } from "react-icons/gi";
import { FiCheck } from "react-icons/fi";

function PricingCard({
  title,
  price,
  coins,
  button,
  features,
  popular,
  disabled,
  onBuy,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={disabled ? {} : { y: -4 }}
      transition={{ duration: 0.35 }}
      className={`relative w-full max-w-[330px] rounded-2xl overflow-hidden backdrop-blur-xl p-6 transition-all ${
        popular
          ? "bg-[#090B12]/90 border border-blue-500/45 shadow-[0_0_40px_rgba(59,130,246,0.22)]"
          : "bg-[#0A0B0D]/80 border border-white/10 hover:border-blue-500/30 shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
      }`}
    >
      {/* Specular & ambient glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent pointer-events-none" />
      {popular && (
        <div className="absolute -top-20 -right-20 w-44 h-44 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
      )}

      {/* Popular Badge */}
      {popular && (
        <div className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-[0_0_16px_rgba(59,130,246,0.45)] z-10">
          Popular
        </div>
      )}

      <h2 className="relative text-base font-bold text-white">{title}</h2>

      {/* Price Section */}
      <div className="relative mt-3 flex items-baseline gap-1.5">
        <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {price === "Free" ? price : `₹${price}`}
        </span>
        {price !== "Free" && (
          <span className="text-xs font-medium text-zinc-400">INR</span>
        )}
      </div>

      {/* Coins Section */}
      <div className="relative mt-4 flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2.5">
        <GiTwoCoins className="text-amber-400 shrink-0" size={16} />
        <span className="text-xs sm:text-sm font-semibold text-amber-200">
          {coins} Interview Coins
        </span>
      </div>

      {/* Features List */}
      <div className="relative mt-5 space-y-2.5">
        {features.map((f, i) => (
          <div key={i} className="flex items-center gap-2.5 text-xs text-zinc-300">
            <FiCheck className="text-[#00D89E] shrink-0" size={14} />
            <span>{f}</span>
          </div>
        ))}
      </div>

      {/* Buy Button */}
      <button
        onClick={onBuy}
        disabled={disabled}
        className={`relative mt-6 w-full rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all ${
          disabled
            ? "cursor-not-allowed bg-white/[0.05] border border-white/10 text-zinc-500"
            : popular
            ? "cursor-pointer bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white shadow-[0_0_24px_rgba(59,130,246,0.4)] border border-blue-400/30"
            : "cursor-pointer bg-white/[0.06] border border-white/15 text-white hover:border-blue-400/45 hover:bg-blue-500/10 hover:shadow-[0_0_20px_rgba(59,130,246,0.18)]"
        }`}
      >
        {button}
      </button>
    </motion.div>
  );
}

export default PricingCard;
