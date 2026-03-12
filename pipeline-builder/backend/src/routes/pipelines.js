import { Router } from 'express';
import { randomUUID } from 'crypto';
import db from '../db/database.js';

const router = Router();

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT id, name, description, created_at, updated_at FROM pipelines ORDER BY updated_at DESC').all();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM pipelines WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json({ ...row, graph: JSON.parse(row.graph) });
});

router.post('/', (req, res) => {
  const { name = 'Untitled Pipeline', description = '', graph = { nodes: [], edges: [] } } = req.body;
  const id = randomUUID();
  db.prepare('INSERT INTO pipelines (id, name, description, graph) VALUES (?, ?, ?, ?)').run(id, name, description, JSON.stringify(graph));
  res.status(201).json({ id, name, description, graph });
});

router.put('/:id', (req, res) => {
  const { name, description, graph } = req.body;
  const row = db.prepare('SELECT * FROM pipelines WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('UPDATE pipelines SET name = ?, description = ?, graph = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
    name ?? row.name,
    description ?? row.description,
    graph ? JSON.stringify(graph) : row.graph,
    req.params.id,
  );
  res.json({ id: req.params.id, name: name ?? row.name });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM pipelines WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

export default router;
