import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import redisClient from "../configs/redis.js";
import isAuth from "../middleware/usermiddleware.js";
import {
  createRoom,
  updateQuestions,
  joinRoom,
  getRoom,
  startRoom,
  endRoom,
  submitFeedback,
} from "../controllers/peerInterview.controller.js";

const peerInterviewRouter = express.Router();

// Optional auth middleware for candidate guest access on /join and GET /:roomId
const optionalAuth = async (req, res, next) => {
  try {
    const { token } = req.cookies || {};
    if (!token) return next();

    const payload = jwt.verify(token, process.env.JWT_TOKEN);
    if (!payload?._id) return next();

    const isBlocked = await redisClient.exists(`token:${token}`);
    if (isBlocked) return next();

    const user = await User.findById(payload._id);
    if (user) {
      req.user = user;
    }
  } catch (err) {
    // Treat invalid/expired cookie as guest on optional routes
  }
  next();
};

peerInterviewRouter.post("/create", isAuth, createRoom);
peerInterviewRouter.put("/:roomId/questions", isAuth, updateQuestions);
peerInterviewRouter.post("/join", optionalAuth, joinRoom);
peerInterviewRouter.get("/:roomId", optionalAuth, getRoom);
peerInterviewRouter.post("/start", isAuth, startRoom);
peerInterviewRouter.post("/end", isAuth, endRoom);
peerInterviewRouter.post("/feedback", isAuth, submitFeedback);

export default peerInterviewRouter;
