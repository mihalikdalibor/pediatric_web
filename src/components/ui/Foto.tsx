import type { Fotka } from "@/cms/types";
import { Icon, type IconName } from "@/components/ui/Icon";

/** Fotka s výrezom z administrácie. Kým nie je nahratá, drží jej miesto farebná plocha s ikonou. */
export function Foto({ foto, icon = "heart", className = "", tone = "#DDF0BE" }: {
  foto: Fotka; icon?: string; className?: string; tone?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: tone }}>
      {foto.url ? (
        <img
          src={foto.url}
          alt={foto.alt}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: `${foto.x}% ${foto.y}%`, transform: `scale(${foto.zoom})`, transformOrigin: `${foto.x}% ${foto.y}%` }}
        />
      ) : (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-brand-800/70">
          <Icon name={icon as IconName} size={58} strokeWidth={1.4} aria-hidden />
          {import.meta.env.DEV && <span className="text-[13px] font-semibold">Sem príde fotka</span>}
        </div>
      )}
    </div>
  );
}
