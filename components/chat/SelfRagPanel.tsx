"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getRagStatus, planRag, startRagBuild } from "@/lib/apis/rag-client";
import type { RagJob, RagPlan, RagStatus } from "@/lib/types/rag";
import { ALLOWED_UPLOAD_EXTENSIONS, MAX_PASTED_CHARS, MIN_PASTED_CHARS } from "@/lib/types/rag";
import { RagProgressCard } from "./RagProgressCard";
import { RagTuningSlider } from "./RagTuningSlider";

/**
 * The Self-RAG setup flow.
 *
 * Written as a conversation rather than a form: one question per screen, each
 * with a recommended answer already chosen, so a user who just wants it to work
 * can press Continue three times and be done — while a user who cares can open
 * the settings and move them, inside bounds the backend agrees with.
 *
 * The steps are deliberately in this order. Storage first, because it is the
 * one decision about where private data goes; source second; settings last,
 * because they cannot be computed until there is something to measure.
 */
type Step = "intro" | "storage" | "source" | "tune" | "building" | "done";

export function SelfRagPanel({
  conversationId,
  onClose,
}: {
  conversationId?: string;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("intro");
  const [status, setStatus] = useState<RagStatus | null>(null);

  const [sourceType, setSourceType] = useState<"pasted_text" | "file_upload">("pasted_text");
  const [pastedText, setPastedText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [namespace, setNamespace] = useState("");
  const [plan, setPlan] = useState<RagPlan | null>(null);
  const [chunkSize, setChunkSize] = useState<number | null>(null);
  const [chunkOverlap, setChunkOverlap] = useState<number | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [jobId, setJobId] = useState<string | null>(null);
  const [finishedJob, setFinishedJob] = useState<RagJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // On open: if a build is already running (started here, or in another tab),
  // jump straight to watching it rather than offering to start a second one.
  useEffect(() => {
    getRagStatus()
      .then((next) => {
        setStatus(next);
        setNamespace(next.suggestedNamespace);
        if (next.activeJob) {
          setJobId(next.activeJob.ragJobId);
          setStep("building");
        }
      })
      .catch(() => {});
  }, []);

  const refreshPlan = useCallback(
    async (size?: number, overlap?: number) => {
      // Only pasted text can be planned in the browser — a file's text lives on
      // the server until it is uploaded, so its settings are resolved there.
      if (sourceType !== "pasted_text" || !pastedText.trim()) return;
      try {
        const next = await planRag({
          text: pastedText,
          sourceType: "pasted_text",
          chunkSize: size,
          chunkOverlap: overlap,
        });
        setPlan(next);
        setChunkSize((current) => current ?? next.chunkSize);
        setChunkOverlap((current) => current ?? next.chunkOverlap);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read that text");
        setPlan(null);
      }
    },
    [pastedText, sourceType]
  );

  async function goToTuning() {
    setError(null);
    if (sourceType === "pasted_text") {
      if (!pastedText.trim()) return setError("Paste some text first.");
      if (pastedText.length < MIN_PASTED_CHARS) {
        return setError(
          `That's ${pastedText.length.toLocaleString()} characters — a knowledge base ` +
            `needs at least ${MIN_PASTED_CHARS.toLocaleString()} to have enough to search.`
        );
      }
      if (pastedText.length > MAX_PASTED_CHARS) {
        return setError(
          `That's ${pastedText.length.toLocaleString()} characters — pasted text is capped at ` +
            `${MAX_PASTED_CHARS.toLocaleString()}. Upload it as a file instead.`
        );
      }
      await refreshPlan();
    } else if (!file) {
      return setError("Choose a PDF or .txt file first.");
    }
    setStep("tune");
  }

  async function build() {
    setBusy(true);
    setError(null);
    try {
      const result = await startRagBuild({
        namespace,
        sourceType,
        conversationId,
        pastedText: sourceType === "pasted_text" ? pastedText : undefined,
        file: sourceType === "file_upload" ? (file ?? undefined) : undefined,
        // A file has no plan yet, so send 0 and let the backend pick from its
        // own bucket table once it has measured the extracted text.
        chunkSize: chunkSize ?? 0,
        chunkOverlap: chunkOverlap ?? 0,
      });
      setJobId(result.ragJobId);
      setStep("building");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the build");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="flex h-full w-96 shrink-0 flex-col overflow-y-auto border-l border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <span aria-hidden>✨</span>
          <h2 className="text-sm font-semibold text-foreground">Self-RAG</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-hover hover:text-foreground"
        >
          Close
        </button>
      </header>

      <div className="flex flex-col gap-4 p-4">
        {step === "intro" && <Intro status={status} onNext={() => setStep("storage")} />}

        {step === "storage" && (
          <StorageChoice onBack={() => setStep("intro")} onNext={() => setStep("source")} />
        )}

        {step === "source" && (
          <SourceChoice
            sourceType={sourceType}
            setSourceType={setSourceType}
            pastedText={pastedText}
            setPastedText={setPastedText}
            file={file}
            setFile={setFile}
            fileInputRef={fileInputRef}
            onBack={() => setStep("storage")}
            onNext={goToTuning}
          />
        )}

        {step === "tune" && (
          <Tuning
            plan={plan}
            namespace={namespace}
            setNamespace={setNamespace}
            chunkSize={chunkSize}
            chunkOverlap={chunkOverlap}
            setChunkSize={(next) => {
              setChunkSize(next);
              refreshPlan(next, chunkOverlap ?? undefined);
            }}
            setChunkOverlap={(next) => {
              setChunkOverlap(next);
              refreshPlan(chunkSize ?? undefined, next);
            }}
            showAdvanced={showAdvanced}
            setShowAdvanced={setShowAdvanced}
            busy={busy}
            onBack={() => setStep("source")}
            onBuild={build}
          />
        )}

        {step === "building" && jobId && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-foreground">Building your knowledge base.</p>
            <RagProgressCard
              ragJobId={jobId}
              onFinished={(job) => {
                setFinishedJob(job);
                setStep("done");
              }}
            />
            <p className="text-xs text-muted">
              You can keep chatting — this carries on in the background.
            </p>
          </div>
        )}

        {step === "done" && finishedJob && (
          <Done job={finishedJob} onAddMore={() => { setStep("source"); setPlan(null); setFile(null); setPastedText(""); }} />
        )}

        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
    </aside>
  );
}

function Intro({ status, onNext }: { status: RagStatus | null; onNext: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-foreground">
        Give the assistant your own documents, and it answers from them instead of
        guessing.
      </p>
      <p className="text-xs leading-relaxed text-muted">
        Upload a PDF or paste some text. It gets split into small chunks, each
        one turned into a set of numbers that captures its meaning, and stored in
        a private space only your account can search. After that, when you ask a
        question, the assistant looks up the chunks that actually relate to it
        and answers using those — quoting your material rather than inventing an
        answer.
      </p>

      {status?.hasKnowledgeBase && status.agent && (
        <div className="rounded-lg border border-border bg-background p-3 text-xs">
          <p className="font-medium text-foreground">You already have one</p>
          <p className="mt-1 text-muted">
            {status.agent.vectorCount.toLocaleString()} chunks stored in{" "}
            <span className="font-mono">{status.agent.namespace}</span>. Adding more
            documents builds on it.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onNext}
        className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
      >
        {status?.hasKnowledgeBase ? "Add more documents" : "Get started"}
      </button>
    </div>
  );
}

function StorageChoice({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-foreground">Where should your data live?</p>

      <button
        type="button"
        onClick={onNext}
        className="rounded-lg border-2 border-accent bg-background p-3 text-left"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">On our infrastructure</span>
          <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
            Recommended
          </span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Nothing to set up. Your documents are stored in a private space that only
          your account can search — separate from every other user&apos;s.
        </p>
      </button>

      {/* Declared, disabled. The enum, the API and the database column already
          speak in these terms, so turning this on later is a feature flag. */}
      <div
        aria-disabled
        className="cursor-not-allowed rounded-lg border border-border bg-background p-3 opacity-60"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">On your own infrastructure</span>
          <span className="rounded-full bg-surface-hover px-1.5 py-0.5 text-[10px] font-semibold text-muted">
            Coming soon
          </span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Connect your own vector database and the assistant sets it up for you, so
          your documents never leave accounts you control.
        </p>
      </div>

      <BackLink onBack={onBack} />
    </div>
  );
}

function SourceChoice({
  sourceType,
  setSourceType,
  pastedText,
  setPastedText,
  file,
  setFile,
  fileInputRef,
  onBack,
  onNext,
}: {
  sourceType: "pasted_text" | "file_upload";
  setSourceType: (next: "pasted_text" | "file_upload") => void;
  pastedText: string;
  setPastedText: (next: string) => void;
  file: File | null;
  setFile: (next: File | null) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onBack: () => void;
  onNext: () => void;
}) {
  const over = pastedText.length > MAX_PASTED_CHARS;
  // Only once they have started typing — "500 more needed" on an empty box
  // reads as a demand before they have done anything.
  const under = pastedText.length > 0 && pastedText.length < MIN_PASTED_CHARS;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-foreground">What should it learn from?</p>

      <div className="flex gap-2">
        {(["pasted_text", "file_upload"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setSourceType(option)}
            className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              sourceType === option
                ? "border-accent bg-background text-foreground"
                : "border-border text-muted hover:bg-surface-hover"
            }`}
          >
            {option === "pasted_text" ? "Paste text" : "Upload a file"}
          </button>
        ))}
      </div>

      {sourceType === "pasted_text" ? (
        <>
          <textarea
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
            rows={8}
            placeholder="Paste your notes here…"
            className="resize-none rounded-lg border border-border bg-background p-2.5 text-xs text-foreground outline-none placeholder:text-muted"
          />
          <p className={`text-[11px] ${over || under ? "text-danger" : "text-muted"}`}>
            {pastedText.length.toLocaleString()} / {MAX_PASTED_CHARS.toLocaleString()} characters
            {over && " — too long for pasting. Upload it as a file instead."}
            {under &&
              ` — ${(MIN_PASTED_CHARS - pastedText.length).toLocaleString()} more needed ` +
                `(minimum ${MIN_PASTED_CHARS.toLocaleString()}).`}
          </p>
        </>
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_UPLOAD_EXTENSIONS}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-dashed border-border bg-background p-6 text-center text-xs text-muted hover:bg-surface-hover"
          >
            {file ? (
              <span className="text-foreground">{file.name}</span>
            ) : (
              <>
                Choose a PDF or .txt file
                <br />
                <span className="text-[11px]">Up to 50,000 characters on the free plan</span>
              </>
            )}
          </button>
          <p className="text-[11px] text-muted">
            PDFs must have selectable text — scans and photos of pages have nothing
            to read.
          </p>
        </>
      )}

      <div className="flex items-center justify-between">
        <BackLink onBack={onBack} />
        <button
          type="button"
          onClick={onNext}
          disabled={over}
          className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-40"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function Tuning({
  plan,
  namespace,
  setNamespace,
  chunkSize,
  chunkOverlap,
  setChunkSize,
  setChunkOverlap,
  showAdvanced,
  setShowAdvanced,
  busy,
  onBack,
  onBuild,
}: {
  plan: RagPlan | null;
  namespace: string;
  setNamespace: (next: string) => void;
  chunkSize: number | null;
  chunkOverlap: number | null;
  setChunkSize: (next: number) => void;
  setChunkOverlap: (next: number) => void;
  showAdvanced: boolean;
  setShowAdvanced: (next: boolean) => void;
  busy: boolean;
  onBack: () => void;
  onBuild: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-foreground">Name your knowledge base</label>
        <input
          value={namespace}
          onChange={(event) => setNamespace(event.target.value)}
          className="rounded-lg border border-border bg-background px-2.5 py-2 font-mono text-xs text-foreground outline-none"
        />
        <p className="text-[11px] text-muted">
          This is the private space your documents are stored in. Only your account
          can search it.
        </p>
      </div>

      {plan ? (
        <div className="rounded-lg border border-border bg-background p-3">
          <p className="text-xs text-muted">
            {plan.charCount.toLocaleString()} characters · about{" "}
            <span className="font-medium text-foreground">{plan.estimatedChunks}</span>{" "}
            chunks · {plan.planName} plan (up to {plan.maxChars.toLocaleString()})
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted">
          The best settings for this file are chosen automatically once it has been read.
        </p>
      )}

      {plan && (
        <>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="self-start text-xs text-muted underline underline-offset-2 hover:text-foreground"
          >
            {showAdvanced ? "Hide" : "Adjust"} how it&apos;s split
          </button>

          {showAdvanced && (
            <div className="flex flex-col gap-4 rounded-lg border border-border bg-background p-3">
              <RagTuningSlider
                label="Chunk size"
                hint="characters per chunk"
                value={chunkSize ?? plan.chunkSize}
                recommended={plan.chunkSize}
                min={plan.chunkSizeMin}
                max={plan.chunkSizeMax}
                step={50}
                onChange={setChunkSize}
              />
              <RagTuningSlider
                label="Overlap"
                hint="repeated between chunks"
                value={chunkOverlap ?? plan.chunkOverlap}
                recommended={plan.chunkOverlap}
                min={plan.chunkOverlapMin}
                max={plan.chunkOverlapMax}
                step={10}
                onChange={setChunkOverlap}
              />
              <p className="text-[11px] leading-relaxed text-muted">
                Bigger chunks keep more context together; smaller ones make
                search more precise. Overlap repeats a little text between
                neighbours so a sentence spanning the join is never lost. The
                range is set by how long your document is.
              </p>
            </div>
          )}
        </>
      )}

      <div className="flex items-center justify-between">
        <BackLink onBack={onBack} />
        <button
          type="button"
          onClick={onBuild}
          disabled={busy || namespace.trim().length < 3}
          className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-40"
        >
          {busy ? "Starting…" : "Build it"}
        </button>
      </div>
    </div>
  );
}

function Done({ job, onAddMore }: { job: RagJob; onAddMore: () => void }) {
  if (job.status === "failed") {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">That didn&apos;t work</p>
        <p className="text-xs text-danger">{job.errorMessage}</p>
        <button
          type="button"
          onClick={onAddMore}
          className="self-start rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover"
        >
          Try something else
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-foreground">Your knowledge base is ready</p>
      <p className="text-xs text-muted">
        {job.chunkCount?.toLocaleString()} chunks from {job.sourceFilename} are
        stored and searchable. Ask a question about it and the assistant will answer
        from your material — try &ldquo;what does my document say about…&rdquo;.
      </p>
      <button
        type="button"
        onClick={onAddMore}
        className="self-start rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover"
      >
        Add another document
      </button>
    </div>
  );
}

function BackLink({ onBack }: { onBack: () => void }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="text-xs text-muted underline underline-offset-2 hover:text-foreground"
    >
      Back
    </button>
  );
}
