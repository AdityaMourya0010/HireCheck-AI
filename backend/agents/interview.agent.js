import interviewLLM from "../configs/interviewllm.js";
import hrInterviewPrompt from "../prompts/hrinterviewPrompts.js";
import technicalInterviewPrompt from "../prompts/techinterviewprompt.js";

export const interviewAgent = async(data) => {
    try{
        const prompt = data.type?.toLowerCase() === "hr" ? hrInterviewPrompt(data) :
        technicalInterviewPrompt(data)

        const response = await interviewLLM.invoke(prompt)

        const cleaned = response.content
        .replace(/```json/g , "")
        .replace(/```/g , "")
        .trim();

        return JSON.parse(cleaned)
    } catch (error) {
         console.log("Interview Agent Parse Error");
         console.log(response.content);

         throw new Error("Failed to generate interview questions.");
    }
}