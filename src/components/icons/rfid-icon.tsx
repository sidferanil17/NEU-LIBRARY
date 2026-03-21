import { LucideProps } from "lucide-react";

export function RfidIcon(props: LucideProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 10a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4Z" />
      <path d="M12 12h.01" />
      <path d="M16 12h.01" />
      <path d="M8 12h.01" />
      <path d="M7 6c1.5-1.5 3.5-2.5 5-2.5s3.5 1 5 2.5" />
      <path d="M9 19c1-1 2-1.5 3-1.5s2 .5 3 1.5" />
    </svg>
  );
}