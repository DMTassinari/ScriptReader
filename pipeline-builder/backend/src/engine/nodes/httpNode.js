export async function runHttpNode(node, input) {
  const { url = '', method = 'GET', headers = '{}', bodyTemplate = '{{input}}' } = node.data;

  if (!url) throw new Error('HTTP node: no URL configured');

  let parsedHeaders = {};
  try { parsedHeaders = JSON.parse(headers); } catch { /* ignore */ }

  const reqInit = { method, headers: { 'Content-Type': 'application/json', ...parsedHeaders } };

  if (!['GET', 'HEAD'].includes(method.toUpperCase())) {
    const body = bodyTemplate.replace('{{input}}', typeof input === 'string' ? input : JSON.stringify(input));
    reqInit.body = body;
  }

  const response = await fetch(url, reqInit);
  const text = await response.text();

  let output;
  try { output = JSON.parse(text); } catch { output = text; }

  return { output, logs: [`HTTP ${method} ${url} → ${response.status}`] };
}
