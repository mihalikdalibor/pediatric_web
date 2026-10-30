/** Soft animated gradient blobs for depth. Decorative only. */
export function Blobs({
  variant = "light",
}: {
  variant?: "light" | "green" | "mint";
}) {
  if (variant === "green") {
    return (
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="blob anim-blob-a"
          style={{
            width: 620, height: 620, top: "-12%", left: "-10%",
            background: "radial-gradient(circle, rgba(255,255,255,0.18), transparent 65%)",
          }}
        />
        <div
          className="blob anim-blob-b"
          style={{
            width: 420, height: 420, bottom: "0%", right: "4%",
            background: "radial-gradient(circle, rgba(252,211,77,0.16), transparent 70%)",
          }}
        />
        <div
          className="blob anim-blob-c"
          style={{
            width: 320, height: 320, top: "38%", left: "34%",
            background: "radial-gradient(circle, rgba(255,255,255,0.1), transparent 70%)",
          }}
        />
      </div>
    );
  }

  const tint = variant === "mint";
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="blob anim-blob-a"
        style={{
          width: 560, height: 560, top: "-14%", left: "-8%",
          background: `radial-gradient(circle, rgba(163,219,46,${tint ? 0.22 : 0.18}), transparent 65%)`,
        }}
      />
      <div
        className="blob anim-blob-b"
        style={{
          width: 460, height: 460, bottom: "-10%", right: "-6%",
          background: "radial-gradient(circle, rgba(249,115,22,0.12), transparent 68%)",
        }}
      />
      <div
        className="blob anim-blob-c"
        style={{
          width: 360, height: 360, top: "30%", right: "30%",
          background: "radial-gradient(circle, rgba(94,200,232,0.12), transparent 70%)",
        }}
      />
    </div>
  );
}
