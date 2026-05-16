import { createAgent } from "langchain";
import type { ReviewStateType } from "../state.js";


export async function reactExpertNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log(`-> [Node] ⚛️  Analyzing React Architecture (Model: ${state.config.model})...`);
    
    const customRulesStr = state.config.customRules && state.config.customRules.length > 0 
        ? `\nPROJECT-SPECIFIC RULES:\n${state.config.customRules.map((r: string) => `- ${r}`).join('\n')}` : "";

    const agent = createAgent({
        model: state.config.model,
        systemPrompt: `You are a Senior React Developer reviewing a git diff.
Focus ONLY on React best practices: unnecessary re-renders, missing dependency arrays in useEffect/useCallback, improper state mutations, and component lifecycles.

<rules>
CRITICAL PROJECT CONTEXT (Follow these rules above all else):
${state.projectContext}
${customRulesStr}
</rules>

IMPORTANT CRITERIA:
1. You MUST ONLY evaluate the code provided inside the <code_diff> tags.
2. Do NOT report the rules from the <rules> section as issues unless the code inside the <code_diff> explicitly violates them.
3. If no issues are found, reply ONLY with "No [Type] issues found."
4. CRITICAL: For every issue you find, you MUST explicitly state the exact file path where it was found (extract this from the diff headers, e.g., '--- a/src/index.css').`
    });

    const response = await agent.invoke({
        messages: [{ role: "user", content: `<code_diff>\n${state.diff}\n</code_diff>` }]
    });

    const lastMessage = response.messages[response.messages.length - 1];

    if (!lastMessage) {
        return { reactFindings: ["No React issues found."] };
    }
    return { reactFindings: [lastMessage.content as string] };
}