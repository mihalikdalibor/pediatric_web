import { useCallback, useEffect, useState } from "react";

/**
 * Súhlas s cookies a externým obsahom.
 *
 * Zákon 452/2021 Z. z. dovoľuje bez súhlasu len to, čo je technicky nevyhnutné.
 * Na tomto webe to je prihlásenie správcu a ochrana formulára proti botom —
 * návštevníkovi sa neukladá nič. Súhlas si teda pýtame na jedinú vec, ktorá
 * ho naozaj potrebuje: vloženú mapu od Google.
 *
 * Samotný záznam o rozhodnutí je „nevyhnutný“ — bez neho by sme sa museli
 * pýtať pri každom načítaní stránky.
 */

const KEY = "pedia:consent:v1";

export type Consent = {
  /** Vložený obsah tretích strán — mapa. */
  map: boolean;
  /** Kedy sa návštevník rozhodol (ISO). */
  decidedAt: string;
};

function read(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (typeof v?.map !== "boolean") return null;
    return v as Consent;
  } catch {
    return null;
  }
}

function write(c: Consent | null): void {
  try {
    if (c === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* súkromný režim prehliadača — nedá sa nič robiť */
  }
}

/** Iné časti stránky sa dozvedia o zmene aj bez prekreslenia celej appky. */
const EVENT = "pedia:consent-changed";

export function useConsent() {
  const [consent, setConsent] = useState<Consent | null>(() =>
    typeof window === "undefined" ? null : read(),
  );

  useEffect(() => {
    const sync = () => setConsent(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const decide = useCallback((map: boolean) => {
    const next: Consent = { map, decidedAt: new Date().toISOString() };
    write(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  /** Vráti lištu späť — používa odkaz „Nastavenia cookies“ v pätičke. */
  const reopen = useCallback(() => {
    write(null);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return {
    /** null = návštevník sa ešte nerozhodol → zobraz lištu. */
    consent,
    decided: consent !== null,
    mapAllowed: consent?.map === true,
    decide,
    reopen,
  };
}
