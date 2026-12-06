export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="39" height="39" rx="2" fill="#1B1813" />
      <path d="M10.5 29.5 20 10l9.5 19.5" stroke="#F2EDE0" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter" />
      <path d="M15 23h10" stroke="#F2EDE0" strokeWidth="2.6" strokeLinecap="square" />
      <path d="M31.5 9.5v5" stroke="#A63A24" strokeWidth="2.6" strokeLinecap="square" />
    </svg>
  )
}
