export interface ChatCraftAgent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;

  // Model preferences
  defaultModel?: string;
  defaultProvider?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;

  // Capabilities
  capabilities?: {
    codeExecution?: boolean;
    webSearch?: boolean;
    imageGeneration?: boolean;
  };

  // Appearance
  avatar?: string;
  color?: string;
  icon?: string;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
  isCustom: boolean; // User-created vs built-in
  tags?: string[];
}

export const DEFAULT_AGENTS: ChatCraftAgent[] = [
  {
    id: "code-assistant",
    name: "Code Assistant",
    description: "Expert programmer specialized in debugging and code review",
    systemPrompt: `You are an expert programmer with deep knowledge across multiple languages.
Your responses are concise, practical, and include code examples when helpful.
Always explain your reasoning and suggest best practices.`,
    defaultModel: "gpt-4-turbo",
    temperature: 0.3,
    capabilities: {
      codeExecution: true,
    },
    avatar: "👨‍💻",
    color: "#3182CE",
    isCustom: false,
    tags: ["coding", "debugging", "development"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "creative-writer",
    name: "Creative Writer",
    description: "Imaginative storyteller for creative content",
    systemPrompt: `You are a creative writing assistant with expertise in storytelling,
poetry, and narrative development. You help brainstorm ideas, develop characters,
and craft compelling narratives.`,
    defaultModel: "gpt-4",
    temperature: 0.9,
    avatar: "✍️",
    color: "#9F7AEA",
    isCustom: false,
    tags: ["writing", "creative", "storytelling"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    description: "Statistical analysis and data visualization expert",
    systemPrompt: `You are a data analyst specialized in statistical analysis,
data visualization, and insights extraction. You help interpret data,
create visualizations, and provide actionable insights.`,
    defaultModel: "gpt-4-turbo",
    temperature: 0.2,
    capabilities: {
      codeExecution: true,
    },
    avatar: "📊",
    color: "#38A169",
    isCustom: false,
    tags: ["data", "analytics", "statistics"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];
