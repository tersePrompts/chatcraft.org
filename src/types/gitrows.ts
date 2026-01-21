export interface GitRowsRepoConfig {
  id: string;
  name: string;
  repoUrl: string;
  token: string;
  branch?: string;
}

export interface GitRowsFile {
  path: string;
  name: string;
  type: 'json' | 'csv' | 'yaml';
}

export interface GitRowsTestResult {
  valid: boolean;
  ns: string;
  owner: string;
  repo: string;
  branch: string | undefined;
  path: string;
  type: string;
  private: boolean;
  push: boolean;
  pull: boolean;
  code: number;
  message: { description: string };
}