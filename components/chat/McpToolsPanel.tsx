import { DUMMY_MCP_SERVERS } from "@/data/dummy-mcp-servers";

export function McpToolsPanel() {
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col overflow-y-auto border-l border-border bg-surface p-4">
      <h2 className="mb-3 text-sm font-semibold text-foreground">MCP Servers</h2>
      <div className="flex flex-col gap-4">
        {DUMMY_MCP_SERVERS.map((server) => (
          <div key={server.serverId} className="rounded-lg border border-border bg-background p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">{server.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  server.status === "connected" ? "bg-accent text-accent-foreground" : "bg-surface-hover text-muted"
                }`}
              >
                {server.status === "connected" ? "Connected" : "Not connected"}
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {server.tools.map((tool) => (
                <li key={tool.toolId} className="text-xs text-muted">
                  <span className="font-mono text-foreground">{tool.name}</span> — {tool.description}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
