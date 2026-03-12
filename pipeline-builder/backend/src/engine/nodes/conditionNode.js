export async function runConditionNode(node, input) {
  const { condition = 'return true;' } = node.data;

  let fn;
  try { fn = new Function('input', condition); } catch (e) {
    throw new Error(`Condition syntax error: ${e.message}`);
  }

  let result;
  try { result = fn(input); } catch (e) {
    throw new Error(`Condition runtime error: ${e.message}`);
  }

  const branch = result ? 'true' : 'false';
  return { output: input, branch, logs: [`Condition evaluated → ${branch}`] };
}
