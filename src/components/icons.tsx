import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      {...props}
    >
      <circle cx="50" cy="50" r="45" stroke="#003366" strokeWidth="6" />
      <circle cx="50" cy="50" r="38" stroke="#0077be" strokeWidth="6" />
      <path
        d="M35 55 L48 68 L78 35 C70 30 60 28 50 30"
        fill="#0055a4"
        stroke="#0055a4"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38 23 L45 35 L40 38z"
        fill="#66b2ff"
        stroke="#66b2ff"
        strokeWidth="1"
      />
    </svg>
  );
}
