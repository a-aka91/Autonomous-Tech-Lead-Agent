import * as z from "zod"
import { tool } from "langchain"
import { $ } from 'execa';

export const gitDiff = tool(
    async () => {
        const { stdout } = await $`git diff --staged`;

        return stdout;
    },
    {
        name: "git_diff",
        description: "Get the git diff of the current branch.",
        schema: z.object({
          query: z.string().describe("Search terms to look for"),
          limit: z.number().describe("Maximum number of results to return"),
        }),
    }
);