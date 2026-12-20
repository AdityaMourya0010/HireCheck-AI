import { app } from "../configs/firebase.js";
import {getAuth} from "firebase-admin/auth"
// import User from "../models/user.model.js"
import redisClient from '../configs/redis.js';
import User from "../models/user.js";
import jwt from 'jsonwebtoken';

export const GoogleAuth = async(req,res) => {
    try{

        const {token} = req.body;
        const decoded = await getAuth(app).verifyIdToken(token)

        let user = await User.findOne({
            firebaseUid:decoded.uid
        })

        
        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name || 'User',
                email: decoded.email
            });
        }

        const customToken = user.getJWT();

        const isProd = process.env.NODE_ENV === "production"

        res.cookie('token', customToken, {
            httpOnly: true,
            secure: isProd,                 
            sameSite: isProd ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            user: user,
            message: "Login Successfully"
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

    export const logout = async (req, res) => {
        try {
            const { token } = req.cookies;
            if (!token) throw new Error("No token found");

            const payload = jwt.decode(token);
            const isProd = process.env.NODE_ENV === "production";

            await redisClient.set(`token:${token}`, 'Blocked');
            await redisClient.expireAt(`token:${token}`, payload.exp);

            res.cookie("token", null, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? 'none' : 'lax',
            expires: new Date(Date.now())
        });
            res.status(200).json({ success: true, message: "Logged Out Successfully" });

        } catch (err) {
            res.status(503).json({ success: false, message: err.message });
        }
};

export const useCoins = async (req, res) => {
    try {
        // ✅ req.user middleware ne set kiya hai (isAuth se)
        const userId = req.user._id;

        const { coins, action } = req.body;

        if (!coins || coins <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid coins amount is required",
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (user.interviewCoin < coins) {
            return res.status(403).json({
                success: false,
                message: "Not enough interview coins",
                interviewCoin: user.interviewCoin,
            });
        }

        // Coins deduct karo
        user.interviewCoin -= coins;
        await user.save();

        // ⚠️ Redis session update ki zaroorat NAHI hai
        // Tera Redis sirf logout blacklist ke liye hai

        return res.status(200).json({
            success: true,
            message: "Interview coins updated successfully",
            action,
            interviewCoin: user.interviewCoin,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const addCoins = async (req, res) => {
    try {
        // 👇 Session aur Redis ka jhanjhat khatam. Direct JWT se ID mil jayegi.
        const userId = req.user._id; 
        
        const { coins } = req.body;

        if (!coins || coins <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid coins are required",
            });
        }

        // Database se user dhundo
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Coins add karo
        user.interviewCoin += Number(coins);
        await user.save();

        // Frontend ko success response bhej do
        return res.status(200).json({
            success: true,
            message: "Coins added successfully",
            interviewCoin: user.interviewCoin,
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
