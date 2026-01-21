import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  Textarea,
  VStack,
  HStack,
  Text,
  IconButton,
  Switch,
  Collapse,
  Badge,
  Tooltip,
  useDisclosure,
  Spinner,
} from "@chakra-ui/react";
import { useState } from "react";
import { useMCPServers, useMCPConnection } from "../../hooks/use-mcp";
import { MCPStorage } from "../../lib/mcp-storage";
import { MCPServerConfig } from "../../types/mcp";
import { MdAdd, MdDelete, MdEdit, MdSettings, MdRefresh } from "react-icons/md";

interface MCPServerFormProps {
  onClose: () => void;
  editingServer?: MCPServerConfig | null;
}

function MCPServerForm({ onClose, editingServer }: MCPServerFormProps) {
  const [formData, setFormData] = useState({
    name: editingServer?.name || "",
    transportType: (editingServer?.transportType || "sse") as "sse" | "stdio",
    url: editingServer?.url || "",
    command: editingServer?.command || "",
    args: editingServer?.args?.join("\n") || "",
    authType: (editingServer?.auth?.type || "none") as "basic" | "bearer" | "none",
    username: editingServer?.auth?.username || "",
    password: editingServer?.password || "",
    token: editingServer?.auth?.token || "",
    headers: editingServer?.headers ? JSON.stringify(editingServer.headers, null, 2) : "",
  });

  const [testing, setTesting] = useState(false);
  const { testConnection } = useMCPConnection();

  const handleTestConnection = async () => {
    const validation = MCPStorage.validateConfig({
      name: formData.name,
      transportType: formData.transportType,
      url: formData.url,
      command: formData.command,
    });

    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    const configData: MCPServerConfig = {
      id: editingServer?.id || crypto.randomUUID(),
      name: formData.name,
      transportType: formData.transportType,
      url: formData.transportType === "sse" ? formData.url : undefined,
      command: formData.transportType === "stdio" ? formData.command : undefined,
      args: formData.transportType === "stdio" ? formData.args.split("\n").filter(Boolean) : undefined,
      auth: {
        type: formData.authType,
        username: formData.authType === "basic" ? formData.username : undefined,
        password: formData.authType === "basic" ? formData.password : undefined,
        token: formData.authType === "bearer" ? formData.token : undefined,
      },
      headers: formData.headers ? JSON.parse(formData.headers) : undefined,
      enabled: editingServer?.enabled ?? true,
      createdAt: editingServer?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    };

    setTesting(true);
    try {
      const result = await testConnection(configData);
      if (result.success) {
        alert("Connection successful! Found " + result.tools?.length + " tools");
      } else {
        alert("Connection failed: " + result.error);
      }
    } catch (error: any) {
      alert("Error: " + error.message);
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = () => {
    try {
      const validation = MCPStorage.validateConfig({
        name: formData.name,
        transportType: formData.transportType,
        url: formData.url,
        command: formData.command,
      });

      if (!validation.valid) {
        alert(validation.error);
        return;
      }

      if (formData.headers && formData.headers.trim()) {
        JSON.parse(formData.headers);
      }

      const configData: MCPServerConfig = {
        id: editingServer?.id || crypto.randomUUID(),
        name: formData.name,
        transportType: formData.transportType,
        url: formData.transportType === "sse" ? formData.url : undefined,
        command: formData.transportType === "stdio" ? formData.command : undefined,
        args: formData.transportType === "stdio" ? formData.args.split("\n").filter(Boolean) : undefined,
        auth: {
          type: formData.authType,
          username: formData.authType === "basic" ? formData.username : undefined,
          password: formData.authType === "basic" ? formData.password : undefined,
          token: formData.authType === "bearer" ? formData.token : undefined,
        },
        headers: formData.headers ? JSON.parse(formData.headers) : undefined,
        enabled: editingServer?.enabled ?? true,
        createdAt: editingServer?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      };

      if (editingServer) {
        MCPStorage.updateServer(editingServer.id, configData);
      } else {
        MCPStorage.addServer(configData);
      }

      onClose();
    } catch (error: any) {
      alert("Error: " + error.message);
    }
  };

  return (
    <Box p={4}>
      <VStack spacing={4}>
        <FormControl isRequired>
          <FormLabel>Server Name</FormLabel>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., GitHub MCP"
          />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Transport Type</FormLabel>
          <Select
            value={formData.transportType}
            onChange={(e) => setFormData({ ...formData, transportType: e.target.value as "sse" | "stdio" })}
          >
            <option value="sse">SSE (Server-Sent Events)</option>
            <option value="stdio">STDIO</option>
          </Select>
        </FormControl>

        {formData.transportType === "sse" && (
          <FormControl isRequired>
            <FormLabel>Server URL</FormLabel>
            <Input
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://example.com/mcp"
            />
          </FormControl>
        )}

        {formData.transportType === "stdio" && (
          <FormControl isRequired>
            <FormLabel>Command</FormLabel>
            <Input
              value={formData.command}
              onChange={(e) => setFormData({ ...formData, command: e.target.value })}
              placeholder="npx"
            />
          </FormControl>
        )}

        {formData.transportType === "stdio" && (
          <FormControl>
            <FormLabel>Arguments (one per line)</FormLabel>
            <Textarea
              value={formData.args}
              onChange={(e) => setFormData({ ...formData, args: e.target.value })}
              placeholder="-m\nmy-mcp-server"
              rows={3}
            />
          </FormControl>
        )}

        <FormControl>
          <FormLabel>Authentication Type</FormLabel>
          <Select
            value={formData.authType}
            onChange={(e) => setFormData({ ...formData, authType: e.target.value as any })}
          >
            <option value="none">None</option>
            <option value="basic">Basic Auth</option>
            <option value="bearer">Bearer Token</option>
          </Select>
        </FormControl>

        {formData.authType === "basic" && (
          <>
            <FormControl>
              <FormLabel>Username</FormLabel>
              <Input
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </FormControl>
            <FormControl>
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </FormControl>
          </>
        )}

        {formData.authType === "bearer" && (
          <FormControl>
            <FormLabel>API Token</FormLabel>
            <Input
              value={formData.token}
              onChange={(e) => setFormData({ ...formData, token: e.target.value })}
              placeholder="ghp_xxx or your_api_token"
            />
          </FormControl>
        )}

        <FormControl>
          <FormLabel>Custom Headers (JSON)</FormLabel>
          <Textarea
            value={formData.headers}
            onChange={(e) => setFormData({ ...formData, headers: e.target.value })}
            placeholder='{\n  "x-custom-header": "value"\n}'
            rows={4}
            fontFamily="monospace"
          />
        </FormControl>

        <HStack w="100%" justify="flex-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleTestConnection} isLoading={testing}>
            Test Connection
          </Button>
          <Button colorScheme="blue" onClick={handleSubmit}>
            {editingServer ? "Update" : "Add"} Server
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
}

interface MCPServerItemProps {
  server: MCPServerConfig;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: (enabled: boolean) => void;
  onToggleTool: (toolName: string, enabled: boolean) => void;
  onToggleAllTools: (enabled: boolean) => void;
}

function MCPServerItem({ server, onEdit, onDelete, onToggle, onToggleTool, onToggleAllTools }: MCPServerItemProps) {
  const { isOpen: toolsOpen, onToggle: toggleTools } = useDisclosure();

  const enabledToolsCount = server.tools?.filter((t) => t.enabled).length || 0;
  const totalToolsCount = server.tools?.length || 0;

  return (
    <Box borderWidth="1px" borderRadius="md" p={4}>
      <HStack justify="space-between">
        <HStack>
          <Switch isChecked={server.enabled} onChange={(e) => onToggle(e.target.checked)} />
          <Text fontWeight={server.enabled ? "normal" : "light"}>{server.name}</Text>
          <Badge colorScheme={server.enabled ? "green" : "gray"}>
            {server.transportType}
          </Badge>
          {totalToolsCount > 0 && (
            <Badge colorScheme="blue">
              {enabledToolsCount}/{totalToolsCount} tools
            </Badge>
          )}
        </HStack>
        <HStack>
          {totalToolsCount > 0 && (
            <Tooltip label="Manage tools">
              <IconButton
                aria-label="Manage tools"
                icon={<MdSettings />}
                size="sm"
                variant="ghost"
                onClick={toggleTools}
              />
            </Tooltip>
          )}
          <IconButton aria-label="Edit" icon={<MdEdit />} size="sm" variant="ghost" onClick={onEdit} />
          <IconButton aria-label="Delete" icon={<MdDelete />} size="sm" variant="ghost" onClick={onDelete} />
        </HStack>
      </HStack>

      <Collapse in={toolsOpen} animateOpacity>
        {totalToolsCount > 0 ? (
          <Box mt={4} pt={4} borderTop="1px solid" borderColor="gray.200">
            <HStack mb={3} justify="space-between">
              <Text fontSize="sm" fontWeight="bold">
                Tools
              </Text>
              <HStack spacing={2}>
                <Button size="xs" onClick={() => onToggleAllTools(true)}>
                  Enable All
                </Button>
                <Button size="xs" onClick={() => onToggleAllTools(false)}>
                  Disable All
                </Button>
              </HStack>
            </HStack>
            <VStack align="stretch" spacing={2}>
              {server.tools?.map((tool) => (
                <HStack key={tool.name} justify="space-between" p={2} bg="gray.50" borderRadius="md">
                  <VStack align="start" spacing={0}>
                    <Text fontSize="sm" fontWeight="medium">
                      {tool.name}
                    </Text>
                    {tool.description && (
                      <Text fontSize="xs" color="gray.500" noOfLines={1}>
                        {tool.description}
                      </Text>
                    )}
                  </VStack>
                  <Switch
                    isChecked={tool.enabled}
                    onChange={(e) => onToggleTool(tool.name, e.target.checked)}
                  />
                </HStack>
              ))}
            </VStack>
          </Box>
        ) : (
          <Box mt={4} pt={4} borderTop="1px solid" borderColor="gray.200">
            <Text fontSize="sm" color="gray.500">
              No tools available. Connect to this server to discover tools.
            </Text>
          </Box>
        )}
      </Collapse>
    </Box>
  );
}

export default function MCPServers() {
  const { servers, loading, deleteServer, toggleServerEnabled, toggleTool, toggleAllTools } =
    useMCPServers();
  const { isOpen: formOpen, onOpen: openForm, onClose: closeForm } = useDisclosure();
  const [editingServer, setEditingServer] = useState<MCPServerConfig | null>(null);

  const handleEdit = (server: MCPServerConfig) => {
    setEditingServer(server);
    openForm();
  };

  const handleFormClose = () => {
    setEditingServer(null);
    closeForm();
  };

  return (
    <Box>
      <HStack justify="space-between" mb={4}>
        <Text fontSize="lg" fontWeight="bold">
          MCP Servers
        </Text>
        <Button leftIcon={<MdAdd />} size="sm" onClick={() => setEditingServer(null) || openForm()}>
          Add Server
        </Button>
      </HStack>

      {formOpen && (
        <Box borderWidth="1px" borderRadius="md" p={4} mb={4}>
          <HStack justify="space-between" mb={4}>
            <Text fontWeight="bold">{editingServer ? "Edit Server" : "Add Server"}</Text>
          </HStack>
          <MCPServerForm onClose={handleFormClose} editingServer={editingServer} />
        </Box>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <Spinner />
        </Box>
      ) : servers.length === 0 ? (
        <Box p={8} textAlign="center" borderWidth="1px" borderRadius="md">
          <Text color="gray.500">No MCP servers configured yet.</Text>
          <Text color="gray.400" fontSize="sm" mt={2}>
            Add a server to enable AI tool integration.
          </Text>
        </Box>
      ) : (
        <VStack spacing={3} align="stretch">
          {servers.map((server) => (
            <MCPServerItem
              key={server.id}
              server={server}
              onEdit={() => handleEdit(server)}
              onDelete={() => {
                if (confirm("Delete this server?")) {
                  deleteServer(server.id);
                }
              }}
              onToggle={(enabled) => toggleServerEnabled(server.id)}
              onToggleTool={(name, enabled) => toggleTool(server.id, name, enabled)}
              onToggleAllTools={(enabled) => toggleAllTools(server.id, enabled)}
            />
          ))}
        </VStack>
      )}

      <Box mt={8} p={4} bg="gray.50" borderRadius="md">
        <Text fontSize="sm" fontWeight="bold" mb={2}>
          About MCP Servers
        </Text>
        <Text fontSize="xs" color="gray.600">
          Model Context Protocol (MCP) servers provide tools that the AI can use. Configure servers to
          extend ChatCraft's capabilities with custom tools.
        </Text>
      </Box>
    </Box>
  );
}