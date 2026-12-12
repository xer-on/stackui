import { cn } from "@/lib/utils";

/** Inline hero avatars: art exported once as static SVGs (name "c", circle, 75px). */
const AVATARS = {
  doodle: "/landing/hero-avatar-doodle.svg",
  lumina: "/landing/hero-avatar-lumina.svg",
} as const;

/** One avatar of the headline line 2, sized like the reference (50 / 66 / 64 / 72px). */
export function HeroAvatar({
  variant,
  className,
}: {
  variant: keyof typeof AVATARS;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative mx-0 inline-flex size-12.5 shrink-0 items-center justify-center overflow-visible align-middle sm:size-16.5 md:size-16 lg:size-18",
        className,
      )}
    >
      <img
        src={AVATARS[variant]}
        alt=""
        draggable={false}
        className="pointer-events-none absolute size-full object-cover"
      />
    </span>
  );
}
