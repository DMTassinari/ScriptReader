export async function runLLMNode(node, input) {
  const { model = 'llama3.2', systemPrompt = '', promptTemplate = '{{input}}', ollamaUrl = 'http://localhost:11434' } = node.data;

  const prompt = promptTemplate.replace('{{input}}', typeof input === 'string' ? input : JSON.stringify(input));

  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: prompt });

  const response = await fetch(`${ollamaUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: false }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Ollama error: ${err}`);
  }

  const data = await response.json();
  const content = data.message?.content ?? '';
  return { output: content, logs: [`LLM [${model}] responded (${content.length} chars)`] };
}
