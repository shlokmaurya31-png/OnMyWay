import { cn } from "@/lib/utils";

/**
 * The one signature mark of the product: a rubber-stamp "Verified" seal,
 * rendered the way an Indian government or shop stamp actually looks —
 * purple ink, a slightly imperfect double ring, a few degrees of tilt.
 * Used sparingly: provider profiles, KYC-verified state, the trust section.
 * Never used as a generic decorative checkmark.
 */
export function VerifiedStamp({
  size = 56,
  label = "VERIFIED",
  className,
  animate = false,
}: {
  size?: number;
  label?: string;
  className?: string;
  animate?: boolean;
}) {
  const id = label.replace(/\s+/g, "-").toLowerCase();

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn("-rotate-[8deg] text-brand-600", animate && "animate-stamp-in", className)}
      role="img"
      aria-label={label}
    >
      <defs>
        <path id={`stamp-arc-${id}`} d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
      </defs>
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.9" />
      <circle cx="50" cy="50" r="38.5" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
      <text fontSize="10.5" fontWeight="600" letterSpacing="2.5" fill="currentColor" opacity="0.9">
        <textPath href={`#stamp-arc-${id}`} startOffset="3%">
          {label} · {label} ·
        </textPath>
      </text>
      <g transform="translate(50 55)">
        <path
          d="M -14,-2 L -4,9 L 16,-14"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
        />
      </g>
    </svg>
  );
}
