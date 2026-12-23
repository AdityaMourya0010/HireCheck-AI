import "dotenv/config";
import express from "express";
import { connectDB } from "./configs/db.js";
import redisClient from './configs/redis.js';
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";
import resumeRouter from "./routes/resume.route.js";
import cors from "cors"
import { getCurrentUser } from "./controllers/userdetail.js";
import isAuth from "./middleware/usermiddleware.js";
import interviewRouter from "./routes/interview.route.js";
import roadmapRouter from "./routes/roadmap.route.js";
import billingRouter from "./routes/billing.route.js";
import aiRateLimit from "./middleware/aiRateLimit.js";

const app = express()

app.set("trust proxy", 1);

app.get("/api/health", (req, res) => {
    res.status(200).send("OK");
});

app.use(express.json())
app.use(cookieParser())

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173", // 🔁 badla
    credentials: true
}));


const PORT = process.env.PORT || 8000

app.get("/" , (req,res) => {
    res.send("Hello from index.js")
})

app.use("/api/auth", authRouter);
app.get("/api/auth/me" , isAuth , getCurrentUser)

app.use("/api/resume", isAuth, aiRateLimit, resumeRouter);
app.use("/api/interview", isAuth, aiRateLimit, interviewRouter);
app.use("/api/roadmap", isAuth, aiRateLimit, roadmapRouter);

app.use("/api/billing", isAuth , billingRouter);

app.listen(PORT , ()=> {
    console.log(`server is started at ${PORT}`)
    connectDB()
})

