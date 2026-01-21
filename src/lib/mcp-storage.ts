import { MCPServerConfig, MCPToolConfig } from "../types/mcp";

const STORAGE_KEY = "chatcraft_mcp_servers";
const MAX_SERVERS = 50;

export class MCPStorage {
  static getServers(): MCPServerConfig[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to load MCP servers:", e);
      return [];
    }
  }

  static getServer(id: string): MCPServerConfig | null {
    const servers = this.getServers();
    return servers.find((s) => s.id === id) || null;
  }

  static getEnabledServers(): MCPServerConfig[] {
    return this.getServers().filter((s) => s.enabled);
  }

  static addServer(config: MCPServerConfig): void {
    const servers = this.getServers();
    if (servers.length >= MAX_SERVERS) {
      throw new Error(`Maximum ${MAX_SERVERS} servers allowed`);
    }
    servers.push(config);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(servers));
  }

  static updateServer(id: string, updates: Partial<MCPServerConfig>): void {
    const servers = this.getServers();
    const index = servers.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error("Server not found");
    }
    servers[index] = { ...servers[index], ...updates, updatedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(servers));
  }

  static deleteServer(id: string): void {
    const servers = this.getServers().filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(servers));
  }

  static updateToolEnabled(serverId: string, toolName: string, enabled: boolean): void {
    const server = this.getServer(serverId);
    if (!server || !server.tools) {
      throw new Error("Server or tools not found");
    }
    const tool = server.tools.find((t) => t.name === toolName);
    if (!tool) {
      throw new Error("Tool not found");
    }
    tool.enabled = enabled;
    this.updateServer(serverId, { tools: server.tools });
  }

  static toggleAllTools(serverId: string, enabled: boolean): void {
    const server = this.getServer(serverId);
    if (!server || !server.tools) {
      throw new Error("Server or tools not found");
    }
    const updatedTools = server.tools.map((t) => ({ ...t, enabled }));
    this.updateServer(serverId, { tools: updatedTools });
  }

  static validateConfig(
    config: Pick<MCPServerConfig, "name" | "transportType" | "url" | "command">
  ): { valid: boolean; error?: string } {
    if (!config.name?.trim()) {
      return { valid: false, error: "Server name is required" };
    }
    if (config.transportType === "sse" && !config.url?.trim()) {
      return { valid: false, error: "URL is required for SSE transport" };
    }
    if (config.transportType === "stdio" && !config.command?.trim()) {
      return { valid: false, error: "Command is required for stdio transport" };
    }
    return { valid: true };
  }

  static clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
}