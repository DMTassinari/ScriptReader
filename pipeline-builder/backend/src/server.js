import express from 'express';
import cors from 'cors';
import pipelinesRouter from './routes/pipelines.js';
import executeRouter from './routes/execute.js';
import ollamaRouter from './routes/ollama.js';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));

app.use('/api/pipelines', pipelinesRouter);
app.use('/api/executions', executeRouter);
app.use('/api/ollama', ollamaRouter);

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log(`Pipeline Builder backend running on http://localhost:${PORT}`);
});
