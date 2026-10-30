import { useEffect, useRef } from "react";

/**
 * Cloudflare Turnstile — overenie, že formulár neodosiela robot.
 *
 * Token, ktorý widget vydá, sám o sebe nič nedokazuje; platnosť si overuje
 * server tajným kľúčom. Bez nastaveného `siteKey` sa widget nevykreslí
 * a server overovanie preskočí (vývoj).
 */

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
    onTurnstileReady?: () => void;
  }
}

const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (loading) return loading;

  loading = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("turnstile")));
      return;
    }
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("turnstile"));
    document.head.appendChild(s);
  });
  return loading;
}

export type TurnstileHandle = { reset: () => void };

export function Turnstile({
  siteKey,
  onToken,
  handleRef,
  className,
  action,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  /** Rozlíši, na ktorom formulári token vznikol — server to kontroluje. */
  action?: string;
  /** Umožní rodičovi widget vynulovať po neúspešnom odoslaní. */
  handleRef?: React.MutableRefObject<TurnstileHandle | null>;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  // Držíme v ref, aby zmena callbacku nevyvolala prekreslenie widgetu.
  const cb = useRef(onToken);
  cb.current = onToken;

  useEffect(() => {
    if (!siteKey || !boxRef.current) return;
    let alive = true;
    const box = boxRef.current;

    loadScript()
      .then(() => {
        if (!alive || !window.turnstile) return;
        widgetId.current = window.turnstile.render(box, {
          sitekey: siteKey,
          action,
          theme: "light",
          language: "sk",
          callback: (token: string) => cb.current(token),
          "expired-callback": () => cb.current(""),
          "error-callback": () => cb.current(""),
        });
        if (handleRef) {
          handleRef.current = {
            reset: () => window.turnstile?.reset(widgetId.current ?? undefined),
          };
        }
      })
      .catch(() => {
        // Cloudflare nedostupná — server požiadavku odmietne, tak to povedzme rovno.
        cb.current("");
      });

    return () => {
      alive = false;
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
      }
      widgetId.current = null;
      if (handleRef) handleRef.current = null;
    };
  }, [siteKey, handleRef, action]);

  if (!siteKey) return null;
  return <div ref={boxRef} className={className} />;
}
