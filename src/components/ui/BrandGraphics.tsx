export function ReWearLogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#25352B" />
      <path
        d="M13 28V12h7.4c3.4 0 5.6 1.9 5.6 4.8 0 2.3-1.4 4-3.7 4.6L26.7 28h-4l-3.9-5.9H16.3V28H13Zm3.3-8.6h3.9c1.6 0 2.6-.8 2.6-2.1 0-1.3-1-2.1-2.6-2.1h-3.9v4.2Z"
        fill="#F8F7F3"
      />
      <path d="M28.2 10.5c2.4 0 4.3 1.6 4.6 4-2.4.3-4.3-1.5-4.6-4Z" fill="#B97850" />
    </svg>
  )
}

export function ConditionSealGraphic() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#E9E1D4" fillOpacity="0.65" stroke="#25352B" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="32" cy="32" r="20" fill="#FFFFFF" stroke="#65765A" strokeWidth="1.5" />
      <path
        d="M24 32.5L29.5 38L40.5 26.5"
        stroke="#25352B"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function NegotiationGraphic() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
      <rect x="8" y="14" width="32" height="22" rx="8" fill="#E9E1D4" stroke="#25352B" strokeWidth="1.5" />
      <rect x="24" y="28" width="32" height="22" rx="8" fill="#25352B" />
      <path d="M34 36h12M37 40h8M36 36c2 0 3.5 1.2 3.5 2.7S38 41.4 36 41.4l4.5 4" stroke="#F8F7F3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CircularFashionGraphic() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#F6EBE4" />
      <path
        d="M44 24a15 15 0 0 0-24.5-4.5M20 40a15 15 0 0 0 24.5 4.5"
        stroke="#25352B"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M44 17v7h-7M20 47v-7h7" stroke="#B97850" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 23l5 4-2.5 8h-5L27 27l5-4Z" fill="#65765A" fillOpacity="0.25" stroke="#25352B" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}
