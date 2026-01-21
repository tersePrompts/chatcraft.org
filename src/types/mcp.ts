export interface MCPServerConfig {
  id: string;
  name: string;
  transportType: "sse" | "stdio";
  url?: string;
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  auth?: {
    type: "basic" | "bearer" | "none";
    username?: string;
    password?: string;
    token?: string;
  };
  headers?: Record<string, string>;
  enabled: boolean;
  tools?: MCPToolConfig[];
  createdAt: number;
  updatedAt: number;
}

export interface MCPToolConfig {
  name: string;
  description?: string;
  inputSchema?: any;
  enabled: boolean;
}

export interface MCPResource {
  uri: string;
  name?: string;
  mimeType?: string;
  serverId: string;
  serverName: string;
}

export interface MCPTool {
  name: string;
  description?: string;
  inputSchema?: any;
  serverId: string;
  serverName: string;
  enabled: boolean;
}

export interface MCPConnectionResult {
  success: boolean;
  tools?: MCPToolConfig[];
  error?: string;
}