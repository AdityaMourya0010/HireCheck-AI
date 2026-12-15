import Billing from "../models/billing.model.js";
import Razorpay from "razorpay";
import crypto from "crypto"; // 👈 Signature verify karne ke liye
import User from "../models/user.js"; // 👈 Coins add karne ke liye (optional, agar yahin add karne ho)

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
            // fallback agar koi seedha amount bheje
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

        // Frontend `result.data.order.id/amount/currency` expect kar raha hai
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
// 2. Verify Payment (Tutorial Wala Code)
// ==========================================
export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const userId = req.user._id; // 👈 JWT se aayi ID (Session nahi chahiye)

        // 1. Billing record dhundo (Security: Ensure ye payment isi user ka hai)
        const payment = await Billing.findOne({ 
            razorpayOrderId: razorpay_order_id,
            userId: userId 
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found or unauthorized",
            });
        }

        // 2. Signature Generate karo (Tutorial wala tarika)
        const genSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        // 3. Signature match karo
        if (genSign !== razorpay_signature) {
            // Agar match nahi hua, toh failed mark karo
            payment.status = "failed";
            await payment.save();
            return res.status(400).json({
                success: false,
                message: "Payment verification failed (Invalid signature)",
            });
        }

        // 4. Agar payment pehle se paid hai
        if (payment.status === "paid") {
            return res.status(200).json({
                success: true,
                message: "Payment already verified",
            });
        }

        // 5. Status update karo
        payment.status = "paid";
        payment.razorpayPaymentId = razorpay_payment_id;
        payment.razorpaySignature = razorpay_signature;
        await payment.save();

        // 6. 👈 YAHAN COINS ADD KARO (Best Practice)
        // Jab payment verify ho jaye, toh turant user ko coins de do.
        const user = await User.findById(userId);
        if (user) {
            user.interviewCoin += payment.interviewCoins;
            await user.save();
        }

        return res.status(200).json({
            success: true,
            message: "Payment successful",
            interviewCoin: user?.interviewCoin // Frontend ko naya balance bhej do
        });

    } catch (error) {
        console.log(error);
        // Catch block me agar error aaye toh billing status failed kar do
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