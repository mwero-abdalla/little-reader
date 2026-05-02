#!/usr/bin/env node
/**
 * Multi-model Ollama tester
 * Test all installed models for: code assistance, content creation, general tasks
 */

const { execFile } = require('child_process');
const fs = require('fs');

const models = [
  'qwen2.5-coder:1.5b',
  'qwen2.5:1.5b',
  'tinyllama',
  'mistral',
];

const tasks = {
  code: "Write a Next.js API route for uploading files to MongoDB. Keep it under 200 words.",
  content: "Write a short paragraph about React hooks for a beginner's markdown course. Keep it educational but simple.",
  general: "Explain the MERN stack briefly and suggest one optimization tip.",
  video: "Suggest 3 visual elements to include in a video tutorial about TypeScript. Be specific.",
};

const test = (model, task, prompt) => {
  return new Promise((resolve) => {
    console.log(`\n📌 Testing ${model} on "${task}" task...`);
    console.log('─'.repeat(60));

    const startTime = Date.now();
    execFile('ollama', ['run', model, prompt], { timeout: 90000 }, (err, stdout, stderr) => {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

      if (err) {
        console.error(`❌ Error: ${err.message}`);
        resolve({ model, task, error: err.message, elapsed });
        return;
      }

      const output = stdout.toString().trim();
      const lines = output.split('\n').slice(0, 5).join('\n');
      console.log(`✅ Response (first 5 lines, ${elapsed}s):\n${lines}`);
      if (output.split('\n').length > 5) console.log(`... (truncated)`);

      resolve({ model, task, success: true, elapsed, preview: lines });
    });
  });
};

const main = async () => {
  console.log('🚀 Ollama Multi-Model Tester');
  console.log('═'.repeat(60));
  console.log(`Testing ${models.length} models on ${Object.keys(tasks).length} task types\n`);

  const results = [];

  for (const model of models) {
    for (const [taskName, prompt] of Object.entries(tasks)) {
      const result = await test(model, taskName, prompt);
      results.push(result);
    }
  }

  // Summary
  console.log('\n\n📊 Summary');
  console.log('═'.repeat(60));

  const table = results.map((r) => ({
    Model: r.model,
    Task: r.task,
    Status: r.success ? '✅' : '❌',
    Time: r.elapsed ? `${r.elapsed}s` : 'N/A',
    Error: r.error || 'None',
  }));

  console.table(table);

  // Recommendations
  console.log('\n💡 Recommendations:');
  const byTask = {};
  results.forEach((r) => {
    if (!byTask[r.task]) byTask[r.task] = [];
    byTask[r.task].push(r);
  });

  for (const [task, taskResults] of Object.entries(byTask)) {
    const successful = taskResults.filter((r) => r.success);
    if (successful.length > 0) {
      const fastest = successful.reduce((a, b) =>
        parseFloat(a.elapsed) < parseFloat(b.elapsed) ? a : b
      );
      console.log(`  • ${task}: Use "${fastest.model}" (${fastest.elapsed}s)`);
    }
  }

  console.log('\n✨ Test complete!\n');
};

main().catch(console.error);
