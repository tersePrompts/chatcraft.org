import { nanoid } from "nanoid";

export interface MCPTool {
  name: string;
  description?: string;
  inputSchema: {
    type: "object";
    properties?: Record<string, unknown>;
    required?: string[];
  };
}

export interface MCPServer {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
}

interface JSONRPCRequest {
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: unknown;
}

interface JSONRPCResponse {
  jsonrpc: "2.0";
  id: string | number;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export class MCPClient {
  private url: string;
  private sessionId?: string;

  constructor(url: string) {
    this.url = url;
  }

  private async notify(method: string, params?: unknown): Promise<void> {
    const body = { jsonrpc: "2.0", method, params };
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (this.sessionId) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    await fetch(this.url, { method: "POST", headers, body: JSON.stringify(body) });
  }

  private async request(method: string, params?: unknown): Promise<unknown> {
    const body: JSONRPCRequest = {
      jsonrpc: "2.0",
      id: nanoid(),
      method,
      params,
    };

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (this.sessionId) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }

    const res = await fetch(this.url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    // Capture session ID from response
    const newSessionId = res.headers.get("Mcp-Session-Id");
    if (newSessionId) {
      this.sessionId = newSessionId;
    }

    if (!res.ok) {
      throw new Error(`MCP request failed: ${res.status} ${res.statusText}`);
    }

    const contentType = res.headers.get("Content-Type") || "";

    // Handle SSE streaming response
    if (contentType.includes("text/event-stream")) {
      return this.handleSSE(res);
    }

    // Handle regular JSON response
    const json: JSONRPCResponse = await res.json();
    if (json.error) {
      throw new Error(`MCP error: ${json.error.message}`);
    }
    return json.result;
  }

  private async handleSSE(res: Response): Promise<unknown> {
    const reader = res.body?.getReader();
    if (!reader) throw new Error("No response body");

    const decoder = new TextDecoder();
    let buffer = "";
    let result: unknown;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data) {
            const json: JSONRPCResponse = JSON.parse(data);
            if (json.error) {
              throw new Error(`MCP error: ${json.error.message}`);
            }
            result = json.result;
          }
        }
      }
    }

    return result;
  }

  async initialize(): Promise<{ protocolVersion: string; capabilities: unknown }> {
    const result = await this.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "ChatCraft", version: "1.0.0" },
    });
    await this.notify("notifications/initialized");
    return result as { protocolVersion: string; capabilities: unknown };
  }

  async listTools(): Promise<MCPTool[]> {
    const result = (await this.request("tools/list")) as { tools: MCPTool[] };
    return result.tools || [];
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    const result = (await this.request("tools/call", { name, arguments: args })) as {
      content: Array<{ type: string; text?: string }>;
    };
    // Extract text content from response
    const textContent = result.content?.find((c) => c.type === "text");
    return textContent?.text || JSON.stringify(result.content);
  }
}

// Convert MCP tool to OpenAI function format
export function mcpToolToOpenAI(tool: MCPTool) {
  return {
    name: tool.name,
    description: tool.description || "",
    parameters: tool.inputSchema,
  };
}

// Map of tool name to MCP client for routing calls
const toolToClient = new Map<string, MCPClient>();

// Load tools from all enabled MCP servers
export async function loadMCPTools(): Promise<MCPTool[]> {
  const { default: db } = await import("./db");
  const servers = await db.mcpServers.where("enabled").equals(1).toArray();

  const allTools: MCPTool[] = [];
  toolToClient.clear();

  for (const server of servers) {
    try {
      const disabledTools: string[] = server.disabledTools ? JSON.parse(server.disabledTools) : [];
      const client = new MCPClient(server.url);
      await client.initialize();
      const tools = await client.listTools();
      for (const tool of tools) {
        if (!disabledTools.includes(tool.name)) {
          toolToClient.set(tool.name, client);
          allTools.push(tool);
        }
      }
    } catch (err) {
      console.warn(`Failed to load tools from ${server.name}:`, err);
    }
  }

  return allTools;
}

// Call an MCP tool by name
export async function callMCPTool(name: string, args: Record<string, unknown>): Promise<string> {
  const client = toolToClient.get(name);
  if (!client) {
    throw new Error(`No MCP server found for tool: ${name}`);
  }
  const result = await client.callTool(name, args);
  return typeof result === "string" ? result : JSON.stringify(result);
}
