import { execFile } from 'child_process';
import type { NextApiRequest, NextApiResponse } from 'next';

type Data = { output?: string; error?: string };

export default function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { model = 'tinyllama', prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string') return res.status(400).json({ error: 'Missing prompt (string) in JSON body' });

  execFile('ollama', ['run', model, prompt], { timeout: 120000 }, (err, stdout, stderr) => {
    if (err) {
      const msg = err.message || 'Unknown error';
      return res.status(500).json({ error: `${msg}${stderr ? ' - ' + stderr.toString().slice(0, 500) : ''}` });
    }
    return res.status(200).json({ output: stdout.toString().trim() });
  });
}
