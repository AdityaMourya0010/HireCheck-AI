import Roadmap from "../models/roadmap.model.js";
import redis from "../configs/redis.js"; // Apna redis path check kar lena
import graph from "../graph/roadmap.graph.js"; // Apna LangGraph path check kar lena
import User from "../models/user.js";

// ==========================================
// 1. Generate Roadmap
// ==========================================
export const generateRoadmap = async (req, res) => {
    try {
        const { role, targetPackage, useResume, resume } = req.body;
        const userId = req.user._id;

        // 1. Simple check
        const user = await User.findById(userId);
        if (!user || user.interviewCoin < 20) {
            return res.status(403).json({
                success: false,
                message: "Not enough interview coins",
                interviewCoin: user?.interviewCoin || 0
            });
        }

        // 2. AI call
        const result = await graph.invoke({
            role,
            targetPackage,
            useResume,
            resume,
        });

        const roadmap = await Roadmap.create({
            userId,
            ...result.roadmap
        });

        // 3. AI success -> 20 coins kaato
        user.interviewCoin -= 20;
        await user.save();

        await redis.set(`roadmap:${roadmap._id}`, JSON.stringify(roadmap), "EX", 60 * 60);
        await redis.del(`userRoadmaps:${userId}`);

        return res.status(201).json({
            success: true,
            message: "Roadmap generated successfully.",
            data: roadmap,
            interviewCoin: user.interviewCoin
        });

    } catch (error) {
        console.log("[Roadmap Error]", error.message);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================================
// 2. Get Roadmap By ID
// ==========================================
export const getRoadmapbyId = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id; // 👈 Monolith me yahan se aayega

        // 1. Pehle Redis cache check karo
        const cache = await redis.get(`roadmap:${id}`);
        if (cache) {
            return res.json({
                success: true,
                fromCache: true,
                data: JSON.parse(cache)
            });
        }

        // 2. Agar cache empty hai, toh MongoDB se fetch karo
        const roadmap = await Roadmap.findOne({
            _id: id,
            userId: userId
        });

        if (!roadmap) {
            return res.status(404).json({
                success: false,
                message: "Roadmap not found"
            });
        }

        // 3. Fetch hone ke baad Redis mein cache kar do next time ke liye
        await redis.set(`roadmap:${id}`, JSON.stringify(roadmap), "EX", 60 * 60);

        return res.json({
            success: true,
            fromCache: false,
            data: roadmap
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================================
// 3. Get All Roadmaps
// ==========================================
export const getAllRoadmap = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Redis Cache Check
        const cache = await redis.get(`userRoadmaps:${userId}`);
        if (cache) {
            return res.status(200).json({ 
                success: true, 
                fromCache: true, 
                data: JSON.parse(cache) 
            });
        }

        // 2. Database se fetch karo
        const roadmaps = await Roadmap.find({ userId }).sort({ createdAt: -1 });

        // 3. Database se aane pe cache me save karo (1 ghante ke liye)
        await redis.set(`userRoadmaps:${userId}`, JSON.stringify(roadmaps), "EX", 60 * 60);

        return res.status(200).json({
            success: true,
            fromCache: false,
            data: roadmaps
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};