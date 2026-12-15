import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import roadmapLLM from "../configs/roadmapLLM.js";
import roadmapPrompt from "../prompts/roadmap.prompt.js";


const roadmapAgent = async (state) => {
    try {
        // Resume check
        const resume = state.useResume
            ? {
                  skills: state.resume.skills,
                  missingSkills: state.resume.missingSkills,
                  projects: state.resume.projects,
                  experience: state.resume.experience,
                  score: state.resume.score,
                  suggestedRole: state.resume.suggestedRole,
                  recommendations: state.resume.recommendations,
              }
            : null;

        // AI ko call karo
        const response = await roadmapLLM.invoke([
            new SystemMessage(roadmapPrompt({})),
            new HumanMessage(JSON.stringify({
                role: state.role,
                targetPackage: state.targetPackage,
                resume: resume
            }))
        ]);

        // Markdown clean karke parse karo
        const roadmap = JSON.parse(response.content
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim()
        );

        // Capitalize Helper (Taaki "easy" -> "Easy", "hard" -> "Hard" ho jaye)
        const capitalize = (value = "") => 
            value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

        roadmap.level = capitalize(roadmap.level);
        
        roadmap.modules = (roadmap.modules || []).map((module) => ({
            ...module,
            difficulty: capitalize(module.difficulty),
        }));

        return {
            ...state,
            roadmap
        };

    } catch (error) {
        console.log("Roadmap Agent Error");
        console.log(error);
        throw error;
    }
};

export default roadmapAgent;