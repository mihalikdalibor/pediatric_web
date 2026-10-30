import { useEffect, useRef } from "react";

/**
 * Obrys gréckeho kríža so zaoblenými rohmi — jedna súvislá cesta, aby sa dala
 * obtiahnuť čiarou (dva prekryté obdĺžniky by ukázali vnútorné hrany).
 */
const CROSS_OUTLINE =
  "M11 2 H13 A2.5 2.5 0 0 1 15.5 4.5 V6.5 A2 2 0 0 0 17.5 8.5 H19.5 " +
  "A2.5 2.5 0 0 1 22 11 V13 A2.5 2.5 0 0 1 19.5 15.5 H17.5 A2 2 0 0 0 15.5 17.5 V19.5 " +
  "A2.5 2.5 0 0 1 13 22 H11 A2.5 2.5 0 0 1 8.5 19.5 V17.5 A2 2 0 0 0 6.5 15.5 H4.5 " +
  "A2.5 2.5 0 0 1 2 13 V11 A2.5 2.5 0 0 1 4.5 8.5 H6.5 A2 2 0 0 0 8.5 6.5 V4.5 " +
  "A2.5 2.5 0 0 1 11 2 Z";

/** Prvky, nad ktorými sa kurzor „nafúkne“ a signalizuje klikateľnosť. */
const INTERACTIVE =
  'a, button, [role="button"], input, select, textarea, label, summary, [tabindex]:not([tabindex="-1"])';

type P = { x: number; y: number };

/**
 * Vlastný kurzor — guľôčka presne na hrote ukazovateľa a okolo nej pružinovo
 * zaostávajúci krížik.
 *
 * Aktivuje sa iba na zariadeniach s presným ukazovateľom (myš / trackpad)
 * a rešpektuje `prefers-reduced-motion`. Na dotykových displejoch sa
 * nevykreslí vôbec, takže mobil a tablet zostávajú nedotknuté.
 */
export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    const root = rootRef.current;
    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    if (!root || !dotEl || !ringEl) return;

    const html = document.documentElement;
    html.classList.add("cursor-custom");

    const target: P = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const dot: P = { ...target };
    const ring: P = { ...target };

    let shown = false;
    let raf = 0;

    const snap = () => {
      dot.x = ring.x = target.x;
      dot.y = ring.y = target.y;
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!shown) {
        snap();
        shown = true;
        root.classList.add("is-visible");
      }
    };

    // Stav „nad odkazom“ riešime cez pointerover — lacnejšie než pri každom pohybe.
    const onOver = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (!el || typeof el.closest !== "function") return;
      // Nad iframe (mapa) prestávame dostávať pohyby — vrátime systémový kurzor.
      const inFrame = el.tagName === "IFRAME";
      root.classList.toggle("over-frame", inFrame);
      html.classList.toggle("cursor-native", inFrame);
      root.classList.toggle("is-hover", !!el.closest(INTERACTIVE));
    };

    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");
    const onLeave = () => {
      shown = false;
      root.classList.remove("is-visible");
    };
    const onEnter = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      snap();
      shown = true;
      root.classList.add("is-visible");
    };

    const loop = () => {
      // Guľôčka NIKDY nesmie zaostávať — je to skutočný hrot kurzora a klikať
      // sa musí presne tam, kde ju používateľ vidí. Oneskorenie (a teda pocit
      // hmotnosti) nesie až krížik za ním.
      dot.x = target.x;
      dot.y = target.y;
      ring.x += (target.x - ring.x) * 0.2;
      ring.y += (target.y - ring.y) * 0.2;

      dotEl.style.transform = `translate3d(${dot.x}px, ${dot.y}px, 0) translate(-50%, -50%)`;
      ringEl.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("cursor-custom", "cursor-native");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden>
      {/* Vonkajší prvok nesie polohu (píše ju rAF), vnútorný tvar a prechody.
          Namiesto pôvodného krúžku je obtiahnutý krížik. */}
      <div ref={ringRef} className="cursor-ring">
        <i>
          <svg viewBox="0 0 24 24">
            <path d={CROSS_OUTLINE} />
          </svg>
        </i>
      </div>
      <div ref={dotRef} className="cursor-dot">
        <i />
      </div>
    </div>
  );
}
