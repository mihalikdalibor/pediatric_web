import { useEffect, useState } from "react";
import { HardHat, ExternalLink, AlertTriangle, Eye, ShieldCheck, RefreshCw } from "lucide-react";
import { AdminCard, Field, Area, Toggle, SaveBar } from "./AdminUI";
import { useReportUnsaved } from "./unsaved";
import { MaintenanceScene } from "@/components/decor/MaintenanceScene";
import { useCms } from "@/cms/store";
import * as api from "@/cms/api";
import { cn } from "@/lib/utils";

/**
 * Režim údržby.
 *
 * Návštevníkom sa namiesto webu zobrazí oznam s bagríkom. Prihlásený správca
 * vidí web normálne, takže sa dá po nasadení v pokoji prekliknúť skôr,
 * než ho uvidia rodičia.
 *
 * Dôležité rozlíšenie, ktoré táto obrazovka ukazuje:
 *   • prepínač nižšie je ZÁMER — platí až po zverejnení,
 *   • štítok hore je SKUTOČNOSŤ — číta sa zo servera, nie z prehliadača.
 * Bez toho by sa dalo ľahko uveriť, že je web zamknutý, hoci beží ďalej.
 */
export function UdrzbaTab() {
  const { content, patch } = useCms();
  const [draft, setDraft] = useState(content.maintenance);
  const [saved, setSaved] = useState(false);

  /** `null` = ešte sa nepýtame / server neodpovedal. */
  const [naServeri, setNaServeri] = useState<boolean | null>(null);

  const zistiStav = () => {
    void api.publishState().then((r) => {
      setNaServeri(api.isOk(r) ? !!r.maintenance?.guarded : null);
    });
  };
  useEffect(zistiStav, []);

  const dirty = JSON.stringify(draft) !== JSON.stringify(content.maintenance);
  useReportUnsaved(dirty);
  const set = (v: Partial<typeof draft>) => { setDraft({ ...draft, ...v }); setSaved(false); };

  const save = () => {
    patch({ maintenance: draft });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const zamer = content.maintenance.active;
  const live = naServeri ?? zamer;
  // Zámer sa rozchádza so skutočnosťou → chýba publikovanie.
  const nepublikovane = naServeri !== null && naServeri !== zamer;

  return (
    <div className="space-y-4">
      <AdminCard>
        <div className={cn(
          "flex flex-wrap items-center gap-4 rounded-2xl px-5 py-4 border",
          live ? "bg-amber-50 border-amber-300" : "bg-brand-50 border-brand-200",
        )}>
          <span className={cn(
            "w-11 h-11 rounded-2xl grid place-items-center flex-shrink-0",
            live ? "bg-amber-400/25" : "bg-brand-500/15",
          )}>
            <HardHat size={20} className={live ? "text-amber-700" : "text-brand-700"} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-heading font-extrabold text-ink text-[17px]">
              {live ? "Web je v režime údržby" : "Web je bežne dostupný"}
            </p>
            <p className="text-[14.5px] text-ink-light leading-relaxed mt-0.5">
              {live
                ? "Návštevníci vidia oznam. Vy ste prihlásený, takže web vidíte normálne."
                : "Návštevníci vidia bežnú stránku."}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={zistiStav}
              title="Znova zistiť stav zo servera"
              aria-label="Znova zistiť stav zo servera"
              className="w-9 h-9 rounded-xl grid place-items-center text-ink-muted hover:text-brand-700 hover:bg-white transition"
            >
              <RefreshCw size={15} />
            </button>
            {live && (
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost px-4 py-2.5 text-[14.5px]"
              >
                <Eye size={14} /> Pozrieť web
              </a>
            )}
          </div>
        </div>

        {naServeri !== null && (
          <p className="flex items-start gap-2 text-[14.5px] text-ink-light leading-relaxed mt-3">
            <ShieldCheck size={14} className="text-brand-600 flex-shrink-0 mt-0.5" />
            <span>
              Stav načítaný <strong className="text-ink-light">zo servera</strong>. Oznam
              vracia server sám, ešte pred načítaním webu – návštevník teda neuvidí
              bežnú stránku ani na okamih.
            </span>
          </p>
        )}

        {nepublikovane && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 mt-3">
            <AlertTriangle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-[14.5px] text-amber-900 leading-relaxed">
              Na serveri je režim <strong>{naServeri ? "zapnutý" : "vypnutý"}</strong>, vy ho
              máte nastavený na <strong>{zamer ? "zapnutý" : "vypnutý"}</strong>. Zmena sa
              prejaví až <strong>zverejnením</strong>.
            </p>
          </div>
        )}
      </AdminCard>

      <AdminCard title="Nastavenie">
        <Toggle
          label="Zapnúť režim údržby"
          hint="Prejaví sa až po zverejnení. Administrácia a prihlásený správca majú web dostupný vždy."
          checked={draft.active}
          onChange={(v) => set({ active: v })}
        />
        <Field label="Nadpis" value={draft.title} onChange={(v) => set({ title: v })} />
        <Area label="Text pre návštevníkov" rows={3} value={draft.text} onChange={(v) => set({ text: v })} />
        <Toggle
          label="Zobraziť telefón a ordinačné hodiny"
          hint="Aby rodičia vedeli, že ambulancia funguje aj keď web nie."
          checked={draft.showContact}
          onChange={(v) => set({ showContact: v })}
        />

        {draft.active && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 mt-2">
            <AlertTriangle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-[14.5px] text-amber-900 leading-relaxed">
              Nezabudnite <strong>zverejniť zmenu</strong> – kým to neurobíte, zmena platí
              len vo vašom prehliadači. A rovnako po dokončení úprav režim zase vypnite
              a znova zverejnite ho.
            </p>
          </div>
        )}

        <SaveBar dirty={dirty} saved={saved} onSave={save} onDiscard={() => setDraft(content.maintenance)} />
      </AdminCard>

      <AdminCard title="Ako to uvidia návštevníci">
        <div className="rounded-2xl overflow-hidden border border-line bg-cream">
          <div className="max-w-md mx-auto py-6 px-4">
            <MaintenanceScene />
            <h3 className="font-heading font-black text-ink text-xl text-center mt-5">{draft.title}</h3>
            <p className="text-ink-light text-[16px] leading-relaxed text-center mt-2">{draft.text}</p>
          </div>
        </div>
        <p className="text-[14.5px] text-ink-light leading-relaxed mt-3">
          Ilustráciu meniť netreba – je nakreslená v štýle zvyšku webu. Rovnaký obrázok
          používa aj oznam, ktorý vracia priamo server.
        </p>
      </AdminCard>

      <AdminCard title="Postup pri nasadzovaní">
        <ol className="space-y-2 text-[15px] text-ink-light leading-relaxed list-decimal pl-5">
          <li>Zapnite režim údržby a <strong className="text-ink">zverejnite</strong>.</li>
          <li>
            Skontrolujte štítok hore – musí hlásiť <em>Web je v režime údržby</em>.
            Ten stav sa číta zo servera, takže je to skutočnosť, nie zámer.
          </li>
          <li>Nahrajte novú verziu webu na hosting.</li>
          <li>
            Otvorte web tlačidlom <em>Pozrieť web</em> – ako prihlásený uvidíte
            skutočnú stránku a v rohu štítok, že režim je stále zapnutý.
          </li>
          <li>Keď je všetko v poriadku, režim vypnite a znova zverejnite ho.</li>
        </ol>
        <p className="text-[14.5px] text-ink-light leading-relaxed mt-4">
          Oznam vracia server sám (súbor <code>udrzba.php</code>), takže sa web
          nestihne ani na okamih zobraziť. Ak by hosting prestal čítať{" "}
          <code>.htaccess</code>, zachytí to ešte aplikácia v prehliadači – vtedy
          však oznam nabehne až po načítaní stránky.
        </p>
        <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost px-5 py-2.5 text-[14.5px] mt-4">
          <ExternalLink size={14} /> Otvoriť web v novej karte
        </a>
      </AdminCard>
    </div>
  );
}
