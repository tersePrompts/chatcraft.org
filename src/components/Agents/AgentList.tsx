import { Box, Button, Grid, Heading, Text, Avatar, useDisclosure } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import db, { initializeDefaultAgents } from "../../lib/db";
import { ChatCraftAgent } from "../../lib/ChatCraftAgent";
import { ChatCraftChat } from "../../lib/ChatCraftChat";
import { AgentEditor } from "./AgentEditor";

export function AgentList() {
  const [agents, setAgents] = useState<ChatCraftAgent[]>([]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<ChatCraftAgent | undefined>();
  const navigate = useNavigate();

  useEffect(() => {
    loadAgents();
  }, []);

  async function loadAgents() {
    await initializeDefaultAgents();
    const allAgents = await db.agents.toArray();
    const agents = allAgents.map((agent) => ({
      ...agent,
      capabilities: agent.capabilities ? JSON.parse(agent.capabilities) : undefined,
      tags: agent.tags ? JSON.parse(agent.tags) : undefined,
    }));
    setAgents(agents);
  }

  async function createChatWithAgent(agent: ChatCraftAgent) {
    const newChat = new ChatCraftChat({
      agentId: agent.id,
      systemPrompt: agent.systemPrompt,
    });
    await newChat.save();
    navigate(`/c/${newChat.id}`);
  }

  function handleCreateAgent() {
    setEditingAgent(undefined);
    setIsEditorOpen(true);
  }

  function handleEditAgent(agent: ChatCraftAgent) {
    setEditingAgent(agent);
    setIsEditorOpen(true);
  }

  function handleEditorClose() {
    setIsEditorOpen(false);
    loadAgents(); // Refresh the list
  }

  return (
    <Box p={6}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={6}>
        <Heading size="lg">AI Agents</Heading>
        <Button colorScheme="blue" onClick={handleCreateAgent}>
          Create Agent
        </Button>
      </Box>

      <Grid templateColumns="repeat(auto-fill, minmax(300px, 1fr))" gap={4}>
        {agents.map((agent) => (
          <Box
            key={agent.id}
            p={4}
            borderWidth="1px"
            borderRadius="lg"
            borderColor={agent.color}
            _hover={{ shadow: "md", cursor: "pointer" }}
            onClick={() => createChatWithAgent(agent)}
            position="relative"
          >
            <Box display="flex" alignItems="center" mb={2}>
              <Avatar size="sm" name={agent.name} bg={agent.color} mr={3}>
                {agent.avatar}
              </Avatar>
              <Heading size="md">{agent.name}</Heading>
            </Box>

            <Text fontSize="sm" color="gray.600" mb={3}>
              {agent.description}
            </Text>

            <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
              {agent.tags?.map((tag) => (
                <Box key={tag} px={2} py={1} bg="gray.100" borderRadius="md" fontSize="xs">
                  {tag}
                </Box>
              ))}
            </Box>

            {agent.isCustom && (
              <Button
                size="sm"
                variant="ghost"
                position="absolute"
                top={2}
                right={2}
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditAgent(agent);
                }}
              >
                Edit
              </Button>
            )}
          </Box>
        ))}
      </Grid>

      <AgentEditor isOpen={isEditorOpen} onClose={handleEditorClose} agent={editingAgent} />
    </Box>
  );
}
