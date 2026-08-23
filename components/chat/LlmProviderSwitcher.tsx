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
      aria-label="Select model"
      className="rounded-md border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground"
    >
      {/* Neutral labels rather than provider names: which vendor is behind a
          model is not something the user acts on, and the names change with
          every version bump. o- / g- keep the two distinguishable. */}
      <option value="ollama">o-cloud-1</option>
      <option value="gemini">g-cloud-1</option>
    </select>
  );
}
