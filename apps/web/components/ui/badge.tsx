import { cn } from "@/lib/utils";

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-[8px] border border-white/12 bg-white/8 px-2.5 text-xs font-semibold text-white/78",
        className
      )}
    >
      {children}
    </span>
  );
}
