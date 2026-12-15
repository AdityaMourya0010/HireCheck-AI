import { StateGraph } from "@langchain/langgraph";
import { RoadmapState } from "./roadmapState.js";
import roadmapAgent from "../agents/roadmap.agent.js";
import resourceAgent from "../agents/resource.agent.js";

// Graph banaya
const graph = new StateGraph(RoadmapState)
    .addNode("roadmapAgent", roadmapAgent)
    .addNode("resourceAgent", resourceAgent)
    
    // Flow define kiya: Start -> Roadmap -> Resource -> End
    .addEdge("__start__", "roadmapAgent")
    .addEdge("roadmapAgent", "resourceAgent")
    .addEdge("resourceAgent", "__end__")
    
    .compile();

export default graph;