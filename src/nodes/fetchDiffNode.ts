import { gitDiff } from "../tools/getDiff.js";
import type { ReviewStateType } from "../state.js";

// Node 1: Fetch the code
export async function fetchDiffNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log("-> [Node] Fetching Git Diff...");
    const toolOutput = await gitDiff.invoke({}); 
    
    try {
        // Parse the exact data traight from our rtool
        const parsedData = JSON.parse(toolOutput);

        return {
            diff: parsedData.diff,
            files_changed: parsedData.files,
        }

    } catch (error) {
        console.error("Failed to parse tool output:", error);
        return {
            diff: toolOutput,
            files_changed: [],
        }
    }
}
