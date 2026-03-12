import { Router } from 'express';

const router = Router();

// Check if Ollama is reachable and list available models
router.get('/models', async (req, res) => {
  const ollamaUrl = process.env.OLLAMA_URL ?? 'http://localhost:11434';
  try {
    const r = await fetch(`${ollamaUrl}/api/tags`);
    if (!r.ok) throw new Error(`Ollama responded with ${r.status}`);
    const data = await r.json();
    res.json({ available: true, models: data.models ?? [] });
  } catch (err) {
    res.json({ available: false, models: [], error: err.message });
  }
});

export default router;
