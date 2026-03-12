export async function runInputNode(node, input) {
  return { output: input, logs: [`Input node received: ${JSON.stringify(input)}`] };
}
