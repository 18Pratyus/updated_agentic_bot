import { AgentOrbit } from "@/components/auth/AgentOrbit";
import { BrandMark } from "@/components/auth/BrandMark";
import {
  BoltIcon,
  BrowserIcon,
  DatabaseIcon,
  GlobeIcon,
  LockIcon,
  ShieldIcon,
  SparkleIcon,
} from "@/components/auth/icons";

const TRUST = [
  { label: "Secure by Design", icon: <ShieldIcon className="h-4 w-4" /> },
  { label: "Your Data, Your Control", icon: <LockIcon className="h-4 w-4" /> },
  { label: "Blazing Fast", icon: <BoltIcon className="h-4 w-4" /> },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    // Locked to one viewport — nothing here should push the page into a scroll.
    // Each side scrolls internally if a window turns out unusually short.
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-surface">
      <header className="flex shrink-0 items-center justify-between border-b border-border bg-background px-5 py-3.5 sm:px-8">
        <BrandMark />
        <p className="flex items-center gap-2 text-sm text-muted">
          <ShieldIcon className="h-4 w-4 text-brand-emerald" />
          <span className="hidden sm:inline">Smart. Secure. Yours.</span>
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Showcase — desktop only; it is decoration, so small screens skip it
            entirely rather than paying to lay it out. */}
        <section className="gn-showcase relative hidden flex-1 flex-col items-center justify-center overflow-hidden border-r border-border px-8 py-10 lg:flex">
          <div className="text-center">
            <h2 className="text-[26px] font-bold tracking-tight text-foreground">
              One Prompt. <span className="gn-brand-text">Real Action.</span>
            </h2>
            <p className="mt-1.5 text-[15px] text-muted">Your AI Agent. Browses. Thinks. Acts.</p>
          </div>

          <div className="gn-stage-wrap my-2">
            <div className="gn-stage">
              <AgentOrbit />
            </div>
          </div>

          <div className="w-full max-w-[600px] rounded-2xl border border-brand-emerald/25 bg-white/70 p-4 backdrop-blur-sm">
            <p className="text-center text-[13px] font-semibold text-brand-emerald">
              Two Powerful Innovations. One Intelligent Agent.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-emerald/30 bg-brand-emerald/10 text-brand-emerald">
                  <BrowserIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-foreground">Browser Automation</p>
                  <p className="mt-0.5 text-[14px] leading-snug text-muted">
                    From clicks to complex tasks, your AI agent gets it done.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-amber/30 bg-brand-amber/10 text-brand-amber">
                  <DatabaseIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-brand-amber">Self-RAG</p>
                  <p className="mt-0.5 text-[14px] leading-snug text-muted">
                    Ask anything. Get answers from your own data.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <ul className="mt-6 flex items-center gap-6 text-xs text-muted">
            {TRUST.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <span className="text-brand-emerald">{item.icon}</span>
                {item.label}
              </li>
            ))}
          </ul>
        </section>

        {/* Form side */}
        {/* items-start + my-auto, not items-center: a centered flex item that
            outgrows its container has its top edge clipped and unscrollable.
            Auto margins still centre it whenever there is room to spare. */}
        <section className="flex flex-1 items-start justify-center overflow-y-auto bg-background px-5 py-8 sm:px-10 lg:max-w-[560px]">
          <div className="my-auto w-full max-w-[400px]">
            <h1 className="text-[34px] font-bold leading-[1.12] tracking-tight text-foreground">
              AI that works.
              <br />
              <span className="gn-brand-text">Like magic. But real.</span>
              <SparkleIcon className="ml-2 inline h-6 w-6 align-baseline text-brand-violet" />
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Chat. Automate. Retrieve.
              <br />
              All in one place.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface px-3 py-2.5">
                <span className="flex items-center gap-2 text-[12.5px] font-semibold text-foreground">
                  <GlobeIcon className="h-4 w-4 shrink-0 text-brand-emerald" />
                  Automate on Web
                </span>
                <p className="mt-0.5 text-[13px] text-muted">with Playwright</p>
              </div>
              <div className="rounded-xl border border-border bg-surface px-3 py-2.5">
                <span className="flex items-center gap-2 text-[12.5px] font-semibold text-foreground">
                  <DatabaseIcon className="h-4 w-4 shrink-0 text-brand-amber" />
                  Your Data, Your RAG
                </span>
                <p className="mt-0.5 text-[13px] text-muted">Private. Smart. Secure.</p>
              </div>
            </div>

            <div className="mt-7">{children}</div>

            <figure className="mt-8 border-t border-border pt-6">
              <blockquote className="text-[15px] leading-relaxed text-muted">
                <span className="mr-1 text-lg font-serif text-brand-emerald">&ldquo;</span>
                Give the agent a goal, watch it handle the rest.
                <span className="ml-1 text-lg font-serif text-brand-emerald">&rdquo;</span>
              </blockquote>
            </figure>
          </div>
        </section>
      </div>
    </div>
  );
}
