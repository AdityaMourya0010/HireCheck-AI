// backend/configs/interviewLLM.js
import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();

const interviewLLM = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY_INTERVIEW, 
    model: "openai/gpt-oss-120b",
    temperature: 0.2,
    maxRetries: 2,
}) 

export default interviewLLM;