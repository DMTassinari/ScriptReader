import React from 'react';
import { BaseNode } from './BaseNode.jsx';

export function OutputNode({ id, data, selected }) {
  return (
    <BaseNode id={id} data={data} selected={selected} color="#f59e0b" icon="⏹" title="Output" outputs={false}>
      <p className="text-slate-300 truncate">{data.description || 'Pipeline result'}</p>
    </BaseNode>
  );
}
