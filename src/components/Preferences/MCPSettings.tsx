import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Switch,
  VStack,
  IconButton,
  Text,
  Collapse,
  Checkbox,
  Spinner,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { FiTrash2, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { nanoid } from "nanoid";
import db, { MCPServerTable } from "../../lib/db";
import { MCPClient, MCPTool } from "../../lib/mcp";
import { useAlert } from "../../hooks/use-alert";

interface ServerWithTools extends MCPServerTable {
  tools?: MCPTool[];
  loading?: boolean;
  expanded?: boolean;
}

function MCPSettings() {
  const [servers, setServers] = useState<ServerWithTools[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newName, setNewName] = useState("");
  const { info, error } = useAlert();

  useEffect(() => {
    loadServers();
  }, []);

  async function loadServers() {
    const all = await db.mcpServers.toArray();
    setServers(all.map((s) => ({ ...s, expanded: false })));
  }

  async function handleAdd() {
    if (!newUrl || !newName) return;

    const server: MCPServerTable = {
      id: nanoid(),
      name: newName,
      url: newUrl,
      enabled: true,
    };

    try {
      const client = new MCPClient(newUrl);
      await client.initialize();
      await db.mcpServers.add(server);
      setNewUrl("");
      setNewName("");
      loadServers();
      info({ title: "MCP Server Added", message: `Connected to ${newName}` });
    } catch (err: unknown) {
      error({ title: "Connection Failed", message: (err as Error).message });
    }
  }

  async function handleToggle(id: string, enabled: boolean) {
    await db.mcpServers.update(id, { enabled });
    loadServers();
  }

  async function handleDelete(id: string) {
    await db.mcpServers.delete(id);
    loadServers();
  }

  async function handleExpand(server: ServerWithTools) {
    if (server.expanded) {
      setServers((prev) => prev.map((s) => (s.id === server.id ? { ...s, expanded: false } : s)));
      return;
    }

    setServers((prev) => prev.map((s) => (s.id === server.id ? { ...s, loading: true } : s)));

    try {
      const client = new MCPClient(server.url);
      await client.initialize();
      const tools = await client.listTools();
      setServers((prev) =>
        prev.map((s) => (s.id === server.id ? { ...s, tools, loading: false, expanded: true } : s))
      );
    } catch (err: unknown) {
      error({ title: "Failed to load tools", message: (err as Error).message });
      setServers((prev) => prev.map((s) => (s.id === server.id ? { ...s, loading: false } : s)));
    }
  }

  async function handleToolToggle(server: ServerWithTools, toolName: string, enabled: boolean) {
    const disabledTools: string[] = server.disabledTools ? JSON.parse(server.disabledTools) : [];

    const newDisabled = enabled
      ? disabledTools.filter((t) => t !== toolName)
      : [...disabledTools, toolName];

    await db.mcpServers.update(server.id, {
      disabledTools: JSON.stringify(newDisabled),
    });

    setServers((prev) =>
      prev.map((s) =>
        s.id === server.id ? { ...s, disabledTools: JSON.stringify(newDisabled) } : s
      )
    );
  }

  function isToolEnabled(server: ServerWithTools, toolName: string): boolean {
    const disabledTools: string[] = server.disabledTools ? JSON.parse(server.disabledTools) : [];
    return !disabledTools.includes(toolName);
  }

  return (
    <Box my={3}>
      <VStack gap={4} align="stretch">
        <Text fontSize="sm" color="gray.500">
          Connect to MCP servers via Streamable HTTP transport.
        </Text>

        <FormControl>
          <FormLabel>Server Name</FormLabel>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="My MCP Server"
          />
        </FormControl>

        <FormControl>
          <FormLabel>Server URL</FormLabel>
          <Flex gap={2}>
            <Input
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="http://localhost:3000/mcp"
            />
            <Button onClick={handleAdd} colorScheme="blue">
              Add
            </Button>
          </Flex>
        </FormControl>

        {servers.map((server) => (
          <Box key={server.id} borderWidth="1px" borderRadius="md" overflow="hidden">
            <Flex p={3} justify="space-between" align="center">
              <Box flex="1">
                <Text fontWeight="bold">{server.name}</Text>
                <Text fontSize="sm" color="gray.500">
                  {server.url}
                </Text>
              </Box>
              <Flex gap={2} align="center">
                <IconButton
                  aria-label="Expand"
                  icon={
                    server.loading ? (
                      <Spinner size="sm" />
                    ) : server.expanded ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    )
                  }
                  size="sm"
                  variant="ghost"
                  onClick={() => handleExpand(server)}
                />
                <Switch
                  isChecked={server.enabled}
                  onChange={(e) => handleToggle(server.id, e.target.checked)}
                />
                <IconButton
                  aria-label="Delete"
                  icon={<FiTrash2 />}
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(server.id)}
                />
              </Flex>
            </Flex>

            <Collapse in={server.expanded}>
              <Box px={3} pb={3} borderTopWidth="1px">
                <Text fontSize="sm" fontWeight="bold" mb={2} mt={2}>
                  Tools ({server.tools?.length || 0})
                </Text>
                <VStack align="stretch" gap={1}>
                  {server.tools?.map((tool) => (
                    <Flex key={tool.name} justify="space-between" align="center" py={1}>
                      <Box>
                        <Text fontSize="sm">{tool.name}</Text>
                        {tool.description && (
                          <Text fontSize="xs" color="gray.500">
                            {tool.description}
                          </Text>
                        )}
                      </Box>
                      <Checkbox
                        isChecked={isToolEnabled(server, tool.name)}
                        onChange={(e) => handleToolToggle(server, tool.name, e.target.checked)}
                      />
                    </Flex>
                  ))}
                </VStack>
              </Box>
            </Collapse>
          </Box>
        ))}
      </VStack>
    </Box>
  );
}

export default MCPSettings;
