import { createAgent } from "langchain";
import type { ReviewStateType } from "../state.js";

export async function cssArchitectNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log(`-> [Node] 🎨 Analyzing CSS/Styling (Model: ${state.config.model})...`);
    
    const customRulesStr = state.config.customRules && state.config.customRules.length > 0 
        ? `\nPROJECT-SPECIFIC RULES:\n${state.config.customRules.map((r: string) => `- ${r}`).join('\n')}` : "";

    const agent = createAgent({
        model: state.config.model,
        systemPrompt: `You are a UI/CSS Architect reviewing a git diff.
Focus ONLY on styling: flag bad CSS practices, improper responsive design breakpoints, and suggest modern CSS solutions (like grid/flexbox) or valid utility classes if a framework like Tailwind is inferred.

<rules>
CRITICAL PROJECT CONTEXT:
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
        return { cssFindings: ["No CSS issues found."] };
    }
    return { cssFindings: [lastMessage.content as string] };
}