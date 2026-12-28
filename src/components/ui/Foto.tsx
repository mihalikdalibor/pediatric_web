import type { Fotka } from "@/cms/types";

/**
 * Fotka s výrezom z administrácie. Kým nie je nahratá, je na jej mieste farebná
 * plocha s 3D predmetom, aby stránka vyzerala hotová aj bez nej.
 */
export function Foto({ foto, nahrada, className = "", tone = "#DDF0BE" }: {
  foto: Fotka; nahrada: string; className?: string; tone?: string;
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
        <img src={nahrada} alt="" loading="lazy" className="absolute inset-0 m-auto h-[74%] w-[74%] object-contain" style={{ filter: "drop-shadow(0 16px 14px rgba(20,35,5,.2))" }} />
      )}
    </div>
  );
}
