// src/index.ts
import "dotenv/config";
import { createAgent } from "langchain";
import { gitDiff } from "./tools.js";
import { SYSTEM_PROMPT } from "./constants.js";

export async function runAgent() {
    console.log('🚀 Starting Autonomous Tech Lead Agent...');

    // 1. Initialize the Agent using the new createAgent API
    // This automatically wires up the model, tools, and the underlying LangGraph execution loop
    const agent = createAgent({
        model: "openai:gpt-4o", // String identifiers are fully supported here
        tools: [gitDiff],
        systemPrompt: SYSTEM_PROMPT,
    });

    console.log('Agent is analyzing your code...');

    try {
        // 2. Execute the agent
        // `invoke` automatically runs the tool loop until the LLM decides it has finished
        const response = await agent.invoke({
            messages: [
                { 
                    role: "user", 
                    content: "Execute the git_diff tool, review the output, and provide your feedback." 
                }
            ]
        });

        // 3. Extract the final response
        // The invoke method returns the full message history, so the final answer is the last message
        const lastMessage = response.messages[response.messages.length - 1];

        console.log('\n--- Tech Lead Feedback ---');
        console.log(lastMessage?.content);

    } catch (error) {
        console.error('Agent execution failed:', error);
    }
}