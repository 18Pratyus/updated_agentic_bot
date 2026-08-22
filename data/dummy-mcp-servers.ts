import type { McpServerSummary } from "@/lib/types/mcp";

// Preview of the MCP servers/tools panel — nothing here is connected yet.
// This gets replaced by a live list from mcp_client once the Python backend exists.
export const DUMMY_MCP_SERVERS: McpServerSummary[] = [
  {
    serverId: "browser-tools",
    name: "Browser Tools",
    status: "not_connected",
    tools: [
      { toolId: "navigate", name: "navigate", description: "Open a URL in the browser" },
      { toolId: "click", name: "click", description: "Click an element on the page" },
      { toolId: "screenshot", name: "screenshot", description: "Capture the current page" },
    ],
  },
  {
    serverId: "rag-tools",
    name: "RAG Tools",
    status: "not_connected",
    tools: [{ toolId: "query_user_rag", name: "query_user_rag", description: "Search your uploaded documents" }],
  },
  {
    serverId: "web-search",
    name: "Web Search",
    status: "not_connected",
    tools: [{ toolId: "tavily_search", name: "tavily_search", description: "Search the live web" }],
  },
];
