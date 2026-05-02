# Ollama Models & MERN/Next.js Integration Guide

## Installed Models

| Model | Size | Use Case | Speed | Quality |
|-------|------|----------|-------|---------|
| `qwen2.5-coder:1.5b` | 986 MB | Code assist, MERN/TS/Node | ⚡ Fast | ⭐⭐⭐ |
| `qwen2.5:1.5b` | 986 MB | General content, markdown | ⚡ Fast | ⭐⭐⭐ |
| `tinyllama:latest` | 637 MB | Prototyping, lightweight | ⚡⚡ Fastest | ⭐⭐ |
| `mistral:latest` | 4.4 GB | High-quality assistance | ⭐ Slower | ⭐⭐⭐⭐ |

**Alibaba Qwen** (China-based) — excellent open-source models with strong coding and instruction-following capabilities.

---

## Quick Start

### 1. Start Ollama Service

```bash
ollama serve &
```

### 2. Test a Model Directly

```bash
# Fast general purpose
ollama run qwen2.5:1.5b "Write a React hook for fetching data. Explain briefly."

# Code-specific
ollama run qwen2.5-coder:1.5b "Generate TypeScript types for a user profile in MERN."

# Lightweight
ollama run tinyllama "Hello, are you online?"

# High quality
ollama run mistral "Explain Next.js App Router vs Pages Router."
```

### 3. Pull (Download) a Model

```bash
ollama pull qwen2.5:1.5b
ollama pull qwen2.5-coder:1.5b
# or others: tinyllama, mistral
```

---

## Integration: Next.js + React + React Native

### API Route: `/pages/api/ollama.ts`

This route proxies prompts to your local `ollama` CLI.

```typescript
import { execFile } from 'child_process';
import type { NextApiRequest, NextApiResponse } from 'next';

type Data = { output?: string; error?: string };

export default function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { model = 'qwen2.5:1.5b', prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing prompt (string) in JSON body' });
  }

  execFile('ollama', ['run', model, prompt], { timeout: 120000 }, (err, stdout, stderr) => {
    if (err) {
      const msg = err.message || 'Unknown error';
      return res.status(500).json({ 
        error: `${msg}${stderr ? ' - ' + stderr.toString().slice(0, 500) : ''}` 
      });
    }
    return res.status(200).json({ output: stdout.toString().trim() });
  });
}
```

**Frontend (React component):**

```tsx
import { useState } from 'react';

export default function AiAssistant() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [model, setModel] = useState('qwen2.5:1.5b');
  const [loading, setLoading] = useState(false);

  const handleCall = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ollama', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt }),
      });
      const data = await res.json();
      setResponse(data.error || data.output || 'No response');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <select value={model} onChange={(e) => setModel(e.target.value)} className="mb-2">
        <option value="qwen2.5:1.5b">Qwen 2.5 (Fast)</option>
        <option value="qwen2.5-coder:1.5b">Qwen Coder (Code)</option>
        <option value="tinyllama">TinyLlama (Fastest)</option>
        <option value="mistral">Mistral (Best)</option>
      </select>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Ask your AI assistant..."
        className="w-full p-2 border rounded"
      />
      <button
        onClick={handleCall}
        disabled={loading}
        className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
      >
        {loading ? 'Thinking...' : 'Ask'}
      </button>
      {response && <div className="mt-4 p-2 bg-gray-100 rounded">{response}</div>}
    </div>
  );
}
```

### React Native Integration

For React Native (Expo/native), **call your Next.js API** from the mobile app (don't invoke `ollama` directly on the device):

```typescript
// React Native component
import { useState } from 'react';
import { View, TextInput, Button, Text } from 'react-native';

export default function MobileAssistant() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');

  const askOllama = async () => {
    try {
      const res = await fetch('http://your-backend.local:3000/api/ollama', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'qwen2.5:1.5b', prompt }),
      });
      const data = await res.json();
      setResponse(data.output || data.error || 'No response');
    } catch (e) {
      setResponse(`Error: ${e}`);
    }
  };

  return (
    <View>
      <TextInput
        value={prompt}
        onChangeText={setPrompt}
        placeholder="Ask..."
        style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}
      />
      <Button title="Ask AI" onPress={askOllama} />
      {response && <Text>{response}</Text>}
    </View>
  );
}
```

---

## Content Creation: Markdown → Script → Video

### Workflow (High-Level)

1. **Generate course script** using your local model:
   ```bash
   cat course_outline.md | ollama run qwen2.5:1.5b "Convert this outline into a detailed script for a 5-minute video. Keep it concise and engaging."
   ```

2. **Convert script to audio** (use open-source TTS like Coqui):
   ```bash
   # Install Coqui TTS
   pip install TTS

   # Convert markdown/script to audio
   tts --text "Your script here" --model_name "tts_models/en/ljspeech/glow-tts" --out_path "output_audio.wav"
   ```

3. **Generate visuals** (optional, using local image models):
   - Use `Stable Diffusion` locally via `ollama` or `ComfyUI`.
   - Or create simple slides with HTML/headless browser.

4. **Assemble video** using `ffmpeg`:
   ```bash
   ffmpeg -i output_audio.wav -i slides.mp4 -c:v libx264 -c:a aac -shortest output_video.mp4
   ```

### Node.js Helper Script

**`scripts/content_pipeline.js`:**

```javascript
const { execFile } = require('child_process');
const fs = require('fs');

// Read markdown
const markdown = fs.readFileSync('course.md', 'utf8');

// Generate script via ollama
execFile('ollama', [
  'run',
  'qwen2.5:1.5b',
  `Convert this course outline into a detailed video script (keep it under 500 words):\n\n${markdown}`,
], { timeout: 60000 }, (err, stdout) => {
  if (err) {
    console.error('Error:', err.message);
    return;
  }

  const script = stdout.toString();
  console.log('Generated Script:\n', script);

  // Save script
  fs.writeFileSync('generated_script.txt', script);

  // Next: pass to TTS, generate visuals, assemble video
  console.log('Script saved. Next: use TTS, create slides, run ffmpeg.');
});
```

Run:
```bash
node scripts/content_pipeline.js
```

---

## Testing the API

### Test via cURL

```bash
# Start your Next.js dev server
npm run dev

# In another terminal
curl -X POST -H "Content-Type: application/json" \
  -d '{"model":"qwen2.5:1.5b","prompt":"Write a React component hook for pagination"}' \
  http://localhost:3000/api/ollama
```

### Expected Response

```json
{
  "output": "Here's a React hook for pagination:\n\nfunction usePagination(items, pageSize = 10) {\n  const [page, setPage] = useState(1);\n  const start = (page - 1) * pageSize;\n  const end = start + pageSize;\n  return {\n    items: items.slice(start, end),\n    page,\n    setPage,\n    totalPages: Math.ceil(items.length / pageSize),\n  };\n}\n..."
}
```

---

## Model Selection Tips

| Need | Recommended Model | Reason |
|------|-------------------|--------|
| Quick prototyping | `tinyllama` | Smallest, fastest |
| MERN/TypeScript code | `qwen2.5-coder:1.5b` | Code-specialized |
| Course content (markdown) | `qwen2.5:1.5b` | Balanced, good at writing |
| Best quality output | `mistral` | Most capable, but slower |
| Multilingual (if needed) | `qwen2.5:1.5b` | Supports multiple languages |

---

## Environment Setup (Docker Optional)

If you want Ollama isolated in Docker:

```bash
docker run -d --name ollama -p 11434:11434 ollama/ollama

# Pull model inside container
docker exec ollama ollama pull qwen2.5:1.5b
```

Then update your API route to call `http://localhost:11434/api/generate` (HTTP API) instead of the CLI.

---

## Troubleshooting

**Q: API returns "Command failed" or `execFile` timeout**
- Increase timeout in `pages/api/ollama.ts` (currently 120s).
- Ensure Ollama service is running: `ollama serve &`.

**Q: "model not found"**
- Run `ollama list` to see installed models.
- Pull missing model: `ollama pull qwen2.5:1.5b`.

**Q: Performance slow on CPU**
- Use `tinyllama` or lightweight Qwen (1.5B params).
- Consider GPU acceleration if available (adjust Ollama config).

---

## Next Steps

1. Add AI-powered course outline generator in your app.
2. Integrate TTS for video voiceover.
3. Use the API endpoint in React Native app for mobile assistance.
4. Experiment with different prompts and models for your workflows.

Enjoy local, offline AI for your full stack!
