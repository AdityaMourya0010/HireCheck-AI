import "dotenv/config";
import http from "http";
import express from "express";
import { Server } from "socket.io";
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
import peerInterviewRouter from "./routes/peerInterview.route.js";
import { initPeerInterviewSocket } from "./sockets/peerInterview.socket.js";

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true,
    },
});

initPeerInterviewSocket(io);

app.use(express.json())
app.use(cookieParser())

app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}))


const PORT = process.env.PORT || 8000

app.get("/" , (req,res) => {
    res.send("Hello from index.js")
})

app.use("/api/auth", authRouter);
app.get("/api/auth/me" , isAuth , getCurrentUser)

app.use('/api/resume', isAuth , resumeRouter);


app.use("/api/interview" , isAuth , interviewRouter);

app.use("/api/roadmap", isAuth ,  roadmapRouter); 

app.use("/api/billing", isAuth , billingRouter);

app.use("/api/peer-interview", peerInterviewRouter);

server.listen(PORT , ()=> {
    console.log(`server is started at ${PORT}`)
    connectDB()
})

