"use client";

/**
 * The user's "use my documents" switch, shown only once they have documents.
 *
 * What it controls is the assistant's DEFAULT, not its capability. On means
 * "reach for my documents whenever they might have the answer"; off means
 * "leave them alone unless I ask". Either way the assistant can still be asked
 * in words — and when it is, this flips itself on so the user can see what
 * happened and keep it on for the rest of the conversation.
 */
export function KnowledgeBaseToggle({
  isOn,
  onChange,
  isHighlighted = false,
}: {
  isOn: boolean;
  onChange: (next: boolean) => void;
  /** The assistant has just asked for access and is waiting on an answer. */
  isHighlighted?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      onClick={() => onChange(!isOn)}
      title={
        isOn
          ? "Answers will use your uploaded documents when relevant"
          : "Your documents stay private until you switch this on"
      }
      className={`flex items-center gap-2 rounded-full border bg-background py-1 pl-1 pr-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover ${
        isHighlighted ? "border-accent ring-2 ring-accent/30" : "border-border"
      }`}
    >
      <span
        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${isOn ? "bg-accent" : "bg-border"}`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-background transition-transform ${isOn ? "translate-x-4" : "translate-x-0"}`}
        />
      </span>
      My RAG document {isOn ? "on" : "off"}
    </button>
  );
}
