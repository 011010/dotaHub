export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      {/* Hexagonal crest */}
      <path
        d="M32 3 57 17.5v29L32 61 7 46.5v-29L32 3Z"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      {/* D monogram */}
      <path
        d="M23 17h8a15 15 0 0 1 0 30h-8V17Z"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      {/* Elemental orbs: Quas · Wex · Exort */}
      <circle cx="32" cy="4" r="3.5" fill="#ff7a1a" />
      <circle cx="8" cy="46" r="3.5" fill="#4cc9ff" />
      <circle cx="56" cy="46" r="3.5" fill="#b066ff" />
    </svg>
  )
}
