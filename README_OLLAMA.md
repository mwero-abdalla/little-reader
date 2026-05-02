Ollama local integration (quick guide)

Files added:
- `pages/api/ollama.ts` — Next.js API route that proxies a JSON POST to the local `ollama` CLI.
- `scripts/test_ollama_call.js` — simple Node script to test local model calls.

Quick usage

1. Start the Ollama service (if not already running):

```bash
ollama serve &
```

2. Test the model directly from the CLI:

```bash
ollama run tinyllama "Reply exactly: cli_ok"
```

3. Test from node script:

```bash
node scripts/test_ollama_call.js "Reply exactly: node_ok"
```

4. In a Next.js app with `pages` router, POST to `/api/ollama`:

```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"model":"tinyllama","prompt":"Reply exactly: api_ok"}' \
  http://localhost:3000/api/ollama
```

Notes
- The API route calls the `ollama` binary directly — for production, prefer calling the Ollama HTTP API or running a dedicated server-side worker.
- Replace `tinyllama` with any local model name listed by `ollama list`.
