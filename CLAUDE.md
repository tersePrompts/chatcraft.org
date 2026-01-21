# CLAUDE.md

## Project: ChatCraft.org

React + TypeScript chat application with IndexedDB persistence (Dexie), Chakra UI, and Vite.

## Commands

- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run typecheck` - Run TypeScript checks
- `npm run lint` - Run ESLint
- `npm run test` - Run tests

## Code Style Rules

- **Minimal changes** - Surgical edits only, no unnecessary refactoring
- **Minimal comments** - Code should be self-documenting
- **Minimal scaffolding** - No over-engineering or premature abstractions
- **Direct and terse** - Get to the point, no boilerplate
- **No unused code** - Delete, don't comment out

## Architecture

- `src/lib/` - Core logic, data models, utilities
- `src/components/` - Reusable UI components
- `src/hooks/` - Custom React hooks
- `src/Chat/` - Chat-specific components
- `src/lib/db.ts` - Dexie database schema and migrations

## Key Patterns

- IndexedDB via Dexie for persistence
- `useLiveQuery` for reactive database queries
- Chakra UI for components
- React Router for navigation
- OpenAI-compatible API for LLM calls

## Database

- Increment version in `db.ts` for schema changes
- Tables: chats, messages, shared, functions, starred, files, agents
