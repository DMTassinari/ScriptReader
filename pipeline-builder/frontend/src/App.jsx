import React, { useCallback, useRef, useState, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { usePipelineStore } from './store/pipelineStore.js';
import { Sidebar } from './components/Sidebar.jsx';
import { Toolbar } from './components/Toolbar.jsx';
import { NodePanel } from './components/NodePanel.jsx';
import { ExecutionPanel } from './components/ExecutionPanel.jsx';

import { InputNode } from './components/nodes/InputNode.jsx';
import { OutputNode } from './components/nodes/OutputNode.jsx';
import { LLMAgentNode } from './components/nodes/LLMAgentNode.jsx';
import { TransformNode } from './components/nodes/TransformNode.jsx';
import { HttpNode } from './components/nodes/HttpNode.jsx';
import { ConditionNode } from './components/nodes/ConditionNode.jsx';
import { PromptTemplateNode } from './components/nodes/PromptTemplateNode.jsx';

const nodeTypes = {
  input: InputNode,
  output: OutputNode,
  llm: LLMAgentNode,
  transform: TransformNode,
  http: HttpNode,
  condition: ConditionNode,
  promptTemplate: PromptTemplateNode,
};

let nodeCounter = 0;
function makeId(type) { return `${type}-${++nodeCounter}-${Date.now()}`; }

const DEFAULT_DATA = {
  input:          { label: '', description: '' },
  output:         { label: '', description: '' },
  llm:            { label: '', model: 'llama3.2', systemPrompt: '', promptTemplate: '{{input}}', ollamaUrl: 'http://localhost:11434' },
  transform:      { label: '', code: 'return input;' },
  http:           { label: '', method: 'GET', url: '', headers: '{}', bodyTemplate: '{{input}}' },
  condition:      { label: '', condition: 'return typeof input === "string" && input.length > 0;' },
  promptTemplate: { label: '', template: '{{input}}' },
};

function Canvas() {
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition } = useReactFlow();

  const {
    nodes, edges,
    onNodesChange, onEdgesChange, onConnect,
    addNode, setSelectedNode,
    activePipeline, savePipeline,
    runPipeline,
  } = usePipelineStore();

  const [showExec, setShowExec] = useState(false);

  // Ctrl+S to save
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); savePipeline(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [savePipeline]);

  const onDragStart = useCallback((event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    const nodeType = event.dataTransfer.getData('application/reactflow');
    if (!nodeType || !activePipeline) return;

    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const id = makeId(nodeType);
    addNode({
      id,
      type: nodeType,
      position,
      data: { ...(DEFAULT_DATA[nodeType] ?? {}) },
    });
  }, [screenToFlowPosition, addNode, activePipeline]);

  const onNodeClick = useCallback((_, node) => {
    setSelectedNode(node.id);
  }, [setSelectedNode]);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const handleRun = (input) => {
    runPipeline(input);
  };

  return (
    <div className="flex flex-col h-screen bg-canvas text-slate-200 overflow-hidden">
      <Toolbar onRun={() => setShowExec(true)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar onDragStart={onDragStart} />

        {/* Canvas area */}
        <div className="flex-1 relative" ref={reactFlowWrapper}>
          {!activePipeline ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 gap-3 select-none">
              <span className="text-6xl">⚡</span>
              <p className="text-lg font-semibold">Create or select a pipeline</p>
              <p className="text-sm">Use the sidebar on the left</p>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              fitView
              deleteKeyCode="Delete"
              snapToGrid
              snapGrid={[16, 16]}
              defaultEdgeOptions={{ animated: true }}
            >
              <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2d3250" />
              <Controls />
              <MiniMap
                nodeColor={(n) => {
                  const map = { input: '#22c55e', output: '#f59e0b', llm: '#6c63ff', transform: '#06b6d4', http: '#3b82f6', condition: '#f59e0b', promptTemplate: '#a855f7' };
                  return map[n.type] ?? '#94a3b8';
                }}
                maskColor="rgba(15, 17, 23, 0.7)"
              />
            </ReactFlow>
          )}
        </div>

        {/* Right panels */}
        <div className="w-72 border-l border-border bg-surface flex flex-col overflow-hidden">
          {showExec ? (
            <ExecutionPanel onRun={handleRun} onClose={() => setShowExec(false)} />
          ) : (
            <NodePanel />
          )}
          {!showExec && activePipeline && (
            <div className="border-t border-border p-2">
              <button
                className="w-full py-2 rounded-lg text-xs font-semibold bg-accent/20 hover:bg-accent/30 text-accent transition-colors"
                onClick={() => setShowExec(true)}
              >▶ Open Run Panel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <Canvas />
    </ReactFlowProvider>
  );
}
