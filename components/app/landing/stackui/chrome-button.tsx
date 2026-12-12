import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { LiquidBorder } from "./liquid-border";

/** Header's primary action: the reference's chrome-ringed pill. */
export function ChromeButton({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex shrink-0 items-center transition-transform duration-300 motion-safe:active:scale-[0.97]",
        className,
      )}
    >
      <LiquidBorder className="inline-flex shrink-0 rounded-full p-[1.5px]">
        <span className="inline-flex h-7.5 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold leading-none text-primary-foreground">
          {label}
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </LiquidBorder>
    </Link>
  );
}
