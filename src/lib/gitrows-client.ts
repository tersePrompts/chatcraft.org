import GitRows from "gitrows";
import { GitRowsRepoConfig, GitRowsFile, GitRowsTestResult } from "../types/gitrows";
import { GitRowsStorage } from "./gitrows-storage";

export class GitRowsClient {
  private gitrows: GitRows;
  private config: GitRowsRepoConfig;

  constructor(config: GitRowsRepoConfig) {
    this.config = config;
    this.gitrows = new GitRows();
    this.gitrows.options({
      user: this.getUsername(),
      token: this.config.token,
      branch: this.config.branch || 'master',
    });
  }

  private getUsername(): string {
    const url = new URL(this.config.repoUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    return pathParts[0];
  }

  private toGitRowsPath(filePath: string): string {
    const url = new URL(this.config.repoUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const owner = pathParts[0];
    const repo = pathParts[1];
    const branch = this.config.branch || 'main';
    return `@github/${owner}/${repo}:${branch}/${filePath}`;
  }

  async testConnection(): Promise<GitRowsTestResult> {
    const path = this.toGitRowsPath('');
    try {
      const result = await this.gitrows.test(path, { push: true });
      return result as GitRowsTestResult;
    } catch (error: any) {
      throw new Error(`Connection test failed: ${error.message || 'Unknown error'}`);
    }
  }

  async listFiles(directory: string = ''): Promise<GitRowsFile[]> {
    const path = directory ? this.toGitRowsPath(directory) : this.config.repoUrl;
    try {
      const files = await this.gitrows.get(path);
      return Array.isArray(files) ? files : [];
    } catch (error: any) {
      throw new Error(`Failed to list files: ${error.message || 'Unknown error'}`);
    }
  }

  async readFile(filePath: string): Promise<any> {
    const path = this.toGitRowsPath(filePath);
    try {
      return await this.gitrows.get(path);
    } catch (error: any) {
      throw new Error(`Failed to read file: ${error.message || 'Unknown error'}`);
    }
  }

  async writeFile(filePath: string, data: any): Promise<{ code: number; description: string }> {
    const path = this.toGitRowsPath(filePath);
    try {
      const result = await this.gitrows.put(path, data);
      return result;
    } catch (error: any) {
      throw new Error(`Failed to write file: ${error.message || 'Unknown error'}`);
    }
  }

  async deleteFile(filePath: string): Promise<{ code: number; description: string }> {
    const path = this.toGitRowsPath(filePath);
    try {
      const result = await this.gitrows.drop(path);
      return result;
    } catch (error: any) {
      throw new Error(`Failed to delete file: ${error.message || 'Unknown error'}`);
    }
  }
}

export const gitrowsManager = {
  async createClient(repoId: string): Promise<GitRowsClient | null> {
    const repo = GitRowsStorage.getRepo(repoId);
    if (!repo) {
      return null;
    }
    return new GitRowsClient(repo);
  },

  async testConnection(config: Omit<GitRowsRepoConfig, 'id'>): Promise<GitRowsTestResult> {
    const client = new GitRowsClient({
      ...config,
      id: 'test',
    });
    return await client.testConnection();
  },

  async getFileContent(repoId: string, filePath: string): Promise<any> {
    const client = await this.createClient(repoId);
    if (!client) {
      throw new Error('Repository not found');
    }
    return await client.readFile(filePath);
  },

  async saveFileContent(repoId: string, filePath: string, data: any): Promise<{ code: number; description: string }> {
    const client = await this.createClient(repoId);
    if (!client) {
      throw new Error('Repository not found');
    }
    return await client.writeFile(filePath, data);
  },

  async listFiles(repoId: string, directory?: string): Promise<GitRowsFile[]> {
    const client = await this.createClient(repoId);
    if (!client) {
      throw new Error('Repository not found');
    }
    return await client.listFiles(directory);
  },
};