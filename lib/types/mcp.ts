export type McpServerStatus = "connected" | "not_connected";

export type McpToolSummary = {
  toolId: string;
  name: string;
  description: string;
};

export type McpServerSummary = {
  serverId: string;
  name: string;
  status: McpServerStatus;
  tools: McpToolSummary[];
};
