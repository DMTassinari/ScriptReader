import React from 'react';
import { BaseNode } from './BaseNode.jsx';

export function PromptTemplateNode({ id, data, selected }) {
  return (
    <BaseNode id={id} data={data} selected={selected} color="#a855f7" icon="📝" title="Prompt Template">
      <p className="text-slate-300 truncate">{data.template || '{{input}}'}</p>
    </BaseNode>
  );
}
