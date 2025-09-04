import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" fill="hsl(var(--primary))"></path>
      <path d="M12 22V12" stroke="hsl(var(--primary-foreground))"></path>
      <path d="M22 7l-10 5" stroke="hsl(var(--primary-foreground))"></path>
      <path d="M2 7l10 5" stroke="hsl(var(--primary-foreground))"></path>
      <path d="M12 12L2 7" stroke="hsl(var(--primary-foreground))"></path>
      <path d="M12 12l10-5" stroke="hsl(var(--primary-foreground))"></path>
    </svg>
  );
}
