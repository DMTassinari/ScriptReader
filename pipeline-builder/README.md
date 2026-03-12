# ⚡ Pipeline Builder

A local, free AI agent pipeline builder — like n8n but focused on LLM agents.
Runs entirely on your machine using [Ollama](https://ollama.com) for LLMs.

## Quick Start

### 1. Install Node.js (≥18)

```bash
# macOS
brew install node

# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Install Ollama (local LLM runner)

```bash
# macOS / Linux
curl -fsSL https://ollama.com/install.sh | sh

# Pull a model (free, runs locally)
ollama pull llama3.2        # ~2GB — fast, good quality
# or
ollama pull mistral          # ~4GB — excellent quality
# or
ollama pull phi3             # ~2GB — Microsoft's small model
```

### 3. Start the app

```bash
cd pipeline-builder
./start.sh
```

Open **http://localhost:5173** in your browser.

---

## Architecture

```
pipeline-builder/
├── frontend/        React + Vite + React Flow + Tailwind
│   └── src/
│       ├── App.jsx               Main canvas (drag-drop pipeline editor)
│       ├── store/pipelineStore   Zustand state (nodes, edges, execution)
│       └── components/
│           ├── nodes/            7 node type components
│           ├── Sidebar.jsx       Node palette + pipeline list
│           ├── Toolbar.jsx       Save / Run buttons
│           ├── NodePanel.jsx     Config panel for selected node
│           └── ExecutionPanel.jsx  Input + live results
│
└── backend/         Node.js + Express + SQLite
    └── src/
        ├── server.js             Express app, CORS, routes
        ├── db/database.js        SQLite schema (pipelines + executions)
        ├── routes/
        │   ├── pipelines.js      CRUD for pipelines
        │   ├── execute.js        Run a pipeline
        │   └── ollama.js         List available models
        └── engine/
            ├── executor.js       BFS graph traversal + node dispatch
            └── nodes/            One runner per node type
```

---

## Node Types

| Node | Purpose |
|------|---------|
| **Input** | Entry point — receives your run-time input |
| **Output** | Captures the final result |
| **LLM Agent** | Sends a prompt to an Ollama model and returns the response |
| **Prompt Template** | Renders a template string with `{{input}}` substitution |
| **Transform** | Runs arbitrary JavaScript to reshape data (`return input;`) |
| **HTTP Request** | Calls any external REST API |
| **Condition** | Branches on a JS expression — two output handles (true / false) |

---

## Example Pipelines

### Simple Q&A
```
Input → LLM Agent → Output
```

### Summarise then classify
```
Input → Prompt Template ("Summarise: {{input}}") → LLM Agent (llama3.2) → Prompt Template ("Classify sentiment: {{input}}") → LLM Agent → Output
```

### Fetch + Summarise
```
Input → HTTP Request (GET url) → Transform (return JSON.stringify(input.data)) → LLM Agent → Output
```

### Conditional routing
```
Input → Condition (return input.length > 100)
           ├─ true  → LLM Agent ("Summarise: {{input}}")
           └─ false → LLM Agent ("Elaborate on: {{input}}")
        → Output
```

---

## Tips

- **Drag** nodes from the left panel onto the canvas
- **Connect** nodes by dragging from the right handle of one node to the left handle of the next
- **Click** a node to edit its config in the right panel
- **Delete** selected nodes/edges with the `Delete` key
- **Save** with `Ctrl+S` or the Save button
- **Run** opens the execution panel — paste any text as input

---

## Costs

Zero. Everything runs locally:
- Ollama models are free and run on your CPU/GPU
- SQLite stores pipelines in `backend/data/pipelines.db`
- No external APIs required
