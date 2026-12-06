export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="9" fill="#D8FF6A" />
      <path d="M11 29.5 20 10l9 19.5" stroke="#0B0D0F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 22.5h9" stroke="#0B0D0F" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}
