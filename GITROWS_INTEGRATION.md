# GitRows Integration for ChatCraft

## Overview

GitRows integration allows users to connect GitHub repositories to store and retrieve JSON/CSV/YAML data files directly from the ChatCraft UI. All configurations are stored in the browser's localStorage.

## Features

- Add/edit/delete GitHub repositories via UI
- Connection testing with permissions verification
- List files in connected repositories
- Read/write JSON/CSV/YAML files
- Token stored in browser localStorage only
- Branch selection support
- Permission indicators (Read/Write access)
- Public/Private repository detection

## Files Added

### src/types/gitrows.ts
Type definitions for GitRows configurations:
- `GitRowsRepoConfig` - Repository configuration (name, url, token, branch)
- `GitRowsFile` - File metadata (path, name, type)
- `GitRowsTestResult` - Connection test results

### src/lib/gitrows-storage.ts
Browser storage abstraction layer for GitRows repository configurations. Uses localStorage with key `chatcraft_gitrows_repos`.

### src/lib/gitrows-client.ts
GitRows client implementation using the `gitrows` npm package. Provides:
- Connection testing (`testConnection`)
- File listing (`listFiles`)
- Reading files (`readFile`)
- Writing files (`writeFile`)
- Deleting files (`deleteFile`)
- `gitrowsManager` singleton for repository operations

### src/hooks/use-gitrows.ts
React hooks for GitRows operations:
- `useGitrowsRepos()` - Manage repository configurations
- `useGitrowsTest()` - Test repository connections
- `useGitrowsFiles()` - List files in a repository
- `useGitrowsFile()` - Read/write file contents

### src/components/Preferences/GitRowsRepos.tsx
UI component for managing GitRows repositories in Preferences. Features:
- Add new repositories
- Edit existing repositories
- Delete repositories
- Test connections
- View files in repositories
- Permission badges (Read/Write/Public/Private)

## Files Modified

### package.json
Added `gitrows` dependency:
```json
"gitrows": "^2.5.6"
```

### src/components/Preferences/PreferencesModal.tsx
- Imported `GitRowsRepos` component
- Added "GitRows Repositories" to settings menu with `MdStorage` icon

## Usage

### Adding a Repository

1. Go to Preferences → GitRows Repositories
2. Click "Add Repository"
3. Fill in:
   - **Name**: Display name for the repository
   - **Repository URL**: GitHub repository URL (e.g., https://github.com/username/repo)
   - **Branch**: Branch name (optional, defaults to "main")
   - **GitHub Token**: Personal access token with repo permissions
4. Click "Test" to verify the connection
5. Click "Save" to add the repository

### GitHub Token Requirements

The GitHub token must have the following permissions:
- `repo` (full control of private repositories)

Generate a token at: https://github.com/settings/tokens

### API Usage

```typescript
import { gitrowsManager } from "./lib/gitrows-client";

// Read a file
const data = await gitrowsManager.getFileContent(repoId, 'data/file.json');

// Write to a file
const result = await gitrowsManager.saveFileContent(
  repoId,
  'data/file.json',
  [{ id: 1, name: 'Test' }]
);

// List files in a directory
const files = await gitrowsManager.listFiles(repoId, 'data');
```

### Hook Usage

```typescript
import { useGitrowsRepos, useGitrowsFiles, useGitrowsFile } from "./hooks/use-gitrows";

// Manage repositories
const { repos, addRepo, deleteRepo } = useGitrowsRepos();

// List files in a repository
const { files, loading } = useGitrowsFiles(repoId);

// Read/write a file
const { content, saveContent } = useGitrowsFile(repoId, 'data/file.json');
```

## Data Storage

All repository configurations are stored in browser localStorage under the key `chatcraft_gitrows_repos`. The data structure:

```typescript
[
  {
    id: "unique-id",
    name: "My Data Repo",
    repoUrl: "https://github.com/username/repo",
    token: "ghp_xxxxxxxxxxxx",
    branch: "main"
  }
]
```

## Security Considerations

- Tokens are stored in localStorage (not sent to any server)
- Tokens are only used for direct GitHub API calls from the browser
- Never expose tokens in URLs or logs
- Tokens should have minimal required permissions

## Next Steps

1. Install dependencies:
   ```bash
   cd chatcraft.org
   pnpm install
   ```

2. Start dev server:
   ```bash
   pnpm dev
   ```

3. Test the UI:
   - Open http://localhost:5173
   - Go to Preferences → GitRows Repositories
   - Add a test repository

4. Integrate with Chat (optional):
   - Add GitRows file browser to chat UI
   - Allow users to select files from GitRows as context
   - Enable saving chat transcripts to GitRows

## References

- GitRows Documentation: https://github.com/gitrows/gitrows
- GitRows API: https://api.gitrows.com
- GitHub Personal Access Tokens: https://github.com/settings/tokens