import React, { useState } from 'react';
import { motion } from "motion/react";
import { useNavigate } from 'react-router-dom';
import { GiTwoCoins } from 'react-icons/gi'; 
import PricingCard from '../components/PricingCard';
import api from "../utils/axios"; 

// 👇 1. PLAN ARRAY MISSING THA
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

    // HANDLEPAYMENT FUNCTION MISSING THA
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
                name: "FresherAI",
                description: `${selectedPlan.title} - ${selectedPlan.coins} Interview Coins`,
                order_id: result.data.order.id,

                handler: async function (response) {
                    try {
                        await api.post("/api/billing/verify", response);

                        // const coinRes = await api.post("/api/auth/addCoins", {
                        //     coins: selectedPlan.coins,
                        // });

                        setUser((prev) => ({
                            ...prev,
                            interviewCoin: coinRes.data.interviewCoin,
                        }));

                        alert("Payment Successful 🎉");
                        navigate("/dashboard");
                    } catch (error) {
                        console.log(error);
                        alert(
                            error?.response?.data?.message || "Payment verification failed"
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
        <div className='min-h-screen bg-white text-[#0A0A0A]'>
            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="sticky top-0 z-20 border-b border-black/8 bg-white/80 backdrop-blur-xl"
            >
                <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-3 sm:px-5">
                    <div onClick={() => navigate("/dashboard")} className="flex cursor-pointer items-center gap-1.5">
                        <span className="text-sm font-extrabold sm:text-base text-[#0A0A0A]">HireCheck AI</span>
                        <span className="hidden rounded bg-black/5 px-1.5 py-0.5 text-[10px] text-black/50 sm:block">Interview Coins</span>
                    </div>

                    {/* Profile / Coins Dropdown Button */}
                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className='flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 text-black/60 transition hover:border-black/35 hover:text-[#0A0A0A]'
                        >
                            <span>≡</span>
                        </button>

                        {showMenu && (
                            <>
                                <div
                                    onClick={() => setShowMenu(false)}
                                    className='fixed inset-0 z-30 bg-black/20 lg:hidden'
                                />
                                <div className='absolute right-0 top-10 z-40 w-[240px] max-w-[calc(100vw-24px)] rounded-xl overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 p-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.25)]'>
                                    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

                                    {/* Header: Available Coins */}
                                    <div className='relative flex items-center gap-2 border-b border-white/10 pb-3'>
                                        <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/15 border border-yellow-400/20'>
                                            <GiTwoCoins className='text-yellow-400 text-sm' />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-white/40">Available Coins</p>
                                            <h3 className='text-lg font-bold text-white'>
                                                {user?.interviewCoin || 0}
                                            </h3>
                                        </div>
                                    </div>

                                    {/* Features List */}
                                    <div className='relative mt-3.5 space-y-1.5'>
                                        {[
                                            { title: "Resume Builder", coin: "-10" },
                                            { title: "Resume Scorer", coin: "-10" },
                                            { title: "Roadmap Generator", coin: "-20" },
                                            { title: "AI Interview", coin: "-50" },
                                        ].map((item) => (
                                            <div key={item.title} className='flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5'>
                                                <span className="text-sm text-white/80">{item.title}</span>
                                                <span className="text-xs font-bold text-red-400">{item.coin}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </motion.nav>

            {/* ================= MAIN BILLING PAGE CONTENT ================= */}
            <div className="mx-auto max-w-4xl px-4 py-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-[#0A0A0A]">
                        Interview Coins
                    </h1>
                    <p className="mt-2 text-sm text-black/45">
                        Use coins for Resume Scoring, Resume Builder, AI Interviews, and Roadmap Generation.
                    </p>
                </div>

                <div className="mt-8 grid place-items-center gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {plan.map((planItem) => (
                        <PricingCard
                            key={planItem.title}
                            {...planItem}
                            onBuy={() => handlePayment(planItem)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Billing;