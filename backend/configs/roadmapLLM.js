import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();

const roadmapLLM = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY_ROADMAP, 
    model: "openai/gpt-oss-120b", // Tutorial wala model
    temperature: 0.2,
    maxTokens: 4000,
    maxRetries: 2,
});

export default roadmapLLM;

