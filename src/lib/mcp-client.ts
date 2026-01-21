import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { v4 as uuidv4 } from "uuid";
import { MCPServerConfig, MCPToolConfig, MCPTool, MCPConnectionResult } from "../types/mcp";

export class MCPManager {
  private clients: Map<string, Client> = new Map();

  async connect(server: MCPServerConfig): Promise<MCPConnectionResult> {
    try {
      const client = new Client(
        {
          name: `chatcraft-${server.name.toLowerCase().replace(/\s+/g, "-")}`,
          version: "1.0.0",
        },
        {
          capabilities: {},
        }
      );

      let transport;

      if (server.transportType === "sse") {
        transport = new SSEClientTransport(new URL(server.url!));
      } else {
        transport = new StdioClientTransport({
          command: server.command!,
          args: server.args || [],
          env: server.env,
        });
      }

      await client.connect(transport);

      const toolsResponse = await client.request(
        { method: "tools/list" },
        ListToolsRequestSchema
      );

      const tools: MCPToolConfig[] = (toolsResponse.tools || []).map((tool: any) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        enabled: true,
      }));

      this.clients.set(server.id, client);

      return { success: true, tools };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to connect to MCP server",
      };
    }
  }

  async disconnect(serverId: string): Promise<void> {
    const client = this.clients.get(serverId);
    if (client) {
      await client.close();
      this.clients.delete(serverId);
    }
  }

  async disconnectAll(): Promise<void> {
    const disconnectPromises = Array.from(this.clients.keys()).map((id) => this.disconnect(id));
    await Promise.all(disconnectPromises);
    this.clients.clear();
  }

  async callTool(
    serverId: string,
    toolName: string,
    args: any
  ): Promise<any> {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error("Client not connected");
    }

    const response = await client.request(
      {
        method: "tools/call",
        params: { name: toolName, arguments: args },
      },
      CallToolRequestSchema
    );

    return response;
  }

  async listResources(serverId: string): Promise<any[]> {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error("Client not connected");
    }

    const response = await client.request(
      { method: "resources/list" },
      ListResourcesRequestSchema
    );

    return response.resources || [];
  }

  async readResource(serverId: string, uri: string): Promise<any> {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error("Client not connected");
    }

    const response = await client.request(
      { method: "resources/read", params: { uri } },
      ReadResourceRequestSchema
    );

    return response.contents;
  }

  getConnectedServerIds(): string[] {
    return Array.from(this.clients.keys());
  }

  getEnabledTools(servers: MCPServerConfig[]): MCPTool[] {
    const tools: MCPTool[] = [];

    for (const server of servers) {
      if (server.enabled && server.tools) {
        for (const tool of server.tools) {
          if (tool.enabled) {
            tools.push({
              name: tool.name,
              description: tool.description,
              inputSchema: tool.inputSchema,
              serverId: server.id,
              serverName: server.name,
              enabled: tool.enabled,
            });
          }
        }
      }
    }

    return tools;
  }

  async syncTools(server: MCPServerConfig): Promise<MCPToolConfig[]> {
    const client = this.clients.get(server.id);
    if (!client) {
      throw new Error("Client not connected");
    }

    const toolsResponse = await client.request(
      { method: "tools/list" },
      ListToolsRequestSchema
    );

    const newTools: MCPToolConfig[] = (toolsResponse.tools || []).map((tool: any) => {
      const existing = server.tools?.find((t) => t.name === tool.name);
      return {
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        enabled: existing?.enabled ?? true,
      };
    });

    return newTools;
  }
}

export const mcpManager = new MCPManager();