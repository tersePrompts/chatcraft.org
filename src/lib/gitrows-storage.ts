import { GitRowsRepoConfig } from "../types/gitrows";

const STORAGE_KEY = "chatcraft_gitrows_repos";

export class GitRowsStorage {
  static getRepos(): GitRowsRepoConfig[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  static saveRepo(repo: GitRowsRepoConfig): void {
    const repos = this.getRepos();
    const index = repos.findIndex((r) => r.id === repo.id);
    if (index >= 0) {
      repos[index] = repo;
    } else {
      repos.push(repo);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(repos));
  }

  static deleteRepo(id: string): void {
    const repos = this.getRepos().filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(repos));
  }

  static getRepo(id: string): GitRowsRepoConfig | undefined {
    return this.getRepos().find((r) => r.id === id);
  }

  static clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
}