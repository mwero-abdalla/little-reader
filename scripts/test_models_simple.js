#!/usr/bin/env node
/**
 * Simple Ollama quick test – tests each model with one task
 * Properly handles multi-word prompts via stdin
 */

const { spawn } = require('child_process');
const fs = require('fs');

const models = ['qwen2.5-coder:1.5b', 'qwen2.5:1.5b', 'tinyllama', 'mistral'];

const prompts = {
  code: 'Write a React component for a file upload button.',
  content: 'Explain React hooks in 2 sentences for beginners.',
  general: 'What is the MERN stack?',
};

const test = (model, taskName, prompt) => {
  return new Promise((resolve) => {
    console.log(`\n📌 ${model} → ${taskName}`);
    console.log('─'.repeat(50));

    const startTime = Date.now();
    const proc = spawn('ollama', ['run', model, prompt], { stdio: ['inherit', 'pipe', 'pipe'] });

    let output = '';
    proc.stdout.on('data', (data) => {
      output += data.toString();
    });

    proc.on('close', (code) => {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

      if (code !== 0) {
        console.log(`❌ Error (${elapsed}s)`);
        resolve({ model, task: taskName, status: 'error', elapsed });
        return;
      }

      const lines = output.split('\n').slice(0, 4).join('\n');
      console.log(`✅ (${elapsed}s)\n${lines.slice(0, 300)}...\n`);
      resolve({ model, task: taskName, status: 'ok', elapsed });
    });

    proc.on('error', (err) => {
      console.log(`❌ Failed: ${err.message}`);
      resolve({ model, task: taskName, status: 'error', elapsed: 'N/A' });
    });
  });
};

const main = async () => {
  console.log('🚀 Quick Ollama Model Tester');
  console.log('═'.repeat(50));
  console.log(`Testing ${models.length} models × ${Object.keys(prompts).length} tasks\n`);

  const results = [];

  for (const model of models) {
    for (const [taskName, prompt] of Object.entries(prompts)) {
      const result = await test(model, taskName, prompt);
      results.push(result);
    }
  }

  console.log('\n📊 Summary');
  console.log('═'.repeat(50));
  console.table(
    results.map((r) => ({
      Model: r.model.split(':')[0],
      Task: r.task,
      Status: r.status === 'ok' ? '✅' : '❌',
      'Time(s)': r.elapsed,
    }))
  );

  console.log('\n✨ Done!\n');
};

main().catch(console.error);
