import { createAgent } from "langchain";
import type { ReviewStateType } from "../state.js";
import { ReviewSchema } from "../constants.js";

export async function compileReportNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log("-> [Node] 🧠 Compiling Final Synthesized Report...");
    
    // 1. Gather all findings from whichever experts were activated
    // We filter out the generic "No issues found" responses so the compiler only sees actionable feedback
    const allFindings = [
        ...state.securityFindings,
        ...state.reactFindings,
        ...state.tsFindings,
        ...state.cssFindings
    ].filter(finding => 
        finding && 
        !finding.includes("No changes to review") && 
        !finding.toLowerCase().includes("no security issues found") &&
        !finding.toLowerCase().includes("no react issues found") &&
        !finding.toLowerCase().includes("no typescript issues found") &&
        !finding.toLowerCase().includes("no css issues found")
    );

    const compilerAgent = createAgent({
        model: state.config.model,
        systemPrompt: `You are the Lead Tech Compiler for a multi-agent code review system.
Review the raw findings from your specialized experts below, and compile them into a cohesive, final JSON report.
Ensure the summary reflects the combined findings. If there are no actionable issues, generate a highly positive summary and an empty issues array [].

RAW EXPERT FINDINGS:
${allFindings.length > 0 ? allFindings.join('\n\n---\n\n') : "All experts reported flawless code. No issues found."}`,
        responseFormat: ReviewSchema 
    });

    const response = await compilerAgent.invoke({
        messages: [{ role: "user", content: "Format the output strictly according to the required schema." }]
    });
    
    return { finalReport: JSON.stringify(response.structuredResponse) };
}