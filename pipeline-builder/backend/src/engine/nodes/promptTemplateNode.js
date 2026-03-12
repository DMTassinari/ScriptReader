export async function runPromptTemplateNode(node, input) {
  const { template = '{{input}}' } = node.data;

  const inputStr = typeof input === 'string' ? input : JSON.stringify(input, null, 2);
  const output = template.replace(/\{\{input\}\}/g, inputStr);

  return { output, logs: [`Prompt template rendered (${output.length} chars)`] };
}
