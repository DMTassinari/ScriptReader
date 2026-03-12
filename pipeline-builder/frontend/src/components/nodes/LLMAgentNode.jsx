import React from 'react';
import { BaseNode } from './BaseNode.jsx';

export function LLMAgentNode({ id, data, selected }) {
  return (
    <BaseNode id={id} data={data} selected={selected} color="#6c63ff" icon="🤖" title="LLM Agent">
      <div className="space-y-1">
        <div className="flex justify-between">
          <span>Model</span>
          <span className="text-slate-200 font-mono">{data.model || 'llama3.2'}</span>
        </div>
        {data.systemPrompt && (
          <div>
            <span>System</span>
            <p className="text-slate-300 truncate mt-0.5">{data.systemPrompt}</p>
          </div>
        )}
        <div>
          <span>Prompt</span>
          <p className="text-slate-300 truncate mt-0.5">{data.promptTemplate || '{{input}}'}</p>
        </div>
      </div>
    </BaseNode>
  );
}
