import Billing from "../models/billing.model.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import User from "../models/user.js";

// Plans ka price aur coins
const PLANS = {
    starter: { amount: 0, coins: 0 },
    pro: { amount: 199, coins: 500 },
    premium: { amount: 499, coins: 1500 },
};

// ==========================================
// 1. Create Order (Razorpay)
// ==========================================
export const createOrder = async (req, res) => {
    try {
        const userId = req.user?._id || req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "User not authenticated" });
        }

        const { planId, amount: bodyAmount, interviewCoins: bodyCoins } = req.body;

        let amount, interviewCoins;

        if (planId) {
            const selected = PLANS[planId.toLowerCase()];
            if (!selected || selected.amount <= 0) {
                return res.status(400).json({ success: false, message: "Invalid plan" });
            }
            amount = selected.amount;
            interviewCoins = selected.coins;
        } else {
            amount = bodyAmount;
            interviewCoins = bodyCoins;
        }

        if (!amount || isNaN(amount)) {
            return res.status(400).json({ success: false, message: "Invalid amount" });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: amount * 100, // Paise me
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        const billing = await Billing.create({
            userId,
            amount,
            interviewCoins,
            razorpayOrderId: order.id,
            status: "created",
        });

        return res.status(201).json({
            success: true,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
            },
            billingId: billing._id,
        });
    } catch (error) {
        console.log("CreateOrder Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 2. Verify Payment
// ==========================================
export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const userId = req.user._id;

        // 1. Billing record dhundo
        const payment = await Billing.findOne({
            razorpayOrderId: razorpay_order_id,
            userId: userId,
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found or unauthorized",
            });
        }

        // 2. Signature verify karo
        const genSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        if (genSign !== razorpay_signature) {
            payment.status = "failed";
            await payment.save();
            return res.status(400).json({
                success: false,
                message: "Payment verification failed (Invalid signature)",
            });
        }

        // 3. Agar payment pehle se paid hai (double click / refresh case)
        if (payment.status === "paid") {
            const existingUser = await User.findById(userId);
            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                interviewCoin: existingUser?.interviewCoin || 0,
                addedCoins: 0,
            });
        }

        // 4. Status update karo
        payment.status = "paid";
        payment.razorpayPaymentId = razorpay_payment_id;
        payment.razorpaySignature = razorpay_signature;
        await payment.save();

        // 5. User ko coins add karo
        const user = await User.findById(userId);
        if (user) {
            user.interviewCoin += payment.interviewCoins;
            await user.save();
        }

        return res.status(200).json({
            success: true,
            message: "Payment successful",
            interviewCoin: user?.interviewCoin || 0,
            addedCoins: payment.interviewCoins, // 👈 Popup me exact coins dikhane ke liye
        });

    } catch (error) {
        console.log("VerifyPayment Error:", error);
        if (req.body?.razorpay_order_id) {
            await Billing.findOneAndUpdate(
                { razorpayOrderId: req.body.razorpay_order_id },
                { status: "failed" }
            );
        }
        return res.status(500).json({
            success: false,
            message: "Payment verification failed",
        });
    }
};