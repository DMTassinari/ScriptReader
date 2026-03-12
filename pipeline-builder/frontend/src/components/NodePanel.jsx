import React, { useState, useEffect } from 'react';
import { usePipelineStore } from '../store/pipelineStore.js';

function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      type={type}
      className="w-full bg-canvas border border-border rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-accent"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

function TextArea({ value, onChange, placeholder, rows = 4 }) {
  return (
    <textarea
      className="w-full bg-canvas border border-border rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-accent font-mono resize-y"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
    />
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      className="w-full bg-canvas border border-border rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-accent"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function LLMForm({ data, update, models }) {
  return (
    <>
      <Field label="Model">
        <div className="flex gap-2">
          <Input value={data.model || 'llama3.2'} onChange={(v) => update({ model: v })} placeholder="llama3.2" />
          {models.length > 0 && (
            <select
              className="bg-canvas border border-border rounded-lg px-2 text-xs text-slate-300"
              onChange={(e) => update({ model: e.target.value })}
              value=""
            >
              <option value="">Pick</option>
              {models.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
            </select>
          )}
        </div>
      </Field>
      <Field label="System Prompt">
        <TextArea value={data.systemPrompt || ''} onChange={(v) => update({ systemPrompt: v })} placeholder="You are a helpful assistant..." rows={3} />
      </Field>
      <Field label="Prompt Template">
        <TextArea value={data.promptTemplate || '{{input}}'} onChange={(v) => update({ promptTemplate: v })} placeholder="{{input}}" rows={4} />
        <p className="text-xs text-slate-500">Use {'{{input}}'} to inject the previous node's output</p>
      </Field>
      <Field label="Ollama URL">
        <Input value={data.ollamaUrl || 'http://localhost:11434'} onChange={(v) => update({ ollamaUrl: v })} placeholder="http://localhost:11434" />
      </Field>
    </>
  );
}

function TransformForm({ data, update }) {
  return (
    <Field label="JavaScript Code">
      <TextArea value={data.code || 'return input;'} onChange={(v) => update({ code: v })} placeholder="return input;" rows={10} />
      <p className="text-xs text-slate-500">Function body with <code className="text-accent">input</code> in scope. Must return a value.</p>
    </Field>
  );
}

function HttpForm({ data, update }) {
  return (
    <>
      <Field label="Method">
        <Select value={data.method || 'GET'} onChange={(v) => update({ method: v })} options={['GET','POST','PUT','PATCH','DELETE'].map(m => ({ value: m, label: m }))} />
      </Field>
      <Field label="URL">
        <Input value={data.url || ''} onChange={(v) => update({ url: v })} placeholder="https://api.example.com/endpoint" />
      </Field>
      <Field label="Headers (JSON)">
        <TextArea value={data.headers || '{}'} onChange={(v) => update({ headers: v })} placeholder='{"Authorization": "Bearer ..."}' rows={3} />
      </Field>
      <Field label="Body Template">
        <TextArea value={data.bodyTemplate || '{{input}}'} onChange={(v) => update({ bodyTemplate: v })} placeholder="{{input}}" rows={3} />
      </Field>
    </>
  );
}

function ConditionForm({ data, update }) {
  return (
    <Field label="Condition (JS)">
      <TextArea value={data.condition || 'return true;'} onChange={(v) => update({ condition: v })} placeholder="return typeof input === 'string';" rows={6} />
      <p className="text-xs text-slate-500">Return <code className="text-green-400">true</code> or <code className="text-red-400">false</code>. Connect the two handles on the right.</p>
    </Field>
  );
}

function PromptTemplateForm({ data, update }) {
  return (
    <Field label="Template">
      <TextArea value={data.template || '{{input}}'} onChange={(v) => update({ template: v })} placeholder="Summarize the following:\n\n{{input}}" rows={8} />
      <p className="text-xs text-slate-500">Use {'{{input}}'} anywhere to inject input.</p>
    </Field>
  );
}

function InputForm({ data, update }) {
  return (
    <Field label="Description">
      <Input value={data.description || ''} onChange={(v) => update({ description: v })} placeholder="Pipeline entry point" />
    </Field>
  );
}

function OutputForm({ data, update }) {
  return (
    <Field label="Description">
      <Input value={data.description || ''} onChange={(v) => update({ description: v })} placeholder="Pipeline result" />
    </Field>
  );
}

export function NodePanel() {
  const { selectedNode, updateNodeData } = usePipelineStore();
  const [models, setModels] = useState([]);

  useEffect(() => {
    fetch('/api/ollama/models').then(r => r.json()).then(d => setModels(d.models ?? [])).catch(() => {});
  }, []);

  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 text-sm gap-2 p-4 text-center">
        <span className="text-3xl">◻</span>
        <p>Select a node on the canvas to configure it</p>
      </div>
    );
  }

  const { id, type, data } = selectedNode;
  const update = (patch) => updateNodeData(id, patch);

  const FORMS = {
    input: <InputForm data={data} update={update} />,
    output: <OutputForm data={data} update={update} />,
    llm: <LLMForm data={data} update={update} models={models} />,
    transform: <TransformForm data={data} update={update} />,
    http: <HttpForm data={data} update={update} />,
    condition: <ConditionForm data={data} update={update} />,
    promptTemplate: <PromptTemplateForm data={data} update={update} />,
  };

  const TYPE_LABELS = {
    input: { icon: '▶', color: '#22c55e', label: 'Input Node' },
    output: { icon: '⏹', color: '#f59e0b', label: 'Output Node' },
    llm: { icon: '🤖', color: '#6c63ff', label: 'LLM Agent' },
    transform: { icon: '⚙', color: '#06b6d4', label: 'Transform' },
    http: { icon: '🌐', color: '#3b82f6', label: 'HTTP Request' },
    condition: { icon: '◇', color: '#f59e0b', label: 'Condition' },
    promptTemplate: { icon: '📝', color: '#a855f7', label: 'Prompt Template' },
  };

  const meta = TYPE_LABELS[type] ?? { icon: '◻', color: '#94a3b8', label: type };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-border" style={{ background: `${meta.color}11` }}>
        <div className="flex items-center gap-2">
          <span>{meta.icon}</span>
          <span className="font-semibold text-sm" style={{ color: meta.color }}>{meta.label}</span>
        </div>
        <Field label="Label">
          <input
            className="w-full bg-transparent border-0 border-b border-border text-slate-200 text-sm focus:outline-none focus:border-accent mt-1 pb-0.5"
            value={data.label || ''}
            onChange={(e) => update({ label: e.target.value })}
            placeholder="Node label (optional)"
          />
        </Field>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {FORMS[type] ?? <p className="text-slate-500 text-sm">No config for this node type.</p>}
      </div>
    </div>
  );
}
