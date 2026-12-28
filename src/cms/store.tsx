/* eslint-disable react-refresh/only-export-components */
import {
  createContext, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { DEFAULT_CONTENT } from "./defaults";
import type { SiteContent } from "./types";

/**
 * Obsahová vrstva webu.
 *
 * Poradie zdrojov (neskorší prepíše skorší):
 *   1. DEFAULT_CONTENT           — zabudované predvolené texty
 *   2. /content.json             — PUBLIKOVANÝ obsah (nahratý na server)
 *   3. localStorage (draft)      — lokálne úpravy z CMS v tomto prehliadači
 *
 * CMS ukladá do localStorage okamžite (živý náhľad v tomto prehliadači).
 * Tlačidlom „Publikovať“ sa stiahne content.json — po nahratí na server
 * vedľa index.html sa zmeny prejavia všetkým návštevníkom.
 */

const LS_KEY = "pedia-cms:content:v2";

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** Hlboké zlúčenie — polia sa nahrádzajú celé (zoznamy edituje CMS vcelku). */
export function deepMerge<T>(base: T, over: unknown): T {
  if (!isObj(base) || !isObj(over)) {
    return (over === undefined ? base : (over as T));
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(over)) {
    const b = (base as Record<string, unknown>)[key];
    const o = (over as Record<string, unknown>)[key];
    out[key] = isObj(b) && isObj(o) ? deepMerge(b, o) : o === undefined ? b : o;
  }
  return out as T;
}

const KNOWN_KEYS: Array<keyof SiteContent> = [
  "version", "clinic", "company", "hero", "trust", "about", "care", "team", "kolektiv",
  "hours", "hoursInfo", "hoursSection", "gallery", "maintenance", "cookies",
  "announcements", "vacation", "faq", "services",
  "servicesNote", "contact", "pages", "sekcie", "blog", "footer",
  "ages", "newPatients", "firstVisit", "newsletter", "texty",
];

/** Základná kontrola tvaru draftu / importovaného / publikovaného obsahu. */
export function looksLikeContent(v: unknown): v is Partial<SiteContent> {
  return isObj(v) && Object.keys(v).some((k) => (KNOWN_KEYS as string[]).includes(k));
}

function readLocal(): Partial<SiteContent> | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return looksLikeContent(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

type CmsApi = {
  content: SiteContent;
  /** Nahradí vybrané top-level sekcie a uloží draft do localStorage. */
  patch: (partial: Partial<SiteContent>) => void;
  /** Nahradí celý obsah (import JSON). */
  replaceAll: (next: Partial<SiteContent>) => void;
  /** Zmaže lokálny draft — vráti sa publikovaný/predvolený obsah. */
  resetLocal: () => void;
  /**
   * Zapíše do pamäte, čo sa práve publikovalo.
   *
   * MUSÍ sa zavolať pri publikovaní, ešte pred `resetLocal()`. Publikovaný
   * obsah sa inak číta len raz pri načítaní stránky; po zmazaní draftu by
   * administrácia spadla späť na predvolený obsah a vyzeralo by to, že sa
   * zmeny nezapísali — hoci na serveri už dávno sú.
   */
  markPublished: (next: SiteContent) => void;
  /** true, ak v tomto prehliadači existujú nepublikované lokálne úpravy. */
  hasDraft: boolean;
  /** Obsah pripravený na publikovanie (na stiahnutie ako content.json). */
  exportJson: () => string;
};

const CmsContext = createContext<CmsApi | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  // published (content.json) sa načítava asynchrónne; draft synchronne hneď.
  const [published, setPublished] = useState<Partial<SiteContent> | null>(null);
  const [draft, setDraft] = useState<Partial<SiteContent> | null>(() => readLocal());

  // Publikovaný obsah zo servera (ak existuje).
  useEffect(() => {
    let alive = true;
    /*
     * `cache: no-store` rieši len prehliadač. Adresa dostane ešte časovú
     * pečiatku, aby obsah nemohol podržať ani proxy pred webom (Cloudflare
     * si .json rád odloží) — inak by po publikovaní chvíľu chodila stará
     * verzia a vyzeralo by to ako neúspešné publikovanie.
     */
    fetch(`/content.json?v=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (alive && looksLikeContent(json)) setPublished(json);
      })
      .catch(() => { /* žiadny content.json — v poriadku */ });
    return () => { alive = false; };
  }, []);

  // Synchronizácia medzi kartami prehliadača.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_KEY) setDraft(readLocal());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const content = useMemo<SiteContent>(() => {
    let merged = DEFAULT_CONTENT;
    if (published) merged = deepMerge(merged, published);
    if (draft) merged = deepMerge(merged, draft);
    return merged;
  }, [published, draft]);

  const api = useMemo<CmsApi>(() => ({
    content,
    hasDraft: !!draft,
    patch: (partial) => {
      setDraft((prev) => {
        // draft vrstva drží len upravené sekcie; zlúčenie prebieha pri čítaní
        const next = { ...(prev ?? {}), ...partial };
        try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* noop */ }
        return next;
      });
    },
    replaceAll: (next) => {
      if (!looksLikeContent(next)) return;
      try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* noop */ }
      setDraft(next);
    },
    resetLocal: () => {
      try { localStorage.removeItem(LS_KEY); } catch { /* noop */ }
      setDraft(null);
    },
    markPublished: (next) => setPublished(next),
    exportJson: () => JSON.stringify(content, null, 2),
  }), [content, draft, published]);

  return <CmsContext.Provider value={api}>{children}</CmsContext.Provider>;
}

/** Obsah webu (na čítanie) — používajú ho všetky sekcie. */
export function useContent(): SiteContent {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error("useContent must be used inside <CmsProvider>");
  return ctx.content;
}

/** Celé CMS API (čítanie aj zápis) — používa admin panel. */
export function useCms(): CmsApi {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error("useCms must be used inside <CmsProvider>");
  return ctx;
}
