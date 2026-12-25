/**
 * Tasteful, animated pediatric-medical SVG decorations.
 * Purely decorative (aria-hidden, pointer-events-none).
 */
export function FloatingMedical({
  variant = "onGreen",
  density = "normal",
}: {
  variant?: "onGreen" | "onLight";
  /** `minimal` = pár motívov pri okraji, ktoré nikdy nelezú pod text (úvodná obrazovka). */
  density?: "minimal" | "sparse" | "normal" | "dense";
}) {
  const onGreen = variant === "onGreen";
  const c = onGreen ? "#ffffff" : "#66C41C";
  const c2 = onGreen ? "rgba(252,211,77,0.9)" : "#F97316";
  const base = onGreen ? 0.9 : 0.6;
  const o = (v: number) => (v * base).toFixed(2);
  const dense = density === "dense";
  const sparse = density === "sparse";

  if (density === "minimal") {
    return (
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg className="absolute top-[7%] right-[8%] lg:top-[13%] lg:right-[13%] w-[42px] h-[42px] lg:w-[50px] lg:h-[50px] mfloat-2" viewBox="0 0 52 52" fill="none">
          <path d="M22 6h8a4 4 0 0 1 4 4v8h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8v8a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4v-8h-8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4h8v-8a4 4 0 0 1 4-4Z" fill={c} opacity={o(0.2)} />
        </svg>
        <svg className="hidden lg:block absolute bottom-[7%] right-[20%] w-[130px] h-[33px] mfloat-1" viewBox="0 0 110 28" fill="none">
          <path d="M0 14L18 14L24 4L30 24L36 8L42 20L48 14L110 14" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={o(0.26)} />
        </svg>
      </div>
    );
  }

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Stethoscope */}
      <svg className="absolute top-[8%] left-[5%] w-[70px] h-[70px] mfloat-1" viewBox="0 0 72 72" fill="none">
        <path d="M22 10C22 10 22 32 22 38C22 48 32 54 38 54C44 54 54 48 54 38L54 32" stroke={c} strokeWidth="3" strokeLinecap="round" opacity={o(0.3)} />
        <circle cx="54" cy="26" r="5" stroke={c} strokeWidth="2.5" opacity={o(0.3)} />
        <circle cx="38" cy="62" r="5" fill={c} opacity={o(0.2)} />
        <circle cx="16" cy="10" r="3" fill={c} opacity={o(0.22)} />
        <circle cx="28" cy="10" r="3" fill={c} opacity={o(0.22)} />
      </svg>

      {/* Heart + EKG */}
      <svg className="absolute bottom-[14%] left-[8%] w-[64px] h-[64px] mfloat-3 heartbeat" viewBox="0 0 68 68" fill="none">
        <path d="M34 58C34 58 10 42 10 26C10 16 18 10 26 10C30 10 33 13 34 18C35 13 38 10 42 10C50 10 58 16 58 26C58 42 34 58 34 58Z" stroke={c2} strokeWidth="2" fill={c2} fillOpacity={o(0.08)} opacity={o(0.3)} />
        <path d="M14 34L24 34L28 24L34 44L38 28L42 34L54 34" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={o(0.28)} />
      </svg>

      {/* Cross top-right */}
      {!sparse && (
        <svg className="absolute top-[16%] right-[7%] w-[50px] h-[50px] mfloat-2" viewBox="0 0 52 52" fill="none">
          <rect x="18" y="6" width="16" height="40" rx="4" fill={c} opacity={o(0.2)} />
          <rect x="6" y="18" width="40" height="16" rx="4" fill={c} opacity={o(0.2)} />
        </svg>
      )}

      {/* Band-aid */}
      <svg className="absolute bottom-[22%] left-[28%] w-[62px] h-[42px] mfloat-4" viewBox="0 0 64 44" fill="none">
        <rect x="8" y="12" width="48" height="20" rx="5" fill={c2} fillOpacity={o(0.12)} stroke={c2} strokeWidth="2" opacity={o(0.28)} transform="rotate(-18 32 22)" />
        <circle cx="24" cy="20" r="2" fill={c} opacity={o(0.22)} transform="rotate(-18 32 22)" />
        <circle cx="34" cy="20" r="2" fill={c} opacity={o(0.22)} transform="rotate(-18 32 22)" />
      </svg>

      {/* Thermometer */}
      {!sparse && (
        <svg className="absolute bottom-[28%] right-[6%] w-[38px] h-[60px] mfloat-5" viewBox="0 0 40 64" fill="none">
          <rect x="14" y="4" width="12" height="36" rx="6" stroke={c} strokeWidth="2.5" opacity={o(0.22)} />
          <circle cx="20" cy="50" r="9" stroke={c} strokeWidth="2.5" opacity={o(0.22)} />
          <circle cx="20" cy="50" r="5" fill={c2} opacity={o(0.22)} />
        </svg>
      )}

      {/* Stars */}
      <svg className="absolute top-[58%] right-[11%] w-[46px] h-[46px] mfloat-6" viewBox="0 0 48 48" fill="none">
        <path d="M24 6L26 18L38 18L28 26L32 38L24 30L16 38L20 26L10 18L22 18Z" fill={c2} opacity={o(0.24)} />
      </svg>

      {/* Teddy bear */}
      {!sparse && (
        <svg className="absolute bottom-[6%] right-[40%] w-[44px] h-[48px] mfloat-1" viewBox="0 0 44 48" fill="none">
          <circle cx="14" cy="14" r="6" stroke={c} strokeWidth="2" opacity={o(0.18)} fill={c} fillOpacity={o(0.06)} />
          <circle cx="30" cy="14" r="6" stroke={c} strokeWidth="2" opacity={o(0.18)} fill={c} fillOpacity={o(0.06)} />
          <circle cx="22" cy="24" r="13" stroke={c} strokeWidth="2" opacity={o(0.2)} fill={c} fillOpacity={o(0.06)} />
          <circle cx="17" cy="22" r="2" fill={c} opacity={o(0.2)} />
          <circle cx="27" cy="22" r="2" fill={c} opacity={o(0.2)} />
          <path d="M20 28Q22 30 24 28" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity={o(0.18)} />
        </svg>
      )}

      {/* Wide EKG */}
      <svg className="absolute bottom-[8%] right-[24%] w-[110px] h-[28px] mfloat-2" viewBox="0 0 110 28" fill="none">
        <path d="M0 14L18 14L24 4L30 24L36 8L42 20L48 14L110 14" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={o(0.24)} />
      </svg>

      {/* DNA helix (dense) */}
      {dense && (
        <svg className="absolute top-[34%] right-[22%] w-[34px] h-[58px] mfloat-4" viewBox="0 0 36 60" fill="none">
          <path d="M8 4C28 16 28 16 8 28C28 40 28 40 8 52L8 58" stroke={c} strokeWidth="2" opacity={o(0.18)} strokeLinecap="round" />
          <path d="M28 4C8 16 8 16 28 28C8 40 8 40 28 52L28 58" stroke={c} strokeWidth="2" opacity={o(0.18)} strokeLinecap="round" />
          <line x1="8" y1="16" x2="28" y2="16" stroke={c} strokeWidth="1.5" opacity={o(0.12)} />
          <line x1="8" y1="28" x2="28" y2="28" stroke={c} strokeWidth="1.5" opacity={o(0.12)} />
          <line x1="8" y1="40" x2="28" y2="40" stroke={c} strokeWidth="1.5" opacity={o(0.12)} />
        </svg>
      )}

      {/* Checkmark (dense) */}
      {dense && (
        <svg className="absolute top-[70%] left-[44%] w-[42px] h-[42px] mfloat-2" viewBox="0 0 44 44" fill="none">
          <circle cx="22" cy="22" r="14" stroke={c} strokeWidth="2" opacity={o(0.2)} fill={c} fillOpacity={o(0.06)} />
          <path d="M14 22L20 28L30 16" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity={o(0.28)} />
        </svg>
      )}

      {/* Small plus marks */}
      <svg className="absolute top-[86%] left-[18%] w-[22px] h-[22px] mfloat-3" viewBox="0 0 24 24" fill="none">
        <rect x="9" y="2" width="6" height="20" rx="2" fill={c} opacity={o(0.18)} />
        <rect x="2" y="9" width="20" height="6" rx="2" fill={c} opacity={o(0.18)} />
      </svg>
      <svg className="absolute top-[40%] left-[4%] w-[18px] h-[18px] mfloat-7" viewBox="0 0 18 18" fill="none">
        <rect x="7" y="1" width="4" height="16" rx="1.5" fill={c2} opacity={o(0.16)} />
        <rect x="1" y="7" width="16" height="4" rx="1.5" fill={c2} opacity={o(0.16)} />
      </svg>
    </div>
  );
}
