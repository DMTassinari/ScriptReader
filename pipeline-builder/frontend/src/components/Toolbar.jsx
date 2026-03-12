import React, { useState } from 'react';
import { usePipelineStore } from '../store/pipelineStore.js';

export function Toolbar({ onRun }) {
  const { activePipeline, isDirty, savePipeline, running } = usePipelineStore();

  return (
    <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-surface">
      {activePipeline ? (
        <span className="text-sm font-semibold text-slate-200 truncate max-w-xs">
          {activePipeline.name}
          {isDirty && <span className="ml-1 text-warning text-xs">●</span>}
        </span>
      ) : (
        <span className="text-sm text-slate-500">No pipeline loaded</span>
      )}

      <div className="flex-1" />

      {activePipeline && (
        <>
          <button
            className="px-3 py-1.5 text-xs rounded-lg border border-border text-slate-300 hover:bg-panel disabled:opacity-40 transition-colors"
            onClick={savePipeline}
            disabled={!isDirty}
            title="Save (Ctrl+S)"
          >
            Save
          </button>
          <button
            className="px-4 py-1.5 text-xs rounded-lg font-semibold transition-colors disabled:opacity-40"
            style={{ background: running ? '#374151' : '#6c63ff', color: 'white' }}
            onClick={onRun}
            disabled={running}
          >
            {running ? '⏳ Running…' : '▶ Run'}
          </button>
        </>
      )}
    </div>
  );
}
