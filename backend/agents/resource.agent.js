import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import roadmapLLM from "../configs/roadmapLLM.js";
import searchVideo from "../configs/youtube.js";


const resourceAgent = async (state) => {
    try {
        const roadmap = state.roadmap;
        // Saare modules ke titles nikaal kar ek string banaya (jaise: "React Basics\nNode.js Setup")
        const moduleTitles = roadmap.modules.map((module) => module.title).join("\n");

        const docsResponse = await roadmapLLM.invoke([
            new SystemMessage(`
You are an expert software engineer.

For every module below return the official documentation.

Rules:
1. Prefer official documentation.
2. If official documentation does not exist, return the best learning article.
3. Return ONLY valid JSON.
4. Do not explain anything.
5. Keep the same title.

Return format:

[
  {
    "title": "",
    "article": ""
  }
]
            `),
            new HumanMessage(`Modules: ${moduleTitles}`)
        ]);

        let docs = [];

        try {
            docs = JSON.parse(
                docsResponse.content
                    .replace(/```json/g, "")
                    .replace(/```/g, "")
                    .trim()
            );
        } catch (error) {
            docs = [];
        }

        // AI se mile articles ko wapas modules me attach kar do
        const updatedModules = roadmap.modules.map((module) => {
            const docInfo = docs.find((d) => d.title === module.title);
            const video =  searchVideo(module.title);
            console.log("Video found for", module.title, ":", video);
            return {
                ...module,
                article: docInfo ? docInfo.article : "",
                youtube: video ? video.url : "" 
            };
        });

        return {
            ...state,
            roadmap: {
                ...roadmap,
                modules: updatedModules
            }
        };

    } catch (error) {
        console.log("Resource Agent Error:", error.message);
        throw error;
    }
};

export default resourceAgent;