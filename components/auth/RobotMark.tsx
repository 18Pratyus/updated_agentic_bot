// The GitaNova agent, drawn as inline SVG so it stays a few KB, scales
// cleanly at any DPI, and costs zero extra network requests.

export function RobotMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} role="img" aria-label="GitaNova agent">
      <defs>
        <linearGradient id="gn-bot-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e4e8ef" />
          <stop offset="55%" stopColor="#ced3db" />
          <stop offset="100%" stopColor="#bfc6d0" />
        </linearGradient>
        <linearGradient id="gn-bot-limb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b6bec9" />
          <stop offset="100%" stopColor="#9aa4b1" />
        </linearGradient>
        <linearGradient id="gn-bot-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2a2f36" />
          <stop offset="100%" stopColor="#1b1e23" />
        </linearGradient>
        <radialGradient id="gn-bot-eye" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#a7f3d0" />
        </radialGradient>
        <filter id="gn-bot-eyeglow" x="-140%" y="-140%" width="380%" height="380%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Ears */}
      <rect x="128" y="97" width="26" height="54" rx="13" fill="#212529" />
      <rect x="358" y="97" width="26" height="54" rx="13" fill="#212529" />

      {/* Arms */}
      <path
        d="M176 243c-36 9-76 32-90 67-14 35-8 75 14 78 20 3 34-28 40-53 6-27 20-55 38-67Z"
        fill="url(#gn-bot-limb)"
      />
      <path
        d="M336 243c36 9 76 32 90 67 14 35 8 75-14 78-20 3-34-28-40-53-6-27-20-55-38-67Z"
        fill="url(#gn-bot-limb)"
      />

      {/* Neck */}
      <rect x="230" y="205" width="52" height="42" fill="#c6cdd6" />

      {/* Torso */}
      <path
        d="M205 236c-37 0-57 32-53 69l15 115c5 32 29 50 61 50h56c32 0 56-18 61-50l15-115c4-37-16-69-53-69Z"
        fill="url(#gn-bot-shell)"
      />
      <path
        d="M218 262c-26 0-42 22-39 48l13 104c4 22 20 34 40 34h48c20 0 36-12 40-34l13-104c3-26-13-48-39-48Z"
        fill="url(#gn-bot-limb)"
      />
      <rect x="205" y="292" width="102" height="42" rx="12" fill="#212529" />

      {/* Head */}
      <rect x="145" y="16" width="222" height="214" rx="95" fill="url(#gn-bot-shell)" />
      <rect x="178" y="90" width="156" height="78" rx="39" fill="url(#gn-bot-visor)" />

      {/* Eyes — white core with a soft emerald bloom */}
      <g filter="url(#gn-bot-eyeglow)" opacity=".85">
        <circle cx="226" cy="129" r="12" fill="#34d399" />
        <circle cx="288" cy="129" r="12" fill="#34d399" />
      </g>
      <circle cx="226" cy="129" r="13" fill="url(#gn-bot-eye)" />
      <circle cx="288" cy="129" r="13" fill="url(#gn-bot-eye)" />
    </svg>
  );
}
