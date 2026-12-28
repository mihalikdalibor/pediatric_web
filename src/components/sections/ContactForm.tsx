import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { Turnstile, type TurnstileHandle } from "@/components/ui/Turnstile";
import { useContent } from "@/cms/store";
import { sendContact, authState, isOk } from "@/cms/api";
import { cn } from "@/lib/utils";

type Fields = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  consent: boolean;
};

const EMPTY: Fields = { name: "", email: "", phone: "", topic: "", message: "", consent: false };

/** Poradie polí na obrazovke — podľa neho sa po chybe nastaví kurzor na prvé chybné. */
const PORADIE = ["name", "email", "phone", "message", "consent"] as const;

const pole = (chyba?: string) => cn(
  "w-full rounded-[1.25rem] border-2 bg-[#F6F8EF] px-5 text-[17px] text-ink outline-none transition-colors",
  "focus:bg-white focus:border-[#38700F]",
  chyba ? "border-[#B42318]" : "border-ink/25 hover:border-ink/50",
);

function Popis({ children, nepovinne }: { children: string; nepovinne?: boolean }) {
  return (
    <span className="block mb-2 font-bold text-ink text-[16px]">
      {children}{nepovinne && <span className="font-normal text-ink-light"> (nepovinné)</span>}
    </span>
  );
}

const Chyba = ({ id, text }: { id: string; text?: string }) =>
  text ? <span id={id} className="block mt-2 text-[15px] font-semibold text-[#B42318]">{text}</span> : null;

function Input({ meno, label, value, onChange, error, nepovinne, ...rest }: {
  meno: string; label: string; value: string; onChange: (v: string) => void; error?: string; nepovinne?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label className="block">
      <Popis nepovinne={nepovinne}>{label}</Popis>
      <input
        id={`f-${meno}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={!nepovinne}
        aria-invalid={!!error}
        aria-describedby={error ? `f-${meno}-chyba` : undefined}
        className={cn(pole(error), "h-[58px]")}
        {...rest}
      />
      <Chyba id={`f-${meno}-chyba`} text={error} />
    </label>
  );
}

/**
 * Kontaktný formulár.
 *
 * Zámerne jednoduchý a informačný — nie je to kanál na zdravotné údaje ani
 * na akútne stavy, a text nad ním to aj hovorí. Odosielanie beží cez server
 * (SMTP), aby sa e-mailová adresa ambulancie nedostala botom do rúk.
 */
export function ContactForm() {
  const { contact, clinic } = useContent();
  const form = contact.form;
  // Prázdne riadky z administrácie sa na webe nesmú ukázať ako prázdne tlačidlo.
  const temy = form.topics.map((t) => t.trim()).filter(Boolean);

  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [siteKey, setSiteKey] = useState("");
  const [token, setToken] = useState("");
  const captcha = useRef<TurnstileHandle | null>(null);

  const hotovo = useRef<HTMLHeadingElement>(null);

  // Pasca na botov — pole je pre človeka neviditeľné, bot ho vyplní.
  const [honey, setHoney] = useState("");
  // Čas otvorenia formulára; odoslanie za zlomok sekundy je strojové.
  const openedAt = useRef(Date.now());

  useEffect(() => {
    let alive = true;
    authState().then((r) => {
      if (alive && isOk(r)) setSiteKey(r.turnstileKey);
    });
    return () => { alive = false; };
  }, []);

  const set = (k: keyof Fields) => (v: string | boolean) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => (p[k] ? { ...p, [k]: "" } : p));
  };

  /** Zobrazí chyby a presunie kurzor na prvé chybné pole. Vráti true, keď žiadna nie je. */
  const ukazChyby = (e: Record<string, string>): boolean => {
    setErrors(e);
    const prve = PORADIE.find((k) => e[k]);
    if (prve) document.getElementById(`f-${prve}`)?.focus();
    return !Object.keys(e).length;
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Uveďte prosím meno.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Uveďte platnú e-mailovú adresu.";
    if (f.phone.trim() && !/^[0-9+\s()/-]{6,}$/.test(f.phone.trim())) e.phone = "Číslo nevyzerá správne.";
    if (f.message.trim().length < 10) e.message = "Napíšte nám prosím, s čím vám máme pomôcť.";
    if (!f.consent) e.consent = "Bez súhlasu správu odoslať nevieme.";
    return ukazChyby(e);
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFailure("");
    if (!validate()) return;

    setState("sending");
    const res = await sendContact({
      ...f,
      name: f.name.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      message: f.message.trim(),
      website: honey,
      elapsed: Math.round((Date.now() - openedAt.current) / 1000),
      turnstile: token,
    });

    if (isOk(res)) {
      setState("sent");
      window.setTimeout(() => hotovo.current?.focus(), 50);
      return;
    }

    setState("idle");
    captcha.current?.reset();
    setToken("");
    if (res.code === "validation" && res.fields) {
      ukazChyby(res.fields);
      return;
    }
    setFailure(res.error);
  };

  if (!form?.enabled) return null;

  const karta = "relative rounded-[2.25rem] lg:rounded-[3.25rem] bg-white px-5 py-7 sm:p-10 lg:p-12";
  const telefon = `tel:${clinic.phone.replace(/\s/g, "")}`;

  if (state === "sent") {
    return (
      <div className={cn(karta, "text-center py-14 lg:py-20")}>
        <h3 ref={hotovo} tabIndex={-1} className="font-heading font-black text-ink text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.04] tracking-[-0.025em] outline-none">{form.successTitle}</h3>
        <p className="mt-4 mx-auto max-w-[42ch] text-ink text-[18px] leading-relaxed text-pretty">{form.successText}</p>
        <button type="button" onClick={() => { setF(EMPTY); setToken(""); openedAt.current = Date.now(); setState("idle"); }} className="mt-7 font-bold text-[16px] text-[#38700F] underline underline-offset-4 decoration-2 hover:no-underline">
          Napísať ďalšiu správu
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={karta}>
      {temy.length > 0 && (
        <fieldset>
          <legend className="mb-3 font-bold text-ink text-[16px]">Čo potrebujete?</legend>
          <div className="flex flex-wrap gap-2.5">
            {temy.map((t) => (
              <label key={t} className="cursor-pointer">
                <input type="radio" name="tema" value={t} checked={f.topic === t} onChange={() => set("topic")(t)} className="peer sr-only" />
                <span className="flex items-center min-h-[48px] rounded-full px-5 text-[16px] font-semibold text-ink border-2 border-ink/25 bg-[#F6F8EF] transition-colors hover:border-ink/50 peer-checked:border-[#24500B] peer-checked:bg-[#24500B] peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-[#38700F]/40">{t}</span>
              </label>
            ))}
          </div>
          {/objedn/i.test(f.topic) && (
            <p className="mt-4 rounded-[1.25rem] bg-[#FFF1CC] px-5 py-4 text-ink text-[16px] leading-relaxed">
              Voľný termín si rýchlejšie vyberiete sami.{" "}
              <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 decoration-2 hover:no-underline">Objednať sa cez eCasenku</a>
            </p>
          )}
        </fieldset>
      )}

      <div className="mt-7 grid sm:grid-cols-2 gap-x-5 gap-y-5">
        <div className="sm:col-span-2">
          <Input meno="name" label="Meno a priezvisko" value={f.name} onChange={set("name")} error={errors.name} autoComplete="name" />
        </div>
        <Input meno="email" label="E-mail" type="email" inputMode="email" value={f.email} onChange={set("email")} error={errors.email} autoComplete="email" />
        <Input meno="phone" label="Telefón" nepovinne type="tel" value={f.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" />
      </div>

      <label className="block mt-5">
        <Popis>Vaša správa</Popis>
        <textarea
          id="f-message"
          value={f.message}
          onChange={(e) => set("message")(e.target.value)}
          rows={5}
          maxLength={4000}
          required
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "f-message-chyba" : undefined}
          className={cn(pole(errors.message), "py-4 leading-relaxed resize-y min-h-[150px]")}
        />
        <Chyba id="f-message-chyba" text={errors.message} />
      </label>

      {/* Honeypot — mimo obrazovky, pre čítačky skrytý. */}
      <div aria-hidden className="absolute left-[-9999px] top-auto w-px h-px overflow-hidden">
        <label>
          Nevypĺňajte
          <input tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
        </label>
      </div>

      <label className="mt-6 flex items-start gap-3.5 cursor-pointer">
        <input
          id="f-consent"
          type="checkbox"
          checked={f.consent}
          onChange={(e) => set("consent")(e.target.checked)}
          aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? "f-consent-chyba" : undefined}
          className="mt-0.5 w-6 h-6 flex-shrink-0 accent-[#24500B]"
        />
        <span className="text-ink text-[16px] leading-relaxed">
          {form.consent}
          <Chyba id="f-consent-chyba" text={errors.consent} />
        </span>
      </label>

      {siteKey && <Turnstile siteKey={siteKey} action="kontakt" onToken={setToken} handleRef={captcha} className="mt-6" />}

      <div aria-live="assertive">
        {failure && (
          <p className="mt-6 rounded-[1.25rem] bg-[#FDECEA] px-5 py-4 text-[#8F1A10] text-[16px] leading-relaxed">
            {failure} <a href={telefon} className="font-bold whitespace-nowrap underline underline-offset-4">{clinic.phone}</a>
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={state === "sending"}
        className="btn mt-7 w-full sm:w-auto px-10 h-[62px] text-[18px] text-white bg-[#B93A0C] hover:bg-[#A0320A] disabled:opacity-60 disabled:pointer-events-none"
      >
        {state === "sending" ? <><Loader2 size={20} className="animate-spin" aria-hidden /> Odosielam…</> : <>{form.submit} <ArrowRight size={19} aria-hidden /></>}
      </button>
    </form>
  );
}
