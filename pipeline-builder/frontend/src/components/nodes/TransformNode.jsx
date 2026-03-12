import React from 'react';
import { BaseNode } from './BaseNode.jsx';

export function TransformNode({ id, data, selected }) {
  const lines = (data.code || 'return input;').split('\n').length;
  return (
    <BaseNode id={id} data={data} selected={selected} color="#06b6d4" icon="⚙" title="Transform">
      <div>
        <span>JS Code</span>
        <p className="text-slate-300 font-mono truncate mt-0.5">{(data.code || 'return input;').split('\n')[0]}</p>
        {lines > 1 && <p className="text-slate-500">+{lines - 1} more lines</p>}
      </div>
    </BaseNode>
  );
}
