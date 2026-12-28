import { useState, type FormEvent } from "react";
import { Obluk } from "@/components/decor/Obluk";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";

const BG = "#FBC54A";

/**
 * Newsletter — zatiaľ len vzhľad.
 *
 * TODO: prihlasovanie (uloženie adresy, potvrdzovací e-mail, súhlas a odhlásenie
 * podľa GDPR). Dovtedy sa adresa nikam neposiela ani neukladá a návštevník
 * to po odoslaní uvidí — formulár nesmie tváriť, že funguje.
 */
export function Newsletter() {
  const { newsletter: n } = useContent();
  const [hotovo, setHotovo] = useState(false);
  const odosli = (e: FormEvent) => { e.preventDefault(); setHotovo(true); };

  return (
    <section id="newsletter" className="relative z-[1] pt-12 pb-[92px] lg:pt-14 lg:pb-[104px]" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div className="mx-auto w-full max-w-[1240px] px-5 lg:px-8 grid lg:grid-cols-2 gap-7 lg:gap-14 items-center">
        <div>
          <h2 className="font-heading font-extrabold text-ink text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight text-balance"><Editable path="newsletter.heading" /></h2>
          <p className="mt-2 text-ink text-[16.5px] leading-relaxed"><Editable path="newsletter.text" /></p>
        </div>
        <div aria-live="polite">
          {hotovo ? (
            <p className="rounded-2xl bg-white/70 px-6 py-5 text-ink text-[16px] font-medium leading-relaxed">{n.soon}</p>
          ) : (
            <form onSubmit={odosli}>
              <label htmlFor="newsletter-email" className="block mb-2 text-ink text-[15px] font-bold">{n.label}</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="vas@email.sk"
                  className="flex-1 min-w-0 rounded-2xl border border-ink/40 bg-white px-5 py-3.5 text-[16px] text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/20"
                />
                <button type="submit" className="btn px-8 py-3.5 text-[16px] text-white bg-[#A8370A] hover:bg-[#8F2E08]">{n.button}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
