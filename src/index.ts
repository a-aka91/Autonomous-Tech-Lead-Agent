import "dotenv/config";
import { createAgent } from "langchain";
import { gitDiff } from "./tools.js";
import { SYSTEM_PROMPT } from "./constants.js";

const agent = createAgent({
    model: "openai:gpt-5.4",
    tools: [gitDiff],
    systemPrompt: SYSTEM_PROMPT,
});

async function run() {
    const agent = createAgent({
        model: "openai:gpt-5.4",
        tools: [gitDiff],
        systemPrompt: SYSTEM_PROMPT,
    });
    console.log('🚀 Starting Autonomous Tech Lead Agent...');
    console.log('Queryinggit diff...');

    try {
        const { messages } = await agent.invoke({
            messages: [
                {
                    role: 'user',
                    content: 'act as a senior developer reviewing the provided git diff.'
                }
            ]
        });

        // Extract final agent response from the messages array
        const agentResponse = messages.filter((msg: any) => msg._getType() === 'ai').pop();

        console.log('--- Final Agent Response ---');
        console.log(agentResponse?.content);
    } catch (error) {
        console.error('Agent execution failed:', error);
    }
}

run();