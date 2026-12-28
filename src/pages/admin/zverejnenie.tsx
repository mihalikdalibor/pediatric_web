/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import * as api from "@/cms/api";
import { useCms } from "@/cms/store";

/**
 * Zverejnenie obsahu odkiaľkoľvek z administrácie.
 *
 * Revíziu si pamätáme od otvorenia administrácie. Keď medzitým zverejnil niekto
 * iný, server to spozná a opýtame sa skôr, než mu zmeny prepíšeme.
 */
type Stav = { druh: "ok" | "chyba" | "stret"; text: string } | null;
type Api = {
  zverejni: (prepisat?: boolean) => Promise<boolean>;
  bezi: boolean;
  stav: Stav;
  zavri: () => void;
};

const Ctx = createContext<Api | null>(null);

export function ZverejnenieProvider({ children }: { children: ReactNode }) {
  const { content, markPublished, resetLocal } = useCms();
  const [revizia, setRevizia] = useState<string>();
  const [bezi, setBezi] = useState(false);
  const [stav, setStav] = useState<Stav>(null);

  const nacitaj = useCallback(async () => {
    const r = await api.publishState();
    if (api.isOk(r)) setRevizia(r.revision);
  }, []);
  useEffect(() => { void nacitaj(); }, [nacitaj]);

  const zverejni = async (prepisat = false) => {
    setBezi(true);
    setStav(null);
    const r = await api.publish({ content, baseRevision: revizia, note: "", force: prepisat });
    if (!api.isOk(r)) {
      setBezi(false);
      setStav(r.code === "conflict"
        ? { druh: "stret", text: "Medzitým na webe niečo zmenil niekto iný. Ak budete pokračovať, jeho zmeny prepíšete (v zálohách zostanú)." }
        : { druh: "chyba", text: r.error });
      return false;
    }
    // Najprv si zapamätáme zverejnené, až potom zahodíme koncept — opačne by
    // obrazovka na okamih ukázala predvolený obsah.
    markPublished(content);
    resetLocal();
    await nacitaj();
    setBezi(false);
    setStav(r.maintenance?.active && r.maintenance.guarded === false
      ? { druh: "chyba", text: "Zmeny sú uložené, ale režim údržby sa na serveri nepodarilo zapnúť. Skontrolujte práva na zápis." }
      : { druh: "ok", text: r.maintenance?.active ? "Hotovo. Režim údržby je zapnutý, návštevníci vidia oznam." : "Hotovo, zmeny sú na webe." });
    return true;
  };

  return <Ctx.Provider value={{ zverejni, bezi, stav, zavri: () => setStav(null) }}>{children}</Ctx.Provider>;
}

export function useZverejnenie(): Api {
  const v = useContext(Ctx);
  if (!v) throw new Error("useZverejnenie patrí dovnútra administrácie");
  return v;
}
