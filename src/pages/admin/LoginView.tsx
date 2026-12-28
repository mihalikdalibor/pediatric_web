import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, ShieldCheck, ServerOff, User } from "lucide-react";
import { Logo } from "@/components/decor/Logo";
import { Turnstile, type TurnstileHandle } from "@/components/ui/Turnstile";
import { authState, login, isOk } from "@/cms/api";
import { cn } from "@/lib/utils";

/**
 * Prihlásenie do administrácie.
 *
 * Overuje SERVER — meno, heslo (bcrypt), kód z overovacej aplikácie
 * a Turnstile. V prehliadači nezostáva nič, čím by sa dalo prihlásenie
 * obísť; relácia je v httpOnly cookie.
 */
export function LoginView({ onSuccess }: { onSuccess: (user: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [totp, setTotp] = useState("");
  const [needTotp, setNeedTotp] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [siteKey, setSiteKey] = useState("");
  const [token, setToken] = useState("");
  const captcha = useRef<TurnstileHandle | null>(null);
  const totpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    authState().then((r) => {
      if (!alive) return;
      if (isOk(r)) {
        setSiteKey(r.turnstileKey);
        if (r.user) onSuccess(r.user);
      } else if (r.code === "offline") {
        setOffline(true);
      }
    });
    return () => { alive = false; };
  }, [onSuccess]);

  useEffect(() => {
    if (needTotp) totpRef.current?.focus();
  }, [needTotp]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    const res = await login({ username, password, totp, turnstile: token });
    setBusy(false);

    if (isOk(res)) {
      onSuccess(res.user);
      return;
    }

    // Widget je jednorazový — po neúspechu ho treba obnoviť.
    captcha.current?.reset();
    setToken("");

    if (res.code === "totp_required") {
      setNeedTotp(true);
      setError("");
      return;
    }
    if (res.code === "totp_bad") {
      setNeedTotp(true);
      setTotp("");
      setError("Kód z aplikácie nesedí. Skontrolujte, či má telefón správny čas.");
      return;
    }
    if (res.code === "offline") setOffline(true);
    setError(res.error);
  };

  if (offline) {
    return (
      <div className="min-h-screen grid place-items-center bg-cream aurora px-5">
        <div className="w-full max-w-md rounded-3xl bg-white border border-line shadow-hover p-8 text-center">
          <span className="mx-auto w-14 h-14 rounded-2xl grid place-items-center bg-amber-50 mb-4">
            <ServerOff size={24} className="text-amber-600" />
          </span>
          <h1 className="font-heading font-extrabold text-ink text-lg mb-2">Server nie je dostupný</h1>
          <p className="text-[15px] text-ink-light leading-relaxed">
            Administrácia potrebuje serverovú časť (PHP). Ak web práve vyvíjate,
            spustite ju príkazom{" "}
            <code className="bg-cream px-1.5 py-0.5 rounded">npm run dev:api</code>.
            Na hostingu skontrolujte, že je nahratý priečinok{" "}
            <code className="bg-cream px-1.5 py-0.5 rounded">api/</code> a existuje konfigurácia.
          </p>
          <Link to="/" className="btn btn-ghost px-5 py-2.5 text-[14.5px] mt-6">← Späť na web</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid place-items-center bg-cream aurora px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="rounded-3xl bg-white border border-line shadow-hover p-8">
          <div className="flex flex-col items-center text-center mb-7">
            <Logo className="h-[52px] w-auto flex-shrink-0" />
            <h1 className="font-heading font-extrabold text-ink text-xl mt-4">Administrácia obsahu</h1>
            <p className="text-ink-muted text-[14.5px] mt-1">Detská ambulancia · Topoľčany</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="block text-[14.5px] font-bold text-ink-light mb-1.5">Prihlasovacie meno</span>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  autoComplete="username"
                  disabled={needTotp}
                  className="w-full rounded-xl border border-line bg-white pl-10 pr-3.5 py-3 text-[16px] focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none transition disabled:bg-cream disabled:text-ink-muted"
                />
              </div>
            </label>

            <label className="block">
              <span className="block text-[14.5px] font-bold text-ink-light mb-1.5">Heslo</span>
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={needTotp}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-3 pr-11 text-[16px] focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none transition disabled:bg-cream disabled:text-ink-muted"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Skryť heslo" : "Zobraziť heslo"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-ink transition"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {needTotp && (
              <motion.label
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="block overflow-hidden"
              >
                <span className="flex items-center gap-1.5 text-[14.5px] font-bold text-ink-light mb-1.5">
                  <ShieldCheck size={13} className="text-brand-600" />
                  Kód z overovacej aplikácie
                </span>
                <input
                  ref={totpRef}
                  value={totp}
                  onChange={(e) => setTotp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-center text-[20px] font-heading font-black tracking-[0.4em] tabular-nums focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none transition"
                />
                <span className="block text-[13.5px] text-ink-light mt-1.5 leading-relaxed">
                  Šesť číslic z aplikácie v telefóne. Menia sa každých 30 sekúnd.
                </span>
              </motion.label>
            )}

            {siteKey && (
              <Turnstile siteKey={siteKey} action="prihlasenie" onToken={setToken} handleRef={captcha} className="flex justify-center" />
            )}

            {error && (
              <p className="text-[14.5px] text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !username || !password || (needTotp && totp.length < 6)}
              className={cn(
                "btn btn-brand w-full py-3 text-sm",
                "disabled:opacity-50 disabled:pointer-events-none",
              )}
            >
              <Lock size={15} /> {busy ? "Prihlasujem…" : "Prihlásiť sa"}
            </button>
          </form>

          <Link to="/" className="block text-center text-[14.5px] text-ink-muted hover:text-brand-700 transition mt-6">
            ← Späť na web
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
