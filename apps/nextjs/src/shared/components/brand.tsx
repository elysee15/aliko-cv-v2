import Link from "next/link";

/** Le logotype : un carré encre, un point vert. Le stylo, en tout petit. */
export function AlikoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="4" fill="currentColor" />
    </svg>
  );
}

export function AlikoWordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`focus-visible:ring-ring/35 inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-[3px] ${className ?? ""}`}
    >
      <AlikoMark className="size-7" />
      <span className="text-[1.0625rem] leading-none font-semibold tracking-[-0.02em]">
        Aliko
      </span>
    </Link>
  );
}
