import { feedbackAgent } from "../agents/feedback.agent.js"
import { interviewAgent } from "../agents/interview.agent.js"
import { summaryAgent } from "../agents/summary.agent.js"
import Interview from "../models/interview.models.js"

export async function interviewNode(state) {
    try{
            const questions = await interviewAgent({
            role:state.role,
            type:state.type,
            useResume:state.useResume,
            resume:state.resume
            })

            return {
                questions
            }

    } catch(error) {
        console.error("❌ Interview Node Error:", error.message);
        throw new Error("Failed to generate questions"); // Yahan rukna padega

    }
}

export async function feedbackNode(state) {
    try {
        const feedback = await feedbackAgent({
            question: state.question,
            answer: state.answer,
            difficulty: state.difficulty,
        });
        return { feedback };
    } catch (error) {
        console.error("❌ Feedback Node Error:", error.message);
        throw new Error("Failed to generate feedback");
    }
}

export async function summaryNode(state) {
    try {
        const report = await summaryAgent({
            role: state.role,
            type: state.type,
            questions: state.questions,
        });
        return { report };
    } catch (error) {
        console.error("❌ Summary Node Error:", error.message);
        throw new Error("Failed to generate summary");
    }
}