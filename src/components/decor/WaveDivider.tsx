/** Smooth SVG wave divider to transition between section backgrounds. */
export function WaveDivider({
  position = "bottom",
  color = "#FAFAF5",
  height = 64,
}: {
  position?: "top" | "bottom";
  color?: string;
  height?: number;
}) {
  const isBottom = position === "bottom";
  return (
    <div
      aria-hidden
      className={`absolute left-0 right-0 pointer-events-none overflow-hidden leading-none ${
        isBottom ? "bottom-[-1px]" : "top-[-1px]"
      }`}
      style={{ height }}
    >
      <svg
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        {isBottom ? (
          <path d="M0,22 C240,64 480,0 720,32 C960,64 1200,8 1440,42 L1440,64 L0,64 Z" fill={color} />
        ) : (
          <path d="M0,42 C240,8 480,64 720,32 C960,0 1200,58 1440,20 L1440,0 L0,0 Z" fill={color} />
        )}
      </svg>
    </div>
  );
}
