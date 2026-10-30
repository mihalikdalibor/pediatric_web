import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

/** Eyebrow + title (with a gradient-highlighted word) + subtitle. */
export function SectionHeading({
  eyebrow,
  title,
  highlight,
  tail,
  subtitle,
  light = false,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  highlight?: string;
  tail?: string;
  subtitle?: string;
  light?: boolean;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <Reveal className={cn("mb-12 sm:mb-16", center ? "text-center" : "text-left")}>
      {eyebrow && (
        <div
          className={cn(
            "flex items-center gap-2.5 mb-4",
            center ? "justify-center" : "justify-start",
          )}
        >
          <span className="h-[3px] w-5 rounded-full bg-coral" />
          <span className="h-[3px] w-9 rounded-full bg-brand-400" />
          <span
            className={cn(
              "pill",
              light
                ? "bg-white/15 text-white border border-white/25"
                : "pill-brand",
            )}
          >
            {eyebrow}
          </span>
        </div>
      )}
      <h2
        className={cn(
          "font-heading font-extrabold tracking-tight leading-[1.1]",
          "text-[clamp(1.85rem,4vw,2.85rem)]",
          light ? "text-white" : "text-ink",
        )}
      >
        {title}
        {highlight && (
          <>
            {" "}
            <span className={light ? "text-gradient-gold" : "text-gradient-coral"}>
              {highlight}
            </span>
          </>
        )}
        {tail && <> {tail}</>}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-5 text-[17px] leading-relaxed max-w-2xl",
            center ? "mx-auto" : "",
            light ? "text-white/80" : "text-ink-light",
          )}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
