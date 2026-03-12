import React, { useState } from 'react';
import { usePipelineStore } from '../store/pipelineStore.js';

export function ExecutionPanel({ onRun, onClose }) {
  const { execution, running } = usePipelineStore();
  const [input, setInput] = useState('');
  const [tab, setTab] = useState('output'); // 'output' | 'logs'

  const handleRun = () => onRun(input);

  const outputStr = execution?.output != null
    ? (typeof execution.output === 'string' ? execution.output : JSON.stringify(execution.output, null, 2))
    : '';

  return (
    <div className="flex flex-col h-full bg-surface border-l border-border">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border">
        <span className="text-sm font-semibold text-slate-200 flex-1">Run Pipeline</span>
        <button className="text-slate-500 hover:text-slate-200 text-lg leading-none" onClick={onClose}>×</button>
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-b border-border space-y-2">
        <label className="text-xs text-slate-400 uppercase tracking-wide font-medium">Input</label>
        <textarea
          className="w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-accent font-mono resize-none"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text or JSON input…"
        />
        <button
          className="w-full py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40"
          style={{ background: running ? '#374151' : '#6c63ff', color: 'white' }}
          onClick={handleRun}
          disabled={running}
        >
          {running ? '⏳ Running…' : '▶ Run'}
        </button>
      </div>

      {/* Result */}
      {(execution || running) && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Status */}
          {execution && (
            <div className={`px-4 py-1.5 text-xs font-semibold flex items-center gap-2 ${execution.status === 'success' ? 'text-success bg-success/10' : 'text-error bg-error/10'}`}>
              {execution.status === 'success' ? '✓ Success' : '✗ Error'}
              {execution.error && <span className="font-normal text-slate-300">— {execution.error}</span>}
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-border px-4">
            {['output', 'logs'].map((t) => (
              <button
                key={t}
                className={`text-xs py-2 mr-4 border-b-2 transition-colors capitalize ${tab === t ? 'border-accent text-accent' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {tab === 'output' && (
              <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono">{outputStr || (running ? 'Running…' : 'No output')}</pre>
            )}
            {tab === 'logs' && (
              <div className="space-y-1">
                {(execution?.logs ?? []).map((l, i) => (
                  <p key={i} className="text-xs font-mono text-slate-400">{l}</p>
                ))}
                {running && <p className="text-xs text-accent animate-pulse">● Processing…</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
