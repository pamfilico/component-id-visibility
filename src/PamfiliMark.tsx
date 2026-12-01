import React from "react";

/** The pamfili.co logo mark (ink square, paper "p", signal dot), as on pamfili.co's favicon. */
export default function PamfiliMark({ size = 18 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="pamfili.co"
      style={{ display: "block", flexShrink: 0 }}
    >
      <rect width="32" height="32" rx="7.04" fill="#0a0b0d" />
      <text
        x="6.75"
        y="25.5"
        fill="#f5f1ea"
        fontFamily="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="19.84"
        fontWeight="500"
        letterSpacing="-0.05em"
      >
        p
      </text>
      <circle cx="23.68" cy="23.68" r="2.56" fill="#ff5b1f" />
    </svg>
  );
}
