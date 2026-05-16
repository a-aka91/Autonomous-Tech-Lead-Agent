import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

// Calculate the absolute path to the dist/ folder where this code runs
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Tell dotenv to look exactly one level up (in the root of the Autonomous-Tech-Lead-Agent repo)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { StateGraph, START, END } from "@langchain/langgraph";
import ora from "ora";
import { ReviewState } from "./state.js";
import {
    fetchDiffNode,
    securityAgentNode,
    contextRetrieverNode,
    compileReportNode,
    cssArchitectNode,
    tsPedantNode,
    reactExpertNode,
} from "./nodes/index.js";
import { routeReviewers } from "./routesReviewers.js";

export async function runAgent() {
    // 1. Build the State Machine
    const workflow = new StateGraph(ReviewState)
        // Register nodes
        .addNode("fetchDiff", fetchDiffNode)
        .addNode("contextRetriever", contextRetrieverNode)
        .addNode("securityAgent", securityAgentNode)
        .addNode("reactExpert", reactExpertNode)
        .addNode("tsPedant", tsPedantNode)
        .addNode("cssArchitect", cssArchitectNode)
        .addNode('compileReport', compileReportNode)

        // Wire the edges
        .addEdge(START, "fetchDiff")
        
        // Retrieve context after fetching diff
        .addEdge("fetchDiff", "contextRetriever")
        
        .addConditionalEdges('contextRetriever', routeReviewers)

        .addEdge("securityAgent", "compileReport")
        .addEdge("reactExpert", "compileReport")
        .addEdge("tsPedant", "compileReport")
        .addEdge("cssArchitect", "compileReport")
        .addEdge("compileReport", END);

    // 2. Compile into an executable application
    const app = workflow.compile();

    // 1. Look for a local configuration file
    const configPath = path.join(process.cwd(), '.techleadrc.json');
    let projectConfig = { model: "gpt-4o", customRules: [] };

    if (fs.existsSync(configPath)) {
        try {
            const rawConfig = fs.readFileSync(configPath, 'utf-8');
            const parsed = JSON.parse(rawConfig);
            projectConfig = { ...projectConfig, ...parsed };
            console.log(`⚙️  Loaded custom config (.techleadrc.json) - Model: ${projectConfig.model}`);
        } catch (e) {
            console.warn("⚠️  Found .techleadrc.json but failed to parse it. Using defaults.");
        }
    }

    const spinner = ora('🧠 Multi-Agent system routing tasks...').start();

    try {
        // 2. Pass the dynamic config into the initial state of the graph
        const finalState = await app.invoke({
            config: projectConfig
        });

        spinner.succeed('Analysis complete!');

        // 4. Parse and render the final state beautifully
        if (finalState.finalReport) {
            const parsedReview = JSON.parse(finalState.finalReport);
            let hasBlockingIssues = false; // Track if we need to fail the commit

            console.log('\n=======================================');
            console.log('🤖 AUTONOMOUS TECH LEAD REVIEW');
            console.log('=======================================');
            console.log(parsedReview.summary + '\n');

            if (parsedReview.issues && parsedReview.issues.length === 0) {
                console.log('✅ No issues found. Looks good to merge!');
            } else if (parsedReview.issues) {
                parsedReview.issues.forEach((issue: any, index: number) => {
                    const isBlocking = issue.severity === 'critical' || issue.severity === 'high';
                    if (isBlocking) hasBlockingIssues = true;

                    const icon = isBlocking ? '🚨' : (issue.severity === 'medium' ? '⚠️' : '💡');
                    console.log(`${index + 1}. ${icon} [${issue.severity.toUpperCase()}] in ${issue.file}`);
                    console.log(`   Type: ${issue.type}`);
                    console.log(`   Issue: ${issue.description}`);
                    console.log(`   Fix: ${issue.suggestion}\n`);
                });
            }

            // Tell Git whether to proceed or abort
            if (hasBlockingIssues) {
                console.log('\n❌ Commit blocked: Critical or High severity issues found. Please fix them before committing.');
                process.exit(1); 
            } else {
                console.log('\n✅ Review passed! Proceeding with commit.');
                process.exit(0);
            }
        }

    } catch (error) {
        spinner.fail('Graph execution failed.');
        console.error(error);
    }
}