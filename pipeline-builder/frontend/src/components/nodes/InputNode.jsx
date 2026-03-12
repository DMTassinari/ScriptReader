import React from 'react';
import { BaseNode } from './BaseNode.jsx';

export function InputNode({ id, data, selected }) {
  return (
    <BaseNode id={id} data={data} selected={selected} color="#22c55e" icon="▶" title="Input" inputs={false}>
      <p className="text-slate-300 truncate">{data.description || 'Pipeline entry point'}</p>
    </BaseNode>
  );
}
