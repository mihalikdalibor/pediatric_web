/**
 * Plytký oblúk na hrane sekcie s vlastnou farbou. Presahuje do susednej
 * sekcie, takže rodič musí mať `relative z-[1]` a nesmie orezávať obsah.
 */
export function Obluk({ position, color, height = 44 }: { position: "top" | "bottom"; color: string; height?: number }) {
  const hore = position === "top";
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 44"
      preserveAspectRatio="none"
      className={`absolute inset-x-0 w-full pointer-events-none ${hore ? "bottom-full -mb-px" : "top-full -mt-px"}`}
      style={{ height }}
    >
      <path fill={color} d={hore ? "M0 44Q720 -40 1440 44Z" : "M0 0Q720 84 1440 0Z"} />
    </svg>
  );
}
