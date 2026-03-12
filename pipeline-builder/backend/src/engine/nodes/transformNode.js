export async function runTransformNode(node, input) {
  const { code = 'return input;' } = node.data;

  // Safe-ish sandbox: new Function with only input in scope
  let fn;
  try {
    fn = new Function('input', code);
  } catch (e) {
    throw new Error(`Transform syntax error: ${e.message}`);
  }

  let output;
  try {
    output = fn(input);
  } catch (e) {
    throw new Error(`Transform runtime error: ${e.message}`);
  }

  return { output, logs: [`Transform executed, output type: ${typeof output}`] };
}
