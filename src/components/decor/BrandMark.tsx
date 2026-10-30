/** Brand emblem — a heart cradling an EKG pulse line. Used in nav & footer. */
export function BrandMark({
  size = 38,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-2xl ${className}`}
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg, #A3DB2E 0%, #66C41C 100%)",
        boxShadow: "0 6px 18px rgba(102,196,28,0.4), inset 0 1px 0 rgba(255,255,255,0.4)",
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M16 27C16 27 4 20 4 12.5C4 8.4 7.1 5.5 10.8 5.5C13.2 5.5 15.1 6.8 16 8.7C16.9 6.8 18.8 5.5 21.2 5.5C24.9 5.5 28 8.4 28 12.5C28 20 16 27 16 27Z"
          fill="#fff"
          fillOpacity="0.96"
        />
        <path
          d="M8 16.5H12L14 12L17.5 21L20 15H24"
          stroke="#66C41C"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
