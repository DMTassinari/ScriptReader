import React from 'react';
import { BaseNode } from './BaseNode.jsx';

const METHOD_COLORS = { GET: '#22c55e', POST: '#3b82f6', PUT: '#f59e0b', DELETE: '#ef4444', PATCH: '#a855f7' };

export function HttpNode({ id, data, selected }) {
  const method = data.method || 'GET';
  return (
    <BaseNode id={id} data={data} selected={selected} color="#3b82f6" icon="🌐" title="HTTP Request">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xs px-1.5 py-0.5 rounded" style={{ color: METHOD_COLORS[method] ?? '#94a3b8', background: `${METHOD_COLORS[method] ?? '#94a3b8'}22` }}>
            {method}
          </span>
          <span className="text-slate-300 truncate">{data.url || 'https://...'}</span>
        </div>
      </div>
    </BaseNode>
  );
}
