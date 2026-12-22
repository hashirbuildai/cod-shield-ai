export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={compact ? 24 : 26}
        height={compact ? 24 : 26}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2.5L23.5 6.4V13.3C23.5 19.3 19.5 23.9 14 25.6C8.5 23.9 4.5 19.3 4.5 13.3V6.4L14 2.5Z"
          fill="#0D1F1A"
          stroke="#10B981"
          strokeWidth="1.75"
        />
        <path
          d="M9.6 14.3L12.6 17.3L18.6 11"
          stroke="#34D399"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight text-white">
        COD Shield
      </span>
    </span>
  );
}
