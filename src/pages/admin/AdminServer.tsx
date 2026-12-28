import type { SiteContent } from "@/cms/types";
import { useCallback, useEffect, useState } from "react";
import {
  UploadCloud, History, RotateCcw, Trash2, Check, AlertTriangle, ShieldCheck,
  KeyRound, UserPlus, Users, Copy, Clock, HardDriveDownload,
} from "lucide-react";
import { AdminCard, Field } from "./AdminUI";
import { useCms } from "@/cms/store";
import * as api from "@/cms/api";
import { isOk } from "@/cms/api";
import { cn } from "@/lib/utils";

/* ─── Pomôcky ─────────────────────────────────────────────────── */

function Note({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "mt-3 text-[14.5px] rounded-xl px-3.5 py-2.5 border leading-relaxed flex items-start gap-2",
        ok ? "text-brand-800 bg-brand-50 border-brand-200" : "text-red-600 bg-red-50 border-red-200",
      )}
    >
      {ok ? <Check size={14} className="mt-0.5 flex-shrink-0" /> : <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />}
      <span>{children}</span>
    </p>
  );
}

function when(iso: string | null | undefined): string {
  if (!iso) return "–";
  try {
    return new Date(iso).toLocaleString("sk-SK", {
      day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/* ─── Publikovanie ────────────────────────────────────────────── */

export function PublishCard({ onPublished }: { onPublished?: () => void }) {
  const { content, hasDraft, resetLocal, markPublished } = useCms();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [conflict, setConflict] = useState(false);
  const [state, setState] = useState<{ revision: string; publishedAt: string | null } | null>(null);

  const refresh = useCallback(async () => {
    const r = await api.publishState();
    if (isOk(r)) setState({ revision: r.revision, publishedAt: r.publishedAt });
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const doPublish = async (force = false) => {
    setBusy(true);
    setMsg(null);
    const r = await api.publish({
      content,
      baseRevision: state?.revision,
      note: note.trim(),
      force,
    });
    setBusy(false);

    if (isOk(r)) {
      setConflict(false);
      setNote("");
      // Draft je publikovaný — od teraz ho už netreba držať lokálne.
      // Poradie je dôležité: najprv si zapamätáme, čo sme práve poslali,
      // až potom zahodíme draft. Opačne by obrazovka na okamih ukázala
      // predvolený obsah a pôsobilo by to ako stratené zmeny.
      markPublished(content);
      resetLocal();
      await refresh();
      onPublished?.();
      /*
       * Keď je zapnutá údržba, ale značku na serveri sa nepodarilo zapísať,
       * clona nebeží — oznam by chytila až aplikácia v prehliadači a web by
       * na okamih preblikol. Radšej o tom povedať nahlas.
       */
      if (r.maintenance?.active && r.maintenance.guarded === false) {
        setMsg({
          ok: false,
          text:
            "Obsah je zverejnený, ale režim údržby sa nepodarilo zamknúť na serveri – "
            + "nedá sa zapísať do koreňa webu. Návštevník na okamih uvidí bežnú stránku. "
            + "Skontrolujte práva na zápis.",
        });
        return;
      }

      setMsg({
        ok: true,
        text: `Zmeny sú na webe. Uložená záloha, celkom ich držíme ${r.kept}${r.removed ? ` (najstaršia sa zmazala)` : ""}.`
          + (r.maintenance?.active ? " Režim údržby je zapnutý – návštevníci vidia oznam." : ""),
      });
      return;
    }

    if (r.code === "conflict") {
      setConflict(true);
      setMsg({ ok: false, text: r.error });
      return;
    }
    setMsg({ ok: false, text: r.error });
  };

  return (
    <AdminCard title="Zverejnenie zmien">
      <p className="text-[15px] text-ink-light leading-relaxed mb-4">
        Uložené úpravy zatiaľ vidíte <strong>len vy v tomto prehliadači</strong>. Zverejnením
        ich zapíšeme na server – od tej chvíle ich vidia všetci návštevníci. Pred zápisom
        sa automaticky uloží záloha, takže sa dá kedykoľvek vrátiť späť.
      </p>

      <div className="flex flex-wrap items-center gap-3 mb-4 text-[14.5px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={13} /> Naposledy zverejnené: <strong className="text-ink-light">{when(state?.publishedAt)}</strong>
        </span>
        {hasDraft && (
          <span className="inline-flex items-center gap-1.5 text-coral-dark font-bold">
            <AlertTriangle size={13} /> Máte zmeny, ktoré ešte nie sú na webe
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
        <Field
          label="Poznámka k zmene (nepovinné)"
          value={note}
          onChange={setNote}
          placeholder="napr. nové ordinačné hodiny od septembra"
        />
        <button
          onClick={() => void doPublish(false)}
          disabled={busy}
          className="btn btn-brand px-6 py-3 text-[15px] disabled:opacity-50 disabled:pointer-events-none"
        >
          <UploadCloud size={16} /> {busy ? "Zverejňujem…" : "Zverejniť na webe"}
        </button>
      </div>

      {conflict && (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
          <p className="text-[14.5px] text-amber-900 leading-relaxed mb-3">
            Odkedy ste začali upravovať, zverejnil zmeny niekto iný. Ak budete pokračovať,
            jeho zmeny prepíšete – v zálohách však zostanú.
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => void doPublish(true)} className="btn btn-coral px-4 py-2 text-[14.5px]">
              Prepísať a zverejniť
            </button>
            <button
              onClick={() => { setConflict(false); setMsg(null); void refresh(); }}
              className="btn btn-ghost px-4 py-2 text-[14.5px]"
            >
              Zrušiť
            </button>
          </div>
        </div>
      )}

      {msg && <Note ok={msg.ok}>{msg.text}</Note>}
    </AdminCard>
  );
}

/* ─── Zálohy ──────────────────────────────────────────────────── */

export function ZalohyTab() {
  const { markPublished, resetLocal } = useCms();
  const [items, setItems] = useState<api.Backup[]>([]);
  const [keep, setKeep] = useState(20);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await api.listBackups();
    setLoading(false);
    if (isOk(r)) {
      setItems(r.items);
      setKeep(r.keep);
    } else {
      setMsg({ ok: false, text: r.error });
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const restore = async (b: api.Backup) => {
    if (!window.confirm(
      `Naozaj vrátiť web do stavu z ${when(b.created)}?\n\n` +
      "Súčasná verzia zostane uložená v zálohách.",
    )) return;
    setBusy(b.file);
    const r = await api.restoreBackup(b.file);
    setBusy("");
    if (!isOk(r)) { setMsg({ ok: false, text: r.error }); return; }

    // Nech admin ukazuje to, čo je práve na webe.
    const p = await api.previewBackup(b.file);
    if (isOk(p)) { markPublished(p.content as SiteContent); resetLocal(); }
    setMsg({ ok: true, text: `Web je vrátený do stavu z ${when(b.created)}.` });
    await load();
  };

  const remove = async (b: api.Backup) => {
    if (!window.confirm(`Zmazať zálohu z ${when(b.created)}? Túto verziu už nebude možné obnoviť.`)) return;
    setBusy(b.file);
    const r = await api.deleteBackup(b.file);
    setBusy("");
    if (isOk(r)) { setItems(r.items); setMsg({ ok: true, text: "Záloha bola zmazaná." }); }
    else setMsg({ ok: false, text: r.error });
  };

  return (
    <div className="space-y-4">
      <AdminCard title="Ako zálohy fungujú">
        <p className="text-[15px] text-ink-light leading-relaxed">
          Pri každom zverejnení sa uloží kópia obsahu. Držíme posledných <strong>{keep}</strong>;
          keď pribudne ďalšia, najstaršia sa zmaže. Tlačidlom <em>Obnoviť</em> sa web okamžite
          vráti do vybraného stavu – a aktuálna verzia pritom zostane medzi zálohami,
          takže sa dá vrátiť aj tá.
        </p>
      </AdminCard>

      {msg && <div>{<Note ok={msg.ok}>{msg.text}</Note>}</div>}

      <AdminCard title={`Uložené verzie (${items.length})`} aside={
        <button onClick={() => void load()} className="btn btn-ghost px-3.5 py-2 text-[14.5px]">
          <History size={13} /> Obnoviť zoznam
        </button>
      }>
        {loading && <p className="text-[15px] text-ink-muted">Načítavam…</p>}

        {!loading && items.length === 0 && (
          <div className="text-center py-8">
            <HardDriveDownload size={28} className="mx-auto text-ink-muted/50 mb-3" />
            <p className="text-[15px] text-ink-muted">
              Zatiaľ tu nič nie je. Prvá záloha vznikne pri prvom zverejnení.
            </p>
          </div>
        )}

        <ul className="divide-y divide-line">
          {items.map((b, i) => (
            <li key={b.file} className="py-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="w-8 h-8 rounded-lg grid place-items-center flex-shrink-0 bg-brand-50 text-brand-700 font-heading font-black text-[14.5px] tabular-nums">
                {items.length - i}
              </span>
              <div className="flex-1 min-w-[200px]">
                <p className="text-[15px] font-bold text-ink">
                  {when(b.created)}
                  {i === 0 && (
                    <span className="ml-2 text-[13px] font-bold whitespace-nowrap text-white bg-[#24500B] px-2 py-0.5 rounded-full align-middle">
                      Na webe
                    </span>
                  )}
                </p>
                <p className="text-[14.5px] text-ink-muted">
                  {b.author}
                  {b.note ? ` · ${b.note}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void restore(b)}
                  disabled={busy === b.file || i === 0}
                  className="btn btn-ghost px-3.5 py-2 text-[14.5px] disabled:opacity-40 disabled:pointer-events-none"
                  title={i === 0 ? "Táto verzia je práve na webe" : "Vrátiť web do tohto stavu"}
                >
                  <RotateCcw size={13} /> Obnoviť
                </button>
                <button
                  onClick={() => void remove(b)}
                  disabled={busy === b.file}
                  aria-label="Zmazať zálohu"
                  className="w-9 h-9 rounded-lg grid place-items-center text-ink-muted hover:text-red-600 hover:bg-red-50 transition disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}

/* ─── Bezpečnosť ──────────────────────────────────────────────── */

export function BezpecnostTab({ me }: { me: string }) {
  const [pwdCur, setPwdCur] = useState("");
  const [pwdNew, setPwdNew] = useState("");
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [totpOn, setTotpOn] = useState<boolean | null>(null);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [code, setCode] = useState("");
  const [totpMsg, setTotpMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const [users, setUsers] = useState<api.AdminUser[]>([]);
  const [nu, setNu] = useState({ username: "", password: "", email: "", label: "" });
  const [userMsg, setUserMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const loadAll = useCallback(async () => {
    const s = await api.authState();
    if (isOk(s)) setTotpOn(s.totpEnabled);
    const u = await api.listUsers();
    if (isOk(u)) setUsers(u.users);
  }, []);

  useEffect(() => { void loadAll(); }, [loadAll]);

  const submitPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdNew.length < 10) {
      setPwdMsg({ ok: false, text: "Nové heslo musí mať aspoň 10 znakov." });
      return;
    }
    const r = await api.changePassword(pwdCur, pwdNew);
    setPwdMsg(isOk(r) ? { ok: true, text: "Heslo bolo zmenené." } : { ok: false, text: r.error });
    if (isOk(r)) { setPwdCur(""); setPwdNew(""); }
  };

  const startTotp = async () => {
    const r = await api.totpInit();
    if (isOk(r)) { setSetup({ secret: r.secret, uri: r.uri }); setTotpMsg(null); }
    else setTotpMsg({ ok: false, text: r.error });
  };

  const confirmTotp = async () => {
    const r = await api.totpEnable(code);
    if (isOk(r)) {
      setSetup(null);
      setCode("");
      setTotpMsg({ ok: true, text: "Dvojfázové overenie je zapnuté." });
      await loadAll();
    } else {
      setTotpMsg({ ok: false, text: r.error });
    }
  };

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await api.createUser(nu);
    if (isOk(r)) {
      setUserMsg({ ok: true, text: `Účet ${nu.username} bol vytvorený.` });
      setNu({ username: "", password: "", email: "", label: "" });
      await loadAll();
    } else {
      setUserMsg({ ok: false, text: r.error });
    }
  };

  return (
    <div className="space-y-4">
      <AdminCard title="Dvojfázové overenie">
        <p className="text-[15px] text-ink-light leading-relaxed mb-4">
          K heslu pribudne šesťmiestny kód z aplikácie v telefóne. Kód sa nikam neposiela –
          telefón si ho počíta sám z kľúča a z presného času, takže funguje aj bez internetu.
        </p>

        {totpOn === true && !setup && (
          <div className="inline-flex items-center gap-2 text-[14.5px] font-bold text-brand-800 bg-brand-50 border border-brand-200 rounded-xl px-4 py-2.5">
            <ShieldCheck size={15} /> Zapnuté pre účet {me}
          </div>
        )}

        {totpOn === false && !setup && (
          <button onClick={() => void startTotp()} className="btn btn-brand px-5 py-2.5 text-[14.5px]">
            <ShieldCheck size={15} /> Zapnúť dvojfázové overenie
          </button>
        )}

        {setup && (
          <div className="rounded-2xl border border-line bg-cream p-5 space-y-4">
            <div>
              <p className="text-[14.5px] font-bold text-ink-light mb-2">
                1 · Prepíšte kľúč do overovacej aplikácie
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="font-mono text-[15px] tracking-wider bg-white border border-line rounded-lg px-3 py-2 break-all">
                  {setup.secret}
                </code>
                <button
                  onClick={() => {
                    void navigator.clipboard?.writeText(setup.secret);
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  }}
                  className="btn btn-ghost px-3.5 py-2 text-[14.5px]"
                >
                  <Copy size={13} /> {copied ? "Skopírované" : "Kopírovať"}
                </button>
              </div>
              <p className="text-[14.5px] text-ink-muted mt-2 leading-relaxed">
                V telefóne otvorte Google/Microsoft Authenticator alebo 1Password →
                „Pridať účet" → „Zadať kľúč ručne". Na telefóne môžete namiesto toho
                otvoriť{" "}
                <a href={setup.uri} className="text-brand-700 underline font-semibold">tento odkaz</a>.
              </p>
              <p className="text-[14.5px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                Kľúč si odložte aj mimo telefónu. Pri jeho strate je to jediná cesta späť.
              </p>
            </div>

            <div>
              <p className="text-[14.5px] font-bold text-ink-light mb-2">
                2 · Opíšte kód, ktorý aplikácia zobrazí
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  placeholder="000000"
                  className="w-40 rounded-xl border border-line bg-white px-3.5 py-2.5 text-center text-[18px] font-heading font-black tracking-[0.3em] tabular-nums outline-none focus:border-brand-400"
                />
                <button
                  onClick={() => void confirmTotp()}
                  disabled={code.length < 6}
                  className="btn btn-brand px-5 py-2.5 text-[14.5px] disabled:opacity-50 disabled:pointer-events-none"
                >
                  Potvrdiť a zapnúť
                </button>
                <button onClick={() => { setSetup(null); setCode(""); }} className="btn btn-ghost px-4 py-2.5 text-[14.5px]">
                  Zrušiť
                </button>
              </div>
            </div>
          </div>
        )}

        {totpMsg && <Note ok={totpMsg.ok}>{totpMsg.text}</Note>}
      </AdminCard>

      <AdminCard title="Zmena hesla">
        <form onSubmit={submitPwd} className="grid sm:grid-cols-2 gap-3 items-end">
          <Field label="Súčasné heslo" type="password" value={pwdCur} onChange={setPwdCur} />
          <Field label="Nové heslo (min. 10 znakov)" type="password" value={pwdNew} onChange={setPwdNew} />
          <button type="submit" className="btn btn-ghost px-5 py-2.5 text-[14.5px] sm:col-span-2 justify-self-start">
            <KeyRound size={15} /> Zmeniť heslo
          </button>
        </form>
        {pwdMsg && <Note ok={pwdMsg.ok}>{pwdMsg.text}</Note>}
      </AdminCard>

      <AdminCard title={`Účty (${users.length})`}>
        <ul className="divide-y divide-line mb-5">
          {users.map((u) => (
            <li key={u.username} className="py-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Users size={15} className="text-ink-muted flex-shrink-0" />
              <span className="font-bold text-[15px] text-ink">{u.username}</span>
              {u.username === me && (
                <span className="text-[13px] font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                  vy
                </span>
              )}
              {u.totp && <ShieldCheck size={14} className="text-brand-600" aria-label="2FA zapnuté" />}
              <span className="text-[14.5px] text-ink-muted">{u.email}</span>
              <span className="ml-auto text-[14.5px] text-ink-muted">
                naposledy {when(u.lastLogin)}
              </span>
              {u.username !== me && (
                <button
                  onClick={async () => {
                    if (!window.confirm(`Zmazať účet ${u.username}?`)) return;
                    const r = await api.deleteUser(u.username);
                    if (isOk(r)) await loadAll();
                    else setUserMsg({ ok: false, text: r.error });
                  }}
                  aria-label={`Zmazať účet ${u.username}`}
                  className="w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-red-600 hover:bg-red-50 transition"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>

        <form onSubmit={addUser} className="grid sm:grid-cols-2 gap-3 items-end border-t border-line pt-5">
          <Field label="Prihlasovacie meno" value={nu.username} onChange={(v) => setNu({ ...nu, username: v })} />
          <Field label="Heslo (min. 10 znakov)" type="password" value={nu.password} onChange={(v) => setNu({ ...nu, password: v })} />
          <Field label="E-mail (upozornenia na prihlásenie)" value={nu.email} onChange={(v) => setNu({ ...nu, email: v })} />
          <Field label="Popis (napr. „Sestrička“)" value={nu.label} onChange={(v) => setNu({ ...nu, label: v })} />
          <button type="submit" className="btn btn-ghost px-5 py-2.5 text-[14.5px] sm:col-span-2 justify-self-start">
            <UserPlus size={15} /> Pridať účet
          </button>
        </form>
        {userMsg && <Note ok={userMsg.ok}>{userMsg.text}</Note>}
        <p className="text-[14.5px] text-ink-light leading-relaxed mt-4">
          Nový účet zatiaľ nemá dvojfázové overenie – po prvom prihlásení si ho
          nech zapne v tejto sekcii.
        </p>
      </AdminCard>
    </div>
  );
}
