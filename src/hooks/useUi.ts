import { useEffect, useState } from "react";

/** Nastaví titulok dokumentu pre aktuálnu stránku. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    const base = "MUDr. Patrícia Mihalíková – Detská ambulancia Topoľčany";
    document.title = title ? `${title} · ${base}` : base;
    return () => { document.title = base; };
  }, [title]);
}

/**
 * Nastaví popis stránky pre vyhľadávače a náhľady na sociálnych sieťach.
 *
 * Značka v index.html je spoločná pre celý web; pri článku má zmysel podstrčiť
 * jeho vlastný perex. Po odchode zo stránky sa vráti pôvodná — inak by
 * v popise ostal visieť článok, ktorý už nikto nečíta.
 */
export function useMetaDescription(text?: string) {
  useEffect(() => {
    if (!text) return;
    const tag = document.querySelector('meta[name="description"]');
    if (!tag) return;
    const povodny = tag.getAttribute("content") || "";
    tag.setAttribute("content", text.slice(0, 300));
    return () => tag.setAttribute("content", povodny);
  }, [text]);
}

/** Page scroll progress 0 → 1, throttled with rAF. */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? h.scrollTop / max : 0);
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return progress;
}

/** True once the user has scrolled past `threshold` px. */
export function useScrolled(threshold = 24): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

/** Returns the id of the section currently in view (scroll-spy). */
export function useScrollSpy(ids: string[], offset = 140): string {
  const [active, setActive] = useState(ids[0] ?? "");
  useEffect(() => {
    const onScroll = () => {
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.getBoundingClientRect().top <= offset) {
          setActive(ids[i]);
          return;
        }
      }
      setActive(ids[0] ?? "");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids, offset]);
  return active;
}
