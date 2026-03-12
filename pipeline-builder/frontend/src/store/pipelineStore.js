import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';

const API = '/api';

export const usePipelineStore = create((set, get) => ({
  // --- Pipeline list ---
  pipelines: [],
  activePipeline: null,

  // --- Graph state ---
  nodes: [],
  edges: [],
  isDirty: false,

  // --- Execution state ---
  execution: null,   // { status, output, logs, nodeResults }
  running: false,
  activeNodeId: null,

  // --- Node panel ---
  selectedNode: null,

  // ---- Graph mutations (wired to React Flow) ----
  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes), isDirty: true })),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges), isDirty: true })),

  onConnect: (connection) =>
    set((s) => ({ edges: addEdge({ ...connection, animated: true }, s.edges), isDirty: true })),

  addNode: (node) =>
    set((s) => ({ nodes: [...s.nodes, node], isDirty: true })),

  updateNodeData: (nodeId, data) =>
    set((s) => ({
      nodes: s.nodes.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n),
      isDirty: true,
    })),

  setSelectedNode: (nodeId) =>
    set((s) => ({ selectedNode: s.nodes.find((n) => n.id === nodeId) ?? null })),

  // ---- API: load pipeline list ----
  fetchPipelines: async () => {
    const res = await fetch(`${API}/pipelines`);
    const data = await res.json();
    set({ pipelines: data });
  },

  // ---- API: load one pipeline ----
  loadPipeline: async (id) => {
    const res = await fetch(`${API}/pipelines/${id}`);
    const data = await res.json();
    set({
      activePipeline: { id: data.id, name: data.name, description: data.description },
      nodes: data.graph.nodes ?? [],
      edges: data.graph.edges ?? [],
      isDirty: false,
      execution: null,
    });
  },

  // ---- API: create new pipeline ----
  createPipeline: async (name = 'New Pipeline') => {
    const res = await fetch(`${API}/pipelines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, graph: { nodes: [], edges: [] } }),
    });
    const data = await res.json();
    await get().fetchPipelines();
    await get().loadPipeline(data.id);
    return data;
  },

  // ---- API: save current pipeline ----
  savePipeline: async () => {
    const { activePipeline, nodes, edges } = get();
    if (!activePipeline) return;
    await fetch(`${API}/pipelines/${activePipeline.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ graph: { nodes, edges } }),
    });
    set({ isDirty: false });
    await get().fetchPipelines();
  },

  // ---- API: delete pipeline ----
  deletePipeline: async (id) => {
    await fetch(`${API}/pipelines/${id}`, { method: 'DELETE' });
    await get().fetchPipelines();
    if (get().activePipeline?.id === id) {
      set({ activePipeline: null, nodes: [], edges: [], execution: null });
    }
  },

  // ---- API: run pipeline ----
  runPipeline: async (input) => {
    const { activePipeline, savePipeline } = get();
    if (!activePipeline) return;
    await savePipeline();

    set({ running: true, execution: null, activeNodeId: null });

    try {
      const res = await fetch(`${API}/executions/pipeline/${activePipeline.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });
      const data = await res.json();
      set({ execution: data, running: false });
    } catch (err) {
      set({ execution: { status: 'error', error: err.message, logs: [err.message] }, running: false });
    }
  },
}));
