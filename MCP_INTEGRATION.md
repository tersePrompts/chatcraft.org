# MCP Client Integration for ChatCraft

## Files Created

### Core Files
1. `src/types/mcp.ts` - Type definitions for MCP server configs and tools
2. `src/lib/mcp-storage.ts` - Browser localStorage abstraction for MCP configurations
3. `src/lib/mcp-client.ts` - MCP client implementation using @modelcontextprotocol/sdk
4. `src/hooks/use-mcp.ts` - React hooks for MCP operations
5. `src/components/Preferences/MCPServers.tsx` - UI for managing MCP servers
6. `src/components/MCPToolSelector.tsx` - Tool selector component for chat

### Modified Files
1. `src/components/Preferences/PreferencesModal.tsx` - Added MCP Servers to settings menu
2. `package.json` - Added @modelcontextprotocol/sdk and zod dependencies

## Next Steps for Full Integration

### 1. Install Dependencies
```bash
cd /home/.z/workspaces/con_3VYTC3HTWG3JRBdx/chatcraft.org
pnpm install
```

### 2. Add MCP Tool Selector to Chat UI
The MCPToolSelector component needs to be added to the chat interface where users interact. This is typically in the PromptForm or ChatBase component.

Example usage in `src/components/PromptForm/index.tsx`:
```tsx
import MCPToolSelector from "../MCPToolSelector";
import { useState } from "react";

// In the component
const [selectedMCPTools, setSelectedMCPTools] = useState<string[]>([]);

// Add the MCPToolSelector button in the UI
<MCPToolSelector
  selectedTools={selectedMCPTools}
  onToggleTool={(toolName) => {
    setSelectedMCPTools(prev =>
      prev.includes(toolName)
        ? prev.filter(t => t !== toolName)
        : [...prev, toolName]
    );
  }}
/>
```

### 3. Integrate with LLM Calls (Optional Enhancement)
To make the AI actually call MCP tools, you need to:

a) Convert MCP tools to OpenAI function format:
```typescript
// In src/lib/mcp-client.ts or a new helper file
export function mcpToolsToOpenAIFunctions(tools: MCPTool[]): any[] {
  return tools.map(tool => ({
    name: tool.name,
    description: tool.description || "",
    parameters: tool.inputSchema || { type: "object", properties: {} }
  }));
}
```

b) Use selected tools in chatWithLLM:
```typescript
// In src/lib/ai.ts or use-chat-openai.ts
import { mcpToolsToOpenAIFunctions, mcpManager } from "./mcp-client";

// When calling chatWithLLM, pass selected tools as functions
const selectedMCPTools = [...]; // from state
const functions = mcpToolsToOpenAIFunctions(selectedMCPTools);

chatWithLLM(messages, {
  functions,
  // ... other options
});
```

### 4. Handle Tool Call Responses
When the LLM calls a tool, you need to execute it via MCP:

```typescript
// In the response handler
if (functionName) {
  // Find which MCP server has this tool
  const tool = selectedMCPTools.find(t => t.name === functionName);
  if (tool) {
    const result = await mcpManager.callTool(tool.serverId, tool.name, args);
    // Send result back to LLM
    return handleToolResponse(tool, result);
  }
}
```

## Testing

1. Start the dev server:
```bash
pnpm dev
```

2. Navigate to http://localhost:5173

3. Open Preferences → MCP Servers

4. Add a test MCP server (e.g., a simple SSE-based MCP server)

5. Test connection to discover tools

6. Enable/disable individual tools

7. Use the tool selector in chat

## Example MCP Server for Testing

Here's a simple MCP server using Deno Deploy (save as `deno/main.ts`):

```typescript
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";

serve(async (req) => {
  if (req.method === "GET" && new URL(req.url).pathname === "/mcp") {
    return new Response("Event: connected\n\nretry: 1000\n\n", {
      headers: { "Content-Type": "text/event-stream" },
    });
  }
  return new Response("MCP Server Running");
});
```

## Architecture Summary

```
┌─────────────────────────────────────────┐
│          ChatCraft UI                    │
│  ┌───────────────┐  ┌─────────────────┐ │
│  │ MCPServers    │  │ MCPToolSelector │ │
│  │ (Preferences) │  │ (Chat)          │ │
│  └───────┬───────┘  └────────┬────────┘ │
│          │                    │          │
│          └──────────┬─────────┘          │
│                     ▼                    │
│          ┌─────────────────────┐         │
│          │ useMCP Hook         │         │
│          │ mcp-storage.ts      │         │
│          │ (localStorage)      │         │
│          └──────────┬──────────┘         │
│                     ▼                    │
│          ┌─────────────────────┐         │
│          │ MCP Client          │         │
│          │ (mcp-client.ts)     │         │
│          │ @modelcontextprotocol/sdk │   │
│          └──────────┬──────────┘         │
│                     ▼                    │
│     ┌───────────────────────────────┐   │
│     │   External MCP Servers       │   │
│     │  - GitHub MCP                 │   │
│     │  - Filesystem MCP             │   │
│     │  - Custom MCP                 │   │
│     └───────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Key Features Implemented

- ✅ Add/edit/delete MCP servers from UI
- ✅ Server configurations stored in localStorage
- ✅ Support for SSE and stdio transports
- ✅ Basic Auth, Bearer Token, and no auth options
- ✅ Custom headers support
- ✅ Connection testing
- ✅ Per-tool enable/disable
- ✅ Bulk enable/disable all tools
- ✅ Tool count indicator (X/Y enabled)
- ✅ Searchable tool selector for chat

## Storage Schema

All configurations stored in localStorage under key `chatcraft_mcp_servers`:

```json
{
  "chatcraft_mcp_servers": [
    {
      "id": "uuid",
      "name": "GitHub MCP",
      "transportType": "sse",
      "url": "https://example.com/mcp",
      "auth": { "type": "bearer", "token": "xxx" },
      "headers": { "x-custom": "value" },
      "enabled": true,
      "tools": [
        { "name": "create_issue", "description": "...", "enabled": true },
        { "name": "list_issues", "description": "...", "enabled": false }
      ],
      "createdAt": 1234567890000,
      "updatedAt": 1234567890000
    }
  ]
}
```

## Dependencies Added

```json
{
  "@modelcontextprotocol/sdk": "^1.25.3",
  "zod": "^3.24.1"
}
```