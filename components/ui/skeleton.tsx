import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[var(--ui-hover,#1e2d40)]", className)}
      {...props}
    />
  );
}

export { Skeleton };
