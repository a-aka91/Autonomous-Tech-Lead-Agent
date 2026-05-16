import { createAgent } from "langchain";
import type { ReviewStateType } from "../state.js";

export async function tsPedantNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log(`-> [Node] 📘 Analyzing TypeScript Strictness (Model: ${state.config.model})...`);
    
    const customRulesStr = state.config.customRules && state.config.customRules.length > 0 
        ? `\nPROJECT-SPECIFIC RULES:\n${state.config.customRules.map((r: string) => `- ${r}`).join('\n')}` : "";

    const agent = createAgent({
        model: state.config.model,
        systemPrompt: `You are an incredibly strict TypeScript Pedant reviewing a git diff.
Focus ONLY on type safety: flag any use of 'any', ensure interfaces/types are exported properly, check for null checking gaps, and demand strict return types for functions.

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
        return { tsFindings: ["No TypeScript issues found."] };
    }
    return { tsFindings: [lastMessage.content as string] };
}
