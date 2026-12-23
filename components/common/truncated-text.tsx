import { cn } from "@/lib/utils";

/** Truncates long names and emails, keeping the full value available on hover. */
export function TruncatedText({ value, className }: { value: string; className?: string }) {
  return (
    <span title={value} className={cn("block max-w-48 truncate", className)}>
      {value}
    </span>
  );
}
