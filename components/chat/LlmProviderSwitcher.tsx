"use client";

import { useEffect, useState } from "react";

type Provider = "ollama" | "gemini";

export function LlmProviderSwitcher() {
  const [provider, setProvider] = useState<Provider | null>(null);

  useEffect(() => {
    fetch("/api/settings/llm-provider")
      .then((res) => res.json())
      .then((body) => setProvider(body.provider ?? "ollama"))
      .catch(() => setProvider("ollama"));
  }, []);

  async function handleChange(next: Provider) {
    setProvider(next);
    await fetch("/api/settings/llm-provider", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: next }),
    });
  }

  if (!provider) return null;

  return (
    <select
      value={provider}
      onChange={(e) => handleChange(e.target.value as Provider)}
      className="rounded-md border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground"
    >
      <option value="ollama">Ollama (cloud)</option>
      <option value="gemini">Gemini 3.5 Flash-Lite</option>
    </select>
  );
}
