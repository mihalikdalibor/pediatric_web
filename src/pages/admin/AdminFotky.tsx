import { useCms } from "@/cms/store";
import type { Fotka, SiteContent } from "@/cms/types";
import { AdminCard, Field, ImageField, SaveBar, useSection } from "./AdminUI";

type Zdroj = Pick<SiteContent, "hero" | "ages" | "newPatients" | "team" | "gallery">;
type Vyrez = { url?: string; x?: number; y?: number; zoom?: number };
type Miesto = {
  nazov: string; kde: string; foto: Vyrez; kruh?: boolean; alt?: string;
  zmen: (v: Vyrez) => void; zmenAlt?: (v: string) => void;
};

/** Miesta na webe, kde môže byť fotka. Používa ich aj Prehľad na počítanie chýbajúcich. */
export function miestaFotiek(d: Zdroj, set: (v: Partial<Zdroj>) => void): { skupina: string; miesta: Miesto[] }[] {
  const zFotky = (nazov: string, kde: string, f: Fotka, uloz: (v: Fotka) => void): Miesto => ({
    nazov, kde, foto: f, alt: f.alt, zmen: (v) => uloz({ ...f, ...v }), zmenAlt: (alt) => uloz({ ...f, alt }),
  });
  return [
    {
      skupina: "Úvodná stránka",
      miesta: [
        zFotky("Hlavná fotka", "Hneď hore v bubline. Najlepšie na výšku, s tvárou v strede.", d.hero.photo, (photo) => set({ hero: { ...d.hero, photo } })),
        ...d.ages.items.map((it, i) => zFotky(it.title, "Karta v časti „Starostlivosť v každom veku“. Najlepšie na šírku.", it.photo,
          (photo) => set({ ages: { ...d.ages, items: d.ages.items.map((x, xi) => (xi === i ? { ...x, photo } : x)) } }))),
        zFotky("Noví pacienti", "Pri nadpise „Prijímame nových pacientov“. Najlepšie na šírku.", d.newPatients.photo, (photo) => set({ newPatients: { ...d.newPatients, photo } })),
      ],
    },
    {
      skupina: "Ľudia",
      miesta: d.team.members.map((m, i) => ({
        nazov: m.name || "Bez mena", kde: "Na úvode aj na stránke Kolektív. Bez fotky sú tam iniciály.", kruh: true,
        foto: { url: m.photo, x: m.photoX, y: m.photoY, zoom: m.photoZoom },
        zmen: (v) => set({ team: { ...d.team, members: d.team.members.map((x, xi) => (xi === i ? {
          ...x,
          ...(v.url !== undefined ? { photo: v.url } : {}), ...(v.x !== undefined ? { photoX: v.x } : {}),
          ...(v.y !== undefined ? { photoY: v.y } : {}), ...(v.zoom !== undefined ? { photoZoom: v.zoom } : {}),
        } : x)) } }),
      })),
    },
    {
      skupina: "Prehliadka ambulancie",
      miesta: d.gallery.steps.map((k, i) => ({
        nazov: k.title, kde: i < 4 ? "Bez fotky je na jej mieste kreslený obrázok." : "Tento krok fotku potrebuje, inak zostane prázdny.",
        foto: { url: k.image, x: k.imageX, y: k.imageY },
        zmen: (v) => set({ gallery: { ...d.gallery, steps: d.gallery.steps.map((x, xi) => (xi === i ? {
          ...x,
          ...(v.url !== undefined ? { image: v.url } : {}), ...(v.x !== undefined ? { imageX: v.x } : {}), ...(v.y !== undefined ? { imageY: v.y } : {}),
        } : x)) } }),
      })),
    },
  ];
}

/** Všetky fotky webu na jednom mieste. */
export function FotkyTab() {
  const { content, patch } = useCms();
  const s = useSection<Zdroj>(
    { hero: content.hero, ages: content.ages, newPatients: content.newPatients, team: content.team, gallery: content.gallery },
    (v) => patch(v),
  );
  return (
    <div className="space-y-5">
      {miestaFotiek(s.draft, (v) => s.setDraft({ ...s.draft, ...v })).map((g) => (
        <AdminCard key={g.skupina} title={g.skupina}>
          <div className="divide-y divide-line">
            {g.miesta.map((m, i) => (
              <div key={i} className="py-5 first:pt-0 last:pb-0 space-y-3">
                <ImageField label={m.nazov} hint={m.kde} round={m.kruh} url={m.foto.url || undefined} x={m.foto.x ?? 50} y={m.foto.y ?? 50} zoom={m.foto.zoom ?? 1} onChange={m.zmen} />
                {m.zmenAlt && m.foto.url && (
                  <Field label="Čo je na fotke" value={m.alt ?? ""} onChange={m.zmenAlt} hint="Krátky popis pre nevidiacich a pre Google, napr. „Lekárka vyšetruje bábätko“." />
                )}
              </div>
            ))}
          </div>
        </AdminCard>
      ))}
      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}
