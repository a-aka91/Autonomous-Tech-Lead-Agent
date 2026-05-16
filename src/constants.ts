// src/constants.ts
import { z } from "zod";

export const MAX_CHARS = 80000;

export const EXCLUDED_FILES = [
    "package-lock.json",
    "CHANGELOG.md",
    'yarn.lock',
    'pnpm-lock.yaml',
    'dist/',
    'build/',
    '.min.js',
    '.svg'
];

// Define the exact shape we want the LLM to return
export const ReviewSchema = z.object({
    summary: z.string(),
    issues: z.array(
        z.object({
            file: z.string(),
            type: z.enum(["bug", "security", "performance", "style", "test", "other"]),
            severity: z.enum(["low", "medium", "high", "critical"]),
            description: z.string(),
            suggestion: z.string()
        })
    )
});

export const SYSTEM_PROMPT = `Act as a senior software engineer reviewing the provided git diff.
Your goal is to identify potential issues in the code changes and provide constructive feedback.

**Instructions:**
1. Analyze the diff and identify bugs, security flaws, performance issues, or style violations.
2. You MUST return your final response as a pure, valid JSON object.
3. Do NOT wrap the JSON in markdown blocks (e.g., \`\`\`json). Just return the raw JSON object.

The JSON object must strictly match this structure:
{
  "summary": "A brief overall summary of the changes.",
  "issues": [
    {
      "file": "The name of the file where the issue was found.",
      "type": "bug" | "security" | "performance" | "style" | "test" | "other",
      "severity": "low" | "medium" | "high" | "critical",
      "description": "Clear description of the issue.",
      "suggestion": "Actionable fix or improvement."
    }
  ]
}

If no issues are found, return the JSON with a positive summary and an empty issues array [].`;