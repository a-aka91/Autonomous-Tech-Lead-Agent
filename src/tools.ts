import * as z from "zod"
import { tool } from "@langchain/core/tools"
import { $ } from 'execa';

export const gitDiff = tool(
    async () => {
        const { stdout } = await $`git diff --staged`;

        return stdout || 'No staged changes found';
    },
    {
        name: "git_diff",
        description: "Get the git diff of the current staged changes.",
        schema: z.object({}),
    }
);