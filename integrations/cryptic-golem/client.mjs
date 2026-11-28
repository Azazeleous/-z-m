// Azazeleous profile adapter for the CRYPTIC Golem runtime.
// No credentials are stored here. Optional CRYPTIC_MCP_TOKEN is read from env.

const base = () => (process.env.CRYPTIC_RUNTIME_URL || "http://127.0.0.1:8765").replace(/\/+$/, "");
const headers = () => {
  const value = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
  if (process.env.CRYPTIC_MCP_TOKEN) value.Authorization = `Bearer ${process.env.CRYPTIC_MCP_TOKEN}`;
  return value;
};

async function request(path, options = {}) {
  const response = await fetch(`${base()}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) },
    signal: AbortSignal.timeout(Number(process.env.CRYPTIC_RUNTIME_TIMEOUT_MS || 30000))
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`CRYPTIC runtime ${path} failed (${response.status}): ${JSON.stringify(payload)}`);
  return payload;
}

async function mcp(method, params = {}) {
  const response = await request("/mcp", {
    method: "POST",
    body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params })
  });
  if (response.error) throw new Error(response.error.message || "MCP request failed");
  return response.result;
}

export const crypticGolem = {
  health: () => request("/healthz"),
  models: () => request("/v1/models"),
  chat: (messages, options = {}) => request("/v1/chat/completions", {
    method: "POST",
    body: JSON.stringify({ model: options.model, messages, stream: false, ...options })
  }),
  initialize: () => mcp("initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "azazeleous-profile-adapter", version: "0.1.0" }
  }),
  tools: async () => (await mcp("tools/list")).tools || [],
  callTool: (name, args = {}) => mcp("tools/call", { name, arguments: args })
};
