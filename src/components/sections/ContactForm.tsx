import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, CheckCircle2, AlertTriangle, Phone, Loader2 } from "lucide-react";
import { Turnstile, type TurnstileHandle } from "@/components/ui/Turnstile";
import { useContent } from "@/cms/store";
import { sendContact, authState, isOk } from "@/cms/api";
import { cn } from "@/lib/utils";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

type Fields = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  consent: boolean;
};

const EMPTY: Fields = { name: "", email: "", phone: "", topic: "", message: "", consent: false };

function Input({
  label,
  value,
  onChange,
  error,
  type = "text",
  required = false,
  hint,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  required?: boolean;
  hint?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type">) {
  return (
    <label className="block">
      <span className="block text-[12.5px] font-bold text-ink-light mb-1.5">
        {label}
        {required && <span className="text-coral ml-0.5">*</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={cn(
          "w-full rounded-xl border bg-white px-3.5 py-3 text-[14.5px] outline-none transition",
          "focus:ring-2 focus:ring-brand-400/30",
          error ? "border-red-300 focus:border-red-400" : "border-line focus:border-brand-400",
        )}
        {...rest}
      />
      {error ? (
        <span className="block text-[12px] text-red-600 mt-1.5">{error}</span>
      ) : hint ? (
        <span className="block text-[12px] text-ink-muted mt-1.5">{hint}</span>
      ) : null}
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

  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [siteKey, setSiteKey] = useState("");
  const [token, setToken] = useState("");
  const captcha = useRef<TurnstileHandle | null>(null);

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

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Uveďte prosím meno.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Uveďte platnú e-mailovú adresu.";
    if (f.phone.trim() && !/^[0-9+\s()/-]{6,}$/.test(f.phone.trim())) e.phone = "Číslo nevyzerá správne.";
    if (f.message.trim().length < 10) e.message = "Napíšte prosím aspoň pár viet.";
    if (!f.consent) e.consent = "Bez súhlasu správu odoslať nevieme.";
    setErrors(e);
    return Object.keys(e).length === 0;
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
      return;
    }

    setState("idle");
    captcha.current?.reset();
    setToken("");
    if (res.code === "validation" && res.fields) {
      setErrors(res.fields);
      return;
    }
    setFailure(res.error);
  };

  if (!form?.enabled) return null;

  return (
    <div className="relative rounded-[28px] bg-white border border-line shadow-card overflow-hidden">
      {/* Karta je biela a nepriehľadná, takže pozadie sekcie cez ňu nevidno —
          ikony preto dostane vlastné. */}
      <MedicalBackdrop seed={165} count={9} />
      <AnimatePresence mode="wait">
        {state === "sent" ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative p-8 sm:p-12 text-center"
          >
            <span className="mx-auto w-16 h-16 rounded-2xl grid place-items-center bg-brand-50 mb-5">
              <CheckCircle2 size={30} className="text-brand-600" />
            </span>
            <h3 className="font-heading font-extrabold text-ink text-xl mb-2">{form.successTitle}</h3>
            <p className="text-ink-light text-[15px] leading-relaxed max-w-md mx-auto text-pretty">
              {form.successText}
            </p>
            <a
              href={`tel:${clinic.phone.replace(/\s/g, "")}`}
              className="btn btn-ghost px-5 py-2.5 text-[13px] mt-6"
            >
              <Phone size={14} /> {clinic.phone}
            </a>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={submit}
            noValidate
            className="relative p-6 sm:p-8"
          >
            <div className="mb-6">
              <h3 className="font-heading font-extrabold text-ink text-[clamp(1.3rem,2.4vw,1.65rem)] tracking-tight">
                {form.heading}
              </h3>
              <p className="text-ink-light text-[14.5px] leading-relaxed mt-2 text-pretty">{form.intro}</p>
            </div>

            {/* Rovnaká červená ako pri Pohotovosti vyššie — obe hovoria to isté:
                toto nie je cesta pre akútny stav, vtedy sa volá. */}
            {form.warning && (
              <div
                className="flex items-start gap-3 rounded-2xl border px-4 py-3 mb-6"
                style={{ background: "rgba(254,242,242,0.8)", borderColor: "rgba(252,165,165,0.6)" }}
              >
                <span
                  className="w-8 h-8 rounded-xl grid place-items-center flex-shrink-0"
                  style={{ background: "rgba(239,68,68,0.12)" }}
                >
                  <AlertTriangle size={16} className="text-red-500" />
                </span>
                <p className="text-[13px] text-ink-light leading-relaxed self-center">{form.warning}</p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Meno a priezvisko" required value={f.name} onChange={set("name")}
                error={errors.name} autoComplete="name" />
              <Input label="E-mail" required type="email" value={f.email} onChange={set("email")}
                error={errors.email} autoComplete="email" />
              <Input label="Telefón" type="tel" value={f.phone} onChange={set("phone")}
                error={errors.phone} autoComplete="tel" hint="Nepovinné – ak chcete, zavoláme." />

              <label className="block">
                <span className="block text-[12.5px] font-bold text-ink-light mb-1.5">Téma</span>
                <select
                  value={f.topic}
                  onChange={(e) => set("topic")(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[14.5px] outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 transition"
                >
                  <option value="">Vyberte…</option>
                  {form.topics.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
            </div>

            <label className="block mt-4">
              <span className="block text-[12.5px] font-bold text-ink-light mb-1.5">
                Vaša správa<span className="text-coral ml-0.5">*</span>
              </span>
              <textarea
                value={f.message}
                onChange={(e) => set("message")(e.target.value)}
                rows={6}
                maxLength={4000}
                aria-invalid={!!errors.message}
                className={cn(
                  "w-full rounded-xl border bg-white px-3.5 py-3 text-[14.5px] outline-none transition resize-y",
                  "focus:ring-2 focus:ring-brand-400/30",
                  errors.message ? "border-red-300 focus:border-red-400" : "border-line focus:border-brand-400",
                )}
              />
              {errors.message && <span className="block text-[12px] text-red-600 mt-1.5">{errors.message}</span>}
            </label>

            {/* Honeypot — mimo obrazovky, pre čítačky skrytý. */}
            <div aria-hidden className="absolute left-[-9999px] top-auto w-px h-px overflow-hidden">
              <label>
                Nevypĺňajte
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                />
              </label>
            </div>

            <label className="flex items-start gap-3 mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={f.consent}
                onChange={(e) => set("consent")(e.target.checked)}
                className="mt-0.5 w-[18px] h-[18px] rounded border-line text-brand-600 focus:ring-brand-400/40 flex-shrink-0"
              />
              <span className={cn("text-[13px] leading-relaxed", errors.consent ? "text-red-600" : "text-ink-light")}>
                {form.consent}
              </span>
            </label>

            {siteKey && (
              <Turnstile siteKey={siteKey} action="kontakt" onToken={setToken} handleRef={captcha} className="mt-5" />
            )}

            {failure && (
              <p className="mt-5 flex items-start gap-2 text-[13px] text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-3 leading-relaxed">
                <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{failure}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 mt-6">
              <button
                type="submit"
                disabled={state === "sending"}
                className="btn btn-brand px-7 py-3.5 text-[14.5px] disabled:opacity-60 disabled:pointer-events-none"
              >
                {state === "sending"
                  ? <><Loader2 size={16} className="animate-spin" /> Odosielam…</>
                  : <><Send size={16} /> {form.submit}</>}
              </button>
              <span className="text-[12.5px] text-ink-muted">
                Alebo zavolajte na{" "}
                <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="font-bold text-brand-700 hover:underline">
                  {clinic.phone}
                </a>
              </span>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
