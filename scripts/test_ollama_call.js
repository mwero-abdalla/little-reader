const { execFile } = require('child_process');

const prompt = process.argv.slice(2).join(' ') || 'Reply exactly: node_ok';

execFile('ollama', ['run', 'tinyllama', prompt], { timeout: 60000 }, (err, stdout, stderr) => {
  if (err) {
    console.error('Error:', err.message);
    if (stderr) console.error('Stderr:', stderr.toString().slice(0, 1000));
    process.exit(1);
  }
  console.log(stdout.toString().trim());
});
