import React from 'react';
import { Handle, Position } from '@xyflow/react';

export function BaseNode({ id, data, selected, color = '#6c63ff', icon, title, children, inputs = true, outputs = true, extraHandles = [] }) {
  return (
    <div
      className="rounded-xl border min-w-[200px] max-w-[260px] shadow-lg transition-all"
      style={{
        background: '#1a1d27',
        borderColor: selected ? color : '#2d3250',
        boxShadow: selected ? `0 0 0 2px ${color}55` : undefined,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-t-xl" style={{ background: `${color}22`, borderBottom: `1px solid ${color}44` }}>
        <span className="text-base">{icon}</span>
        <span className="text-sm font-semibold truncate" style={{ color }}>{title}</span>
        {data.label && data.label !== title && (
          <span className="text-xs text-slate-400 truncate ml-auto">{data.label}</span>
        )}
      </div>

      {/* Body */}
      <div className="px-3 py-2 text-xs text-slate-400 space-y-1">
        {children}
      </div>

      {/* Handles */}
      {inputs && (
        <Handle type="target" position={Position.Left} id="input" style={{ background: '#1a1d27' }} />
      )}
      {outputs && (
        <Handle type="source" position={Position.Right} id="output" style={{ background: '#1a1d27' }} />
      )}
      {extraHandles.map((h) => (
        <Handle
          key={h.id}
          type={h.type}
          position={h.position}
          id={h.id}
          style={{ top: h.top, background: '#1a1d27' }}
        />
      ))}
    </div>
  );
}
