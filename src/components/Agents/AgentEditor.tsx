import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  Switch,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Box,
  Tag,
  TagLabel,
  TagCloseButton,
  HStack,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { ChatCraftAgent } from "../../lib/ChatCraftAgent";
import db from "../../lib/db";

interface AgentEditorProps {
  isOpen: boolean;
  onClose: () => void;
  agent?: ChatCraftAgent;
}

export function AgentEditor({ isOpen, onClose, agent }: AgentEditorProps) {
  const [formData, setFormData] = useState<Partial<ChatCraftAgent>>({
    name: "",
    description: "",
    systemPrompt: "",
    temperature: 0.7,
    maxTokens: 2000,
    isCustom: true,
    capabilities: {},
    avatar: "🤖",
    color: "#3182CE",
    tags: [],
  });

  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (agent) {
      setFormData(agent);
    } else {
      setFormData({
        name: "",
        description: "",
        systemPrompt: "",
        temperature: 0.7,
        maxTokens: 2000,
        isCustom: true,
        capabilities: {},
        avatar: "🤖",
        color: "#3182CE",
        tags: [],
      });
    }
  }, [agent, isOpen]);

  async function handleSave() {
    if (!formData.name || !formData.description || !formData.systemPrompt) {
      return; // Basic validation
    }

    const agentData: ChatCraftAgent = {
      id: agent?.id || crypto.randomUUID(),
      name: formData.name,
      description: formData.description,
      systemPrompt: formData.systemPrompt,
      temperature: formData.temperature,
      maxTokens: formData.maxTokens,
      defaultModel: formData.defaultModel,
      defaultProvider: formData.defaultProvider,
      capabilities: formData.capabilities,
      avatar: formData.avatar,
      color: formData.color,
      isCustom: true,
      tags: formData.tags || [],
      createdAt: agent?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    const dbData = {
      ...agentData,
      capabilities: agentData.capabilities ? JSON.stringify(agentData.capabilities) : undefined,
      tags: agentData.tags ? JSON.stringify(agentData.tags) : undefined,
    };

    if (agent) {
      await db.agents.update(agent.id, dbData);
    } else {
      await db.agents.add(dbData);
    }

    onClose();
  }

  function handleAddTag() {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tagInput.trim()],
      });
      setTagInput("");
    }
  }

  function handleRemoveTag(tagToRemove: string) {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((tag) => tag !== tagToRemove),
    });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{agent ? "Edit Agent" : "Create Agent"}</ModalHeader>
        <ModalBody>
          <FormControl mb={4}>
            <FormLabel>Name</FormLabel>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Code Assistant"
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Description</FormLabel>
            <Input
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of what this agent does"
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>System Prompt</FormLabel>
            <Textarea
              value={formData.systemPrompt}
              onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
              placeholder="You are a helpful assistant that..."
              rows={6}
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Avatar</FormLabel>
            <Input
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              placeholder="🤖"
              maxLength={2}
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Color</FormLabel>
            <Input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Default Model</FormLabel>
            <Select
              value={formData.defaultModel}
              onChange={(e) => setFormData({ ...formData, defaultModel: e.target.value })}
            >
              <option value="">Use current model</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
              <option value="gpt-4">GPT-4</option>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            </Select>
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Temperature ({formData.temperature})</FormLabel>
            <NumberInput
              value={formData.temperature}
              onChange={(value) => setFormData({ ...formData, temperature: parseFloat(value) })}
              min={0}
              max={2}
              step={0.1}
            >
              <NumberInputField />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Max Tokens</FormLabel>
            <NumberInput
              value={formData.maxTokens}
              onChange={(value) => setFormData({ ...formData, maxTokens: parseInt(value) })}
              min={1}
              max={4000}
            >
              <NumberInputField />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Enable Code Execution</FormLabel>
            <Switch
              isChecked={formData.capabilities?.codeExecution}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  capabilities: {
                    ...formData.capabilities,
                    codeExecution: e.target.checked,
                  },
                })
              }
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>Tags</FormLabel>
            <HStack mb={2}>
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag"
                onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
              />
              <Button onClick={handleAddTag} size="sm">
                Add
              </Button>
            </HStack>
            <Wrap>
              {formData.tags?.map((tag) => (
                <WrapItem key={tag}>
                  <Tag size="sm" colorScheme="blue">
                    <TagLabel>{tag}</TagLabel>
                    <TagCloseButton onClick={() => handleRemoveTag(tag)} />
                  </Tag>
                </WrapItem>
              ))}
            </Wrap>
          </FormControl>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button colorScheme="blue" onClick={handleSave}>
            Save Agent
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
