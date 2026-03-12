import React, { useEffect, useState } from 'react';
import { usePipelineStore } from '../store/pipelineStore.js';

const NODE_PALETTE = [
  { type: 'input',          icon: '▶',  color: '#22c55e', label: 'Input',           description: 'Pipeline entry point' },
  { type: 'output',         icon: '⏹',  color: '#f59e0b', label: 'Output',          description: 'Collect final result' },
  { type: 'llm',            icon: '🤖', color: '#6c63ff', label: 'LLM Agent',        description: 'Ask an Ollama model' },
  { type: 'promptTemplate', icon: '📝', color: '#a855f7', label: 'Prompt Template', description: 'Build a prompt string' },
  { type: 'transform',      icon: '⚙',  color: '#06b6d4', label: 'Transform',       description: 'JS code to reshape data' },
  { type: 'http',           icon: '🌐', color: '#3b82f6', label: 'HTTP Request',     description: 'Call an external API' },
  { type: 'condition',      icon: '◇',  color: '#f59e0b', label: 'Condition',        description: 'Branch on a condition' },
];

function PipelineItem({ p, active, onLoad, onDelete }) {
  return (
    <div
      className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${active ? 'bg-accent/20 text-white' : 'hover:bg-panel text-slate-300'}`}
      onClick={onLoad}
    >
      <span className="truncate">{p.name}</span>
      <button
        className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-colors ml-2 flex-shrink-0"
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        title="Delete pipeline"
      >✕</button>
    </div>
  );
}

export function Sidebar({ onDragStart }) {
  const { pipelines, activePipeline, fetchPipelines, loadPipeline, createPipeline, deletePipeline } = usePipelineStore();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => { fetchPipelines(); }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createPipeline(newName.trim());
    setNewName('');
    setCreating(false);
  };

  return (
    <aside className="flex flex-col w-64 bg-surface border-r border-border h-full overflow-hidden">
      {/* Logo */}
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <span className="text-xl">⚡</span>
        <span className="font-bold text-white text-sm tracking-wide">Pipeline Builder</span>
      </div>

      {/* Node Palette */}
      <div className="px-3 pt-3 pb-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Nodes</p>
        <p className="text-xs text-slate-600 mb-2">Drag onto the canvas</p>
        <div className="space-y-1">
          {NODE_PALETTE.map((n) => (
            <div
              key={n.type}
              draggable
              onDragStart={(e) => onDragStart(e, n.type)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-transparent hover:border-border hover:bg-panel cursor-grab active:cursor-grabbing transition-colors select-none"
            >
              <span className="text-sm w-5 text-center">{n.icon}</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-200">{n.label}</p>
                <p className="text-xs text-slate-500 truncate">{n.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border mt-2" />

      {/* Pipelines */}
      <div className="flex-1 overflow-y-auto px-3 pt-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pipelines</p>
          <button
            className="text-xs text-accent hover:text-accent-hover font-medium"
            onClick={() => setCreating(true)}
          >+ New</button>
        </div>

        {creating && (
          <div className="mb-2 space-y-1">
            <input
              autoFocus
              className="w-full bg-canvas border border-border rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-accent"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setCreating(false); }}
              placeholder="Pipeline name..."
            />
            <div className="flex gap-1">
              <button className="flex-1 text-xs bg-accent hover:bg-accent-hover text-white rounded py-1" onClick={handleCreate}>Create</button>
              <button className="flex-1 text-xs bg-panel hover:bg-border text-slate-300 rounded py-1" onClick={() => setCreating(false)}>Cancel</button>
            </div>
          </div>
        )}

        {pipelines.length === 0 ? (
          <p className="text-xs text-slate-600 text-center py-4">No pipelines yet.<br />Click "+ New" to create one.</p>
        ) : (
          pipelines.map((p) => (
            <PipelineItem
              key={p.id}
              p={p}
              active={activePipeline?.id === p.id}
              onLoad={() => loadPipeline(p.id)}
              onDelete={() => deletePipeline(p.id)}
            />
          ))
        )}
      </div>
    </aside>
  );
}
