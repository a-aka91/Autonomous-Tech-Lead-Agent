import * as z from "zod"
import { tool } from "@langchain/core/tools"
import { $ } from 'execa';
import { EXCLUDED_FILES, MAX_CHARS } from "../constants.js";



export const gitDiff = tool(
    async () => {
        try {
            // 1. Get the list of staged files first
            const { stdout: filesOutput } = await $`git diff --staged --name-only`;
    
            if (!filesOutput.trim()) {
                return 'No staged changes found.';
            }
    
            const stagedFiles = filesOutput.split('\n').map((file: String) => file.trim()).filter(Boolean);
    
            // 2. Filter out the files we don't want the AI to waste time reviewing
            const filesToReview = stagedFiles.filter((file: String) => {
                return !EXCLUDED_FILES.some(pattern => file.includes(pattern));
            })
    
            if (filesToReview.length === 0) {
                return "All staged files are excluded from review (e.g., lockfiles or compiled assets). No review needed."
            }
    
            // 3. Get the diff ONLY for the allowed files
                // Execa natively handles expanding the array into safe command-line arguments
            const { stdout: diffOutput } = await $`git diff --staged -- ${filesToReview}`;
    
            // 4. Final Safety Net: Hard truncate if the diff is still aggressively large (e.g., ~20k tokens)
            let finalDiff = diffOutput;
            if (diffOutput.length > MAX_CHARS) {
                console.warn(`\n⚠️ Warning: Diff is extremely large. Truncating to ${MAX_CHARS} characters.`);
                finalDiff = diffOutput.substring(0, MAX_CHARS) + '\n\n... [DIFF TRUNCATED DUE TO SIZE]';
            }
    
            return JSON.stringify({
                diff: finalDiff,
                files: filesToReview
            });
        } catch (error) {
            console.error('Error executing git_diff tool:', error);
            return `Error executing git diff: ${error instanceof Error ? error.message : String(error)}`;
        }
    },
    {
        name: "git_diff",
        description: "Get the git diff of the current staged changes.",
        schema: z.object({}),
    }
);