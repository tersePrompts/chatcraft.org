import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Text,
  VStack,
  HStack,
  IconButton,
  Alert,
  AlertIcon,
  Spinner,
  Divider,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Badge,
  useToast,
  Checkbox,
  Textarea,
  useColorMode,
} from "@chakra-ui/react";
import { useState } from "react";
import { FaPlus, FaTrash, FaEdit, FaCheck, FaTimes, FaFolder, FaFileAlt } from "react-icons/fa";
import { nanoid } from "nanoid";
import { GitRowsRepoConfig } from "../../types/gitrows";
import { GitRowsStorage } from "../../lib/gitrows-storage";
import { useGitrowsRepos, useGitrowsTest, useGitrowsFiles } from "../../hooks/use-gitrows";

export default function GitRowsRepos() {
  const { repos, loading, addRepo, updateRepo, deleteRepo } = useGitrowsRepos();
  const { testing, testConnection } = useGitrowsTest();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<GitRowsRepoConfig>>({
    name: "",
    repoUrl: "",
    token: "",
    branch: "main",
  });
  const [testResult, setTestResult] = useState<any>(null);
  const toast = useToast();
  const { colorMode } = useColorMode();

  const isDarkMode = colorMode === "dark";

  const handleEdit = (repo: GitRowsRepoConfig) => {
    setEditingId(repo.id);
    setFormData(repo);
    setTestResult(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      name: "",
      repoUrl: "",
      token: "",
      branch: "main",
    });
    setTestResult(null);
  };

  const handleSave = async () => {
    try {
      const repo: GitRowsRepoConfig = {
        id: editingId || nanoid(),
        name: formData.name || "",
        repoUrl: formData.repoUrl || "",
        token: formData.token || "",
        branch: formData.branch || "main",
      };

      if (editingId) {
        updateRepo(repo);
      } else {
        addRepo(repo);
      }
      handleCancel();
      toast({
        title: editingId ? "Repository updated" : "Repository added",
        status: "success",
        duration: 3000,
      });
    } catch (error: any) {
      toast({
        title: "Failed to save repository",
        description: error.message,
        status: "error",
        duration: 3000,
      });
    }
  };

  const handleTest = async () => {
    if (!formData.repoUrl || !formData.token) {
      toast({
        title: "Please provide repository URL and token",
        status: "error",
        duration: 3000,
      });
      return;
    }
    try {
      const result = await testConnection({
        name: formData.name || "",
        repoUrl: formData.repoUrl,
        token: formData.token,
        branch: formData.branch,
      });
      setTestResult(result);
      toast({
        title: "Connection test completed",
        status: result.valid ? "success" : "warning",
        duration: 3000,
      });
    } catch (error: any) {
      setTestResult({ error: error.message });
      toast({
        title: "Connection test failed",
        description: error.message,
        status: "error",
        duration: 3000,
      });
    }
  };

  const renderTestResult = () => {
    if (!testResult) return null;

    if (testResult.error) {
      return (
        <Alert status="error" mb={3}>
          <AlertIcon />
          {testResult.error}
        </Alert>
      );
    }

    return (
      <Alert status={testResult.valid ? "success" : "warning"} mb={3}>
        <AlertIcon />
        <VStack align="start" spacing={1}>
          <Text>{testResult.valid ? "Connection successful" : "Connection issue"}</Text>
          <Text fontSize="sm">{testResult.message?.description}</Text>
          <HStack spacing={2}>
            <Badge colorScheme={testResult.pull ? "green" : "gray"}>
              Read: {testResult.pull ? "Yes" : "No"}
            </Badge>
            <Badge colorScheme={testResult.push ? "green" : "gray"}>
              Write: {testResult.push ? "Yes" : "No"}
            </Badge>
            <Badge colorScheme={testResult.private ? "orange" : "blue"}>
              {testResult.private ? "Private" : "Public"}
            </Badge>
          </HStack>
        </VStack>
      </Alert>
    );
  };

  const renderEditForm = () => (
    <Box
      p={4}
      borderWidth="1px"
      borderRadius="lg"
      bg={isDarkMode ? "gray.800" : "gray.50"}
      mb={4}
    >
      <Text fontWeight="bold" mb={3}>
        {editingId ? "Edit Repository" : "Add New Repository"}
      </Text>
      <VStack spacing={3}>
        <FormControl isRequired>
          <FormLabel>Name</FormLabel>
          <Input
            value={formData.name || ""}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., My Data Repo"
          />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Repository URL</FormLabel>
          <Input
            value={formData.repoUrl || ""}
            onChange={(e) => setFormData({ ...formData, repoUrl: e.target.value })}
            placeholder="https://github.com/username/repo"
          />
        </FormControl>
        <FormControl>
          <FormLabel>Branch (optional)</FormLabel>
          <Input
            value={formData.branch || ""}
            onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
            placeholder="main"
          />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>GitHub Token</FormLabel>
          <Input
            type="password"
            value={formData.token || ""}
            onChange={(e) => setFormData({ ...formData, token: e.target.value })}
            placeholder="ghp_xxxxxxxxxxxx"
          />
          <Text fontSize="xs" color="gray.500" mt={1}>
            Token stored in browser localStorage only
          </Text>
        </FormControl>
        <HStack spacing={2} width="100%">
          <Button
            leftIcon={<FaCheck />}
            colorScheme="blue"
            onClick={handleSave}
            isDisabled={!formData.name || !formData.repoUrl || !formData.token}
            flex={1}
          >
            Save
          </Button>
          <Button
            leftIcon={testing ? <Spinner size="sm" /> : <FaCheck />}
            variant="outline"
            onClick={handleTest}
            isLoading={testing}
            isDisabled={!formData.repoUrl || !formData.token}
          >
            Test
          </Button>
          <Button leftIcon={<FaTimes />} variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>
        </HStack>
        {renderTestResult()}
      </VStack>
    </Box>
  );

  const renderRepoItem = (repo: GitRowsRepoConfig) => {
    const FilesView = () => {
      const { files, loading, refresh } = useGitrowsFiles(repo.id);
      return (
        <AccordionPanel pb={4}>
          <HStack spacing={2} mb={3}>
            <Text fontSize="sm" fontWeight="bold">
              Files:
            </Text>
            <Button size="xs" onClick={refresh} variant="outline">
              Refresh
            </Button>
          </HStack>
          {loading ? (
            <Spinner size="sm" />
          ) : (
            <VStack align="start" spacing={1}>
              {files.map((file, idx) => (
                <HStack key={idx} spacing={2} px={2} py={1} width="100%">
                  {file.type === 'dir' ? <FaFolder /> : <FaFileAlt />}
                  <Text fontSize="sm">{file.name}</Text>
                  <Badge colorScheme="blue" ml="auto">
                    {file.type.toUpperCase()}
                  </Badge>
                </HStack>
              ))}
              {files.length === 0 && (
                <Text fontSize="sm" color="gray.500">
                  No files found
                </Text>
              )}
            </VStack>
          )}
        </AccordionPanel>
      );
    };

    return (
      <AccordionItem key={repo.id} borderWidth="1px" borderRadius="lg" mb={2}>
        <AccordionButton p={3}>
          <Box flex="1" textAlign="left">
            <VStack align="start" spacing={1}>
              <HStack>
                <Text fontWeight="bold">{repo.name}</Text>
                <Badge colorScheme="green">Connected</Badge>
              </HStack>
              <Text fontSize="xs" color="gray.500">
                {repo.repoUrl} ({repo.branch || 'main'})
              </Text>
            </VStack>
          </Box>
          <HStack spacing={2}>
            <IconButton
              icon={<FaEdit />}
              aria-label="Edit"
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(repo);
              }}
            />
            <IconButton
              icon={<FaTrash />}
              aria-label="Delete"
              size="sm"
              variant="ghost"
              colorScheme="red"
              onClick={(e) => {
                e.stopPropagation();
                deleteRepo(repo.id);
              }}
            />
            <AccordionIcon />
          </HStack>
        </AccordionButton>
        <FilesView />
      </AccordionItem>
    );
  };

  return (
    <Box>
      <Text fontSize="xl" fontWeight="bold" mb={4}>
        GitRows Repositories
      </Text>
      <Alert status="info" mb={4}>
        <AlertIcon />
        <Text>
          Connect GitHub repositories using GitRows to store and retrieve JSON/CSV/YAML data files.
          All configurations are stored in your browser.
        </Text>
      </Alert>
      {!editingId && (
        <Button leftIcon={<FaPlus />} colorScheme="blue" onClick={() => handleEdit({} as any)} mb={4}>
          Add Repository
        </Button>
      )}
      {editingId && renderEditForm()}
      <Divider my={4} />
      {loading ? (
        <Spinner />
      ) : repos.length === 0 ? (
        <Text color="gray.500">No repositories added yet</Text>
      ) : (
        <Accordion allowToggle>{repos.map(renderRepoItem)}</Accordion>
      )}
    </Box>
  );
}