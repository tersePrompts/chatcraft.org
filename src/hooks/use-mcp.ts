import { useCallback, useEffect, useState } from "react";
import { MCPStorage } from "../lib/mcp-storage";
import { mcpManager } from "../lib/mcp-client";
import { MCPServerConfig, MCPTool, MCPConnectionResult } from "../types/mcp";

export function useMCPServers() {
  const [servers, setServers] = useState<MCPServerConfig[]>([]);
  const [loading, setLoading] = useState(true);

  const loadServers = useCallback(() => {
    const storedServers = MCPStorage.getServers();
    setServers(storedServers);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadServers();
  }, [loadServers]);

  const addServer = useCallback(
    async (config: Omit<MCPServerConfig, "id" | "enabled" | "createdAt" | "updatedAt">) => {
      const newServer: MCPServerConfig = {
        ...config,
        id: crypto.randomUUID(),
        enabled: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      MCPStorage.addServer(newServer);
      loadServers();
      return newServer;
    },
    [loadServers]
  );

  const updateServer = useCallback(
    (id: string, updates: Partial<MCPServerConfig>) => {
      MCPStorage.updateServer(id, updates);
      loadServers();
    },
    [loadServers]
  );

  const deleteServer = useCallback(
    (id: string) => {
      MCPStorage.deleteServer(id);
      mcpManager.disconnect(id);
      loadServers();
    },
    [loadServers]
  );

  const toggleServerEnabled = useCallback(
    (id: string) => {
      const server = MCPStorage.getServer(id);
      if (server) {
        MCPStorage.updateServer(id, { enabled: !server.enabled });
        loadServers();
      }
    },
    [loadServers]
  );

  const toggleTool = useCallback(
    (serverId: string, toolName: string, enabled: boolean) => {
      MCPStorage.updateToolEnabled(serverId, toolName, enabled);
      loadServers();
    },
    [loadServers]
  );

  const toggleAllTools = useCallback(
    (serverId: string, enabled: boolean) => {
      MCPStorage.toggleAllTools(serverId, enabled);
      loadServers();
    },
    [loadServers]
  );

  return {
    servers,
    loading,
    addServer,
    updateServer,
    deleteServer,
    toggleServerEnabled,
    toggleTool,
    toggleAllTools,
    refresh: loadServers,
  };
}

export function useMCPConnection() {
  const [connecting, setConnecting] = useState<string | null>(null);

  const testConnection = useCallback(
    async (config: MCPServerConfig): Promise<MCPConnectionResult> => {
      setConnecting(config.id);
      try {
        const result = await mcpManager.connect(config);
        if (result.success && result.tools) {
          await mcpManager.syncTools(config);
        }
        return result;
      } finally {
        if (config.id !== "test") {
          await mcpManager.disconnect(config.id);
        }
        setConnecting(null);
      }
    },
    []
  );

  const connectEnabledServers = useCallback(async (servers: MCPServerConfig[]) => {
    const enabledServers = servers.filter((s) => s.enabled);
    const connectionPromises = enabledServers.map((server) => mcpManager.connect(server));
    return Promise.all(connectionPromises);
  }, []);

  return {
    connecting,
    testConnection,
    connectEnabledServers,
  };
}

export function useMCPTools() {
  const [tools, setTools] = useState<MCPTool[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTools = useCallback(() => {
    const servers = MCPStorage.getEnabledServers();
    const enabledTools = mcpManager.getEnabledTools(servers);
    setTools(enabledTools);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  return { tools, loading, refresh: loadTools };
}