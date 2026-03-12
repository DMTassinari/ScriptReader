import { Router } from 'express';
import { randomUUID } from 'crypto';
import db from '../db/database.js';
import { executePipeline } from '../engine/executor.js';

const router = Router();

// Get execution history for a pipeline
router.get('/pipeline/:pipelineId', (req, res) => {
  const rows = db.prepare(
    'SELECT id, pipeline_id, status, started_at, finished_at FROM executions WHERE pipeline_id = ? ORDER BY started_at DESC LIMIT 50'
  ).all(req.params.pipelineId);
  res.json(rows);
});

// Get a specific execution
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM executions WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json({ ...row, logs: JSON.parse(row.logs ?? '[]'), output: row.output ? JSON.parse(row.output) : null });
});

// Execute a pipeline (stores result and returns it)
router.post('/pipeline/:pipelineId', async (req, res) => {
  const pipeline = db.prepare('SELECT * FROM pipelines WHERE id = ?').get(req.params.pipelineId);
  if (!pipeline) return res.status(404).json({ error: 'Pipeline not found' });

  const input = req.body.input ?? '';
  const execId = randomUUID();
  const logs = [];
  const nodeEvents = [];

  db.prepare('INSERT INTO executions (id, pipeline_id, status, input) VALUES (?, ?, \'running\', ?)').run(execId, pipeline.id, JSON.stringify(input));

  try {
    const graph = JSON.parse(pipeline.graph);
    const result = await executePipeline(graph, input, (event) => {
      nodeEvents.push(event);
      logs.push(`[${event.type}] node:${event.nodeId}` + (event.data?.logs ? ' - ' + event.data.logs.join(', ') : ''));
    });

    db.prepare(
      'UPDATE executions SET status = \'success\', output = ?, logs = ?, finished_at = datetime(\'now\') WHERE id = ?'
    ).run(JSON.stringify(result.output), JSON.stringify(logs), execId);

    res.json({ execId, status: 'success', output: result.output, logs, nodeResults: result.nodeResults });
  } catch (err) {
    logs.push(`FATAL: ${err.message}`);
    db.prepare(
      'UPDATE executions SET status = \'error\', logs = ?, finished_at = datetime(\'now\') WHERE id = ?'
    ).run(JSON.stringify(logs), execId);

    res.status(500).json({ execId, status: 'error', error: err.message, logs });
  }
});

export default router;
