import {
  Box,
  Button,
  Checkbox,
  HStack,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  PopoverHeader,
  PopoverArrow,
  PopoverCloseButton,
  VStack,
  Text,
  Badge,
  Divider,
  Input,
  InputGroup,
  InputLeftElement,
} from "@chakra-ui/react";
import { useState } from "react";
import { useMCPTools } from "../hooks/use-mcp";
import { FaWrench } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";

interface MCPToolSelectorProps {
  selectedTools: string[];
  onToggleTool: (toolName: string) => void;
}

export default function MCPToolSelector({ selectedTools, onToggleTool }: MCPToolSelectorProps) {
  const { tools, loading } = useMCPTools();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.serverName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedCount = selectedTools.length;

  const groupedTools = filteredTools.reduce(
    (acc, tool) => {
      if (!acc[tool.serverName]) {
        acc[tool.serverName] = [];
      }
      acc[tool.serverName].push(tool);
      return acc;
    },
    {} as Record<string, typeof filteredTools>
  );

  if (loading) {
    return null;
  }

  if (tools.length === 0) {
    return null;
  }

  return (
    <Popover placement="top-start">
      <PopoverTrigger>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<FaWrench />}
          colorScheme={selectedCount > 0 ? "blue" : "gray"}
        >
          MCP Tools {selectedCount > 0 && `(${selectedCount})`}
        </Button>
      </PopoverTrigger>
      <PopoverContent w="400px" maxH="500px" overflowY="auto">
        <PopoverArrow />
        <PopoverCloseButton />
        <PopoverHeader pb={2}>Select MCP Tools</PopoverHeader>
        <PopoverBody>
          <InputGroup mb={3}>
            <InputLeftElement>
              <FiSearch color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="sm"
            />
          </InputGroup>

          {filteredTools.length === 0 ? (
            <Text color="gray.500" fontSize="sm" textAlign="center" py={4}>
              No tools match your search
            </Text>
          ) : (
            <VStack align="stretch" spacing={3}>
              {Object.entries(groupedTools).map(([serverName, serverTools]) => (
                <Box key={serverName}>
                  <HStack mb={2}>
                    <Badge colorScheme="blue">{serverName}</Badge>
                    <Text fontSize="xs" color="gray.500">
                      {serverTools.length} tool{serverTools.length !== 1 ? "s" : ""}
                    </Text>
                  </HStack>
                  <VStack align="stretch" spacing={2} pl={2}>
                    {serverTools.map((tool) => (
                      <HStack key={tool.name} justify="space-between">
                        <Checkbox
                          isChecked={selectedTools.includes(tool.name)}
                          onChange={() => onToggleTool(tool.name)}
                          size="sm"
                        >
                          <Text fontSize="sm">{tool.name}</Text>
                        </Checkbox>
                      </HStack>
                    ))}
                  </VStack>
                  <Divider my={2} />
                </Box>
              ))}
            </VStack>
          )}
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}