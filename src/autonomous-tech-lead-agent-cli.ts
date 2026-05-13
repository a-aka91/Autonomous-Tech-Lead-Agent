#!/usr/bin/env node
import { program } from 'commander';
import { $ } from 'execa';
import { runAgent } from './index.js';

program
    .name('autonomous-tech-lead-agent')
    .description('AI-powered tech lead for code reviews')
    .version('1.0.0')
    .action(async() => {
        console.log('🚀 Waking up Autonomous Tech Lead Agent...');

        // 1. Quick check: Are there any staged changes?
        const { stdout } = await $`git diff --staged`;
        if (!stdout.trim()) {
            console.log('No staged changes found. Please `git add` some files before requesting a review.');
            return; // Exit early if nothing to review
        } 

        // 2. Trigger the agent
        await runAgent();
    });

program.parse();