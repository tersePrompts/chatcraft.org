import { useCallback, useEffect, useState } from "react";
import { GitRowsRepoConfig, GitRowsFile } from "../types/gitrows";
import { GitRowsStorage } from "../lib/gitrows-storage";
import { gitrowsManager, GitRowsClient } from "../lib/gitrows-client";

export function useGitrowsRepos() {
  const [repos, setRepos] = useState<GitRowsRepoConfig[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRepos = useCallback(() => {
    setLoading(true);
    setRepos(GitRowsStorage.getRepos());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  const addRepo = useCallback((repo: GitRowsRepoConfig) => {
    GitRowsStorage.saveRepo(repo);
    loadRepos();
  }, [loadRepos]);

  const updateRepo = useCallback((repo: GitRowsRepoConfig) => {
    GitRowsStorage.saveRepo(repo);
    loadRepos();
  }, [loadRepos]);

  const deleteRepo = useCallback((id: string) => {
    GitRowsStorage.deleteRepo(id);
    loadRepos();
  }, [loadRepos]);

  return { repos, loading, addRepo, updateRepo, deleteRepo, refresh: loadRepos };
}

export function useGitrowsTest() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const testConnection = useCallback(async (config: Omit<GitRowsRepoConfig, 'id'>) => {
    setTesting(true);
    setResult(null);
    try {
      const testResult = await gitrowsManager.testConnection(config);
      setResult(testResult);
      return testResult;
    } catch (error: any) {
      setResult({ error: error.message });
      throw error;
    } finally {
      setTesting(false);
    }
  }, []);

  return { testing, result, testConnection };
}

export function useGitrowsFiles(repoId: string) {
  const [files, setFiles] = useState<GitRowsFile[]>([]);
  const [loading, setLoading] = useState(false);

  const loadFiles = useCallback(async (directory?: string) => {
    setLoading(true);
    try {
      const fileList = await gitrowsManager.listFiles(repoId, directory);
      setFiles(fileList);
    } catch (error: any) {
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
    }
  }, [repoId]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  return { files, loading, refresh: loadFiles };
}

export function useGitrowsFile(repoId: string, filePath: string) {
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadContent = useCallback(async () => {
    setLoading(true);
    try {
      const data = await gitrowsManager.getFileContent(repoId, filePath);
      setContent(data);
    } catch (error: any) {
      console.error('Failed to load file content:', error);
    } finally {
      setLoading(false);
    }
  }, [repoId, filePath]);

  const saveContent = useCallback(async (data: any) => {
    setLoading(true);
    try {
      const result = await gitrowsManager.saveFileContent(repoId, filePath, data);
      return result;
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [repoId, filePath]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  return { content, loading, refresh: loadContent, saveContent };
}