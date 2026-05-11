#!/usr/bin/env node
import { program } from 'commander';
import { $ } from 'execa';

program
    .name('autonomous-tech-lead-agent')
    .description('')
    .version('1.0.0')
    .action(async() => {
        const { stdout } = await $`git diff --staged`;
        if (!stdout) {
            console.log('No changes to commit.');
        } else {
            console.log(`Current diff: ${stdout}`)
        }
        
        
        console.log('🚀 Autonomous Tech Lead Agent');
    });

program.parse();