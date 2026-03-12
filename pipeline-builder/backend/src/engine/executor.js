import { runInputNode } from './nodes/inputNode.js';
import { runLLMNode } from './nodes/llmNode.js';
import { runTransformNode } from './nodes/transformNode.js';
import { runHttpNode } from './nodes/httpNode.js';
import { runConditionNode } from './nodes/conditionNode.js';
import { runPromptTemplateNode } from './nodes/promptTemplateNode.js';

const nodeRunners = {
  input: runInputNode,
  llm: runLLMNode,
  transform: runTransformNode,
  http: runHttpNode,
  condition: runConditionNode,
  promptTemplate: runPromptTemplateNode,
  output: async (node, input) => ({ output: input, logs: ['Output node reached'] }),
};

/**
 * Execute a pipeline graph given an initial input.
 * Emits events via the onEvent callback: { type, nodeId, data }
 */
export async function executePipeline(graph, initialInput, onEvent = () => {}) {
  const { nodes, edges } = graph;

  // Build adjacency: nodeId -> list of { targetId, sourceHandle }
  const adjacency = {};
  const incoming = {};
  for (const n of nodes) {
    adjacency[n.id] = [];
    incoming[n.id] = 0;
  }
  for (const e of edges) {
    adjacency[e.source].push({ targetId: e.target, sourceHandle: e.sourceHandle ?? 'default' });
    incoming[e.target] = (incoming[e.target] ?? 0) + 1;
  }

  // Find start nodes (no incoming edges or type === 'input')
  const startNodes = nodes.filter(n => n.type === 'input' || incoming[n.id] === 0);
  if (startNodes.length === 0) throw new Error('No input/start node found in pipeline');

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
  const results = {}; // nodeId -> output value
  const allLogs = [];

  // BFS execution
  const queue = startNodes.map(n => ({ nodeId: n.id, input: initialInput }));
  const visited = new Set();

  while (queue.length > 0) {
    const { nodeId, input } = queue.shift();
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);

    const node = nodeMap[nodeId];
    if (!node) continue;

    onEvent({ type: 'node_start', nodeId, data: { input } });

    let output, logs = [], branch = null;
    const runner = nodeRunners[node.type];

    if (!runner) {
      logs = [`Unknown node type: ${node.type}, passing through`];
      output = input;
    } else {
      try {
        const res = await runner(node, input);
        output = res.output;
        logs = res.logs ?? [];
        branch = res.branch ?? null;
      } catch (err) {
        onEvent({ type: 'node_error', nodeId, data: { error: err.message } });
        allLogs.push(...logs, `ERROR in ${nodeId}: ${err.message}`);
        throw err;
      }
    }

    results[nodeId] = output;
    allLogs.push(...logs);
    onEvent({ type: 'node_complete', nodeId, data: { output, logs } });

    // Queue connected nodes
    for (const edge of adjacency[nodeId]) {
      // For condition nodes, only follow the matching branch handle
      if (branch !== null && edge.sourceHandle !== branch && edge.sourceHandle !== 'default') continue;
      if (!visited.has(edge.targetId)) {
        queue.push({ nodeId: edge.targetId, input: output });
      }
    }
  }

  // Find output node result
  const outputNode = nodes.find(n => n.type === 'output');
  const finalOutput = outputNode ? results[outputNode.id] : Object.values(results).at(-1);

  return { output: finalOutput, logs: allLogs, nodeResults: results };
}
