import React from 'react';
import { Position } from '@xyflow/react';
import { BaseNode } from './BaseNode.jsx';

export function ConditionNode({ id, data, selected }) {
  return (
    <BaseNode
      id={id}
      data={data}
      selected={selected}
      color="#f59e0b"
      icon="◇"
      title="Condition"
      outputs={false}
      extraHandles={[
        { id: 'true', type: 'source', position: Position.Right, top: '35%' },
        { id: 'false', type: 'source', position: Position.Right, top: '65%' },
      ]}
    >
      <div className="space-y-1">
        <p className="text-slate-300 font-mono truncate">{(data.condition || 'return true;').split('\n')[0]}</p>
        <div className="flex justify-end gap-3 text-xs mt-1">
          <span className="text-green-400">→ true</span>
          <span className="text-red-400">→ false</span>
        </div>
      </div>
    </BaseNode>
  );
}
