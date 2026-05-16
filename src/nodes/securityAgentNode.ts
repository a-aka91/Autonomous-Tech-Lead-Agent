import { createAgent } from "langchain";
import type { ReviewStateType } from "../state.js";

// Node 2: Security Specialist
export async function securityAgentNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log(`-> [Node] Analyzing Security (Model: ${state.config.model})...`);
    
    // If the diff was empty or excluded, skip analysis
    if (state.diff.includes("No review needed") || state.diff.includes("No staged changes")) {
        return { securityFindings: ["No changes to review."] };
    }

    // Format any custom rules from the config file
    const customRulesStr = state.config.customRules && state.config.customRules.length > 0 
        ? `\nPROJECT-SPECIFIC RULES (Enforce these strictly):\n${state.config.customRules.map((r: string) => `- ${r}`).join('\n')}`
        : "";
    const securityAgent = createAgent({ model: state.config.model,
    systemPrompt: `You are a strict security specialist reviewing a git diff.
Analyze the code changes for security vulnerabilities.

<rules>
CRITICAL PROJECT CONTEXT (Follow these rules above all else):
${state.projectContext}
${customRulesStr}
</rules>

IMPORTANT CRITERIA:
1. You MUST ONLY evaluate the code provided inside the <code_diff> tags.
2. Do NOT report the rules from the <rules> section as issues unless the code inside the <code_diff> explicitly violates them.
3. If no issues are found, reply ONLY with "No [Type] issues found."
4. CRITICAL: For every issue you find, you MUST explicitly state the exact file path where it was found (extract this from the diff headers, e.g., '--- a/src/index.css').

<code_diff>
${state.diff}
</code_diff>`});

    const response = await securityAgent.invoke({
        messages: [{ role: "user", content: "Format the output strictly according to the required schema." }]
    });
    const lastMessage = response.messages[response.messages.length - 1];

    if (!lastMessage) {
        return { securityFindings: ["No security issues found."] };
    }
    return { securityFindings: [lastMessage.content as string] };
}