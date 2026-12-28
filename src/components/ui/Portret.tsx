/** Farby portrétu bez fotky — musia sedieť s TONE_OPTIONS v administrácii. */
const FARBY: Record<string, string> = {
  brand: "#A9DD3B", coral: "#FF9457", sky: "#8FD8EF", gold: "#FFC93C",
  violet: "#CDB8FF", rose: "#FF9DB0", teal: "#7FDCCB", slate: "#B9CBA0",
};

/** Portrét v bubline; bez fotky sú na jej mieste iniciály. */
export function Portret({ osoba, meno, inicialy, ton, className }: {
  osoba: { photo?: string; photoX?: number; photoY?: number; photoZoom?: number }; meno: string; inicialy: string; ton: string; className: string;
}) {
  return (
    <div
      className={`relative overflow-hidden grid place-items-center text-ink font-heading font-black tracking-[-0.03em] [border-radius:46%_54%_52%_48%/44%_40%_60%_56%] ${className}`}
      style={{ background: FARBY[ton] ?? FARBY.brand }}
    >
      {osoba.photo ? (
        <img src={osoba.photo} alt={meno} loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: `${osoba.photoX ?? 50}% ${osoba.photoY ?? 50}%`, transform: `scale(${osoba.photoZoom ?? 1})` }} />
      ) : inicialy}
    </div>
  );
}
