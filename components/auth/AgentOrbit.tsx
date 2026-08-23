import { RobotMark } from "@/components/auth/RobotMark";
import {
  BrainIcon,
  BrowserIcon,
  ChatIcon,
  CheckBadgeIcon,
  DatabaseIcon,
  UserIcon,
} from "@/components/auth/icons";

type Step = {
  title: string;
  body: string;
  icon: React.ReactNode;
  /** Position inside the fixed 600×520 stage. */
  style: React.CSSProperties;
  tint: string;
};

const STEPS: Step[] = [
  {
    title: "You ask",
    body: "find laptops under 50,000 and add it to cart.",
    icon: <ChatIcon className="h-4 w-4" />,
    style: { left: 222, top: 0, width: 236 },
    tint: "text-brand-emerald",
  },
  {
    title: "AI Understands",
    body: "Planning steps…",
    icon: <BrainIcon className="h-4 w-4" />,
    style: { left: 444, top: 130, width: 236 },
    tint: "text-brand-emerald",
  },
  {
    title: "Browser Action",
    body: "Opens sites, compares, fills, extracts info",
    icon: <BrowserIcon className="h-4 w-4" />,
    style: { left: 444, top: 270, width: 236 },
    tint: "text-brand-violet",
  },
  {
    title: "Self-RAG",
    body: "Answers from your data, your way",
    icon: <DatabaseIcon className="h-4 w-4" />,
    style: { left: 222, top: 414, width: 236 },
    tint: "text-brand-amber",
  },
  {
    title: "Brings Results",
    body: "Smart, accurate & ready to use",
    icon: <CheckBadgeIcon className="h-4 w-4" />,
    style: { left: 0, top: 270, width: 236 },
    tint: "text-brand-blue",
  },
  {
    title: "You Decide",
    body: "Refine, approve or automate",
    icon: <UserIcon className="h-4 w-4" />,
    style: { left: 0, top: 130, width: 236 },
    tint: "text-brand-violet",
  },
];

/** One connector between two steps, in stage coordinates. These draw before
 *  the cards, so an endpoint tucked under a card edge simply hides. */
const FLOWS: { d: string; stroke: string; marker: string }[] = [
  { d: "M430 94 C 452 104, 468 112, 476 126", stroke: "var(--brand-emerald)", marker: "gn-tip-emerald" },
  { d: "M562 204 L 562 266", stroke: "var(--brand-blue)", marker: "gn-tip-blue" },
  { d: "M476 366 C 468 380, 452 400, 432 410", stroke: "var(--brand-amber)", marker: "gn-tip-amber" },
  { d: "M248 410 C 228 400, 212 384, 206 368", stroke: "var(--brand-amber)", marker: "gn-tip-amber" },
  { d: "M118 266 L 118 226", stroke: "var(--brand-blue)", marker: "gn-tip-blue" },
  { d: "M204 126 C 210 112, 222 100, 240 94", stroke: "var(--brand-emerald)", marker: "gn-tip-emerald" },
];

export function AgentOrbit() {
  return (
    <div className="relative h-[520px] w-[680px]" aria-hidden>
      {/* Connectors, glow and platform ring sit behind the cards. */}
      <svg viewBox="0 0 680 520" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="gn-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--brand-emerald)" stopOpacity=".28" />
            <stop offset="55%" stopColor="var(--brand-cyan)" stopOpacity=".12" />
            <stop offset="100%" stopColor="var(--brand-cyan)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gn-ring" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--brand-violet)" />
            <stop offset="35%" stopColor="var(--brand-cyan)" />
            <stop offset="70%" stopColor="var(--brand-emerald)" />
            <stop offset="100%" stopColor="var(--brand-violet)" />
          </linearGradient>
          <filter id="gn-ring-blur" x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="9" />
          </filter>

          {[
            ["gn-tip-emerald", "var(--brand-emerald)"],
            ["gn-tip-blue", "var(--brand-blue)"],
            ["gn-tip-amber", "var(--brand-amber)"],
          ].map(([id, color]) => (
            <marker
              key={id}
              id={id}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M0 0.5 L9 5 L0 9.5 Z" fill={color} />
            </marker>
          ))}
        </defs>

        <circle cx="340" cy="262" r="200" fill="url(#gn-core-glow)" />

        {/* Neon platform the agent stands on. */}
        <g className="gn-halo">
          <ellipse
            cx="340"
            cy="346"
            rx="116"
            ry="25"
            fill="none"
            stroke="url(#gn-ring)"
            strokeWidth="9"
            filter="url(#gn-ring-blur)"
            opacity=".75"
          />
          <ellipse cx="340" cy="346" rx="116" ry="25" fill="none" stroke="url(#gn-ring)" strokeWidth="2.6" />
          <ellipse cx="340" cy="346" rx="84" ry="17" fill="none" stroke="url(#gn-ring)" strokeWidth="1.6" opacity=".55" />
        </g>

        {FLOWS.map((flow) => (
          <path
            key={flow.d}
            d={flow.d}
            fill="none"
            stroke={flow.stroke}
            strokeWidth="2"
            strokeLinecap="round"
            markerEnd={`url(#${flow.marker})`}
            className="gn-flow"
          />
        ))}
      </svg>

      <div className="gn-float absolute left-[251px] top-[168px] w-[178px]">
        <RobotMark className="h-auto w-full drop-shadow-[0_18px_28px_rgba(15,23,42,0.16)]" />
      </div>

      {STEPS.map((step) => (
        <div
          key={step.title}
          style={step.style}
          className="absolute rounded-2xl border border-black/[0.07] bg-white/85 p-3.5 shadow-[0_6px_20px_-8px_rgba(15,23,42,0.22)] backdrop-blur-sm"
        >
          <div className="flex items-start gap-2.5">
            <span className={`mt-0.5 shrink-0 ${step.tint}`}>{step.icon}</span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold leading-tight text-foreground">{step.title}</p>
              <p className="mt-1 text-[16px] leading-snug text-muted">{step.body}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
