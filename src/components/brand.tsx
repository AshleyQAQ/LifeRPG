import Link from "next/link";
import { Target } from "lucide-react";

import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-semibold tracking-tight",
        className,
      )}
      aria-label="LifeRPG home"
    >
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Target className="size-4.5" aria-hidden="true" />
      </span>
      <span>LifeRPG</span>
    </Link>
  );
}
