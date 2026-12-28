import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Check, UploadCloud, Settings, X, Loader2 } from "lucide-react";
import { useEdit } from "@/cms/edit";
import { useCms } from "@/cms/store";
import * as api from "@/cms/api";
import { cn } from "@/lib/utils";

/**
 * Plávajúca lišta pre prihláseného správcu.
 *
 * Zapne úpravy priamo na stránke a dovolí publikovať bez odchodu do
 * administrácie. Návštevník ju nikdy neuvidí — vykreslí sa len pri platnej
 * serverovej relácii.
 */
export function EditToolbar() {
  const { canEdit, editing, setEditing } = useEdit();
  const { content, hasDraft, resetLocal, markPublished } = useCms();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!canEdit) return null;

  const publish = async () => {
    setBusy(true);
    setMsg(null);
    const state = await api.publishState();
    const r = await api.publish({
      content,
      baseRevision: api.isOk(state) ? state.revision : undefined,
      note: "úprava priamo na stránke",
    });
    setBusy(false);
    if (api.isOk(r)) {
      // Najprv si zapamätáme publikované, až potom zahodíme draft —
      // opačne by stránka na okamih ukázala predvolený obsah.
      markPublished(content);
      resetLocal();
      setMsg({ ok: true, text: "Hotovo, zmeny sú na webe." });
    } else {
      setMsg({
        ok: false,
        text: r.code === "conflict"
          ? "Medzitým zverejnil zmeny niekto iný. Otvorte administráciu a rozhodnite sa."
          : r.error,
      });
    }
    window.setTimeout(() => setMsg(null), 5000);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 print:hidden">
      <AnimatePresence>
        {msg && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={cn(
              "mb-2 mx-auto w-max max-w-[90vw] text-[12.5px] font-semibold rounded-full px-4 py-2 shadow-card",
              msg.ok ? "bg-brand-600 text-white" : "bg-red-600 text-white",
            )}
          >
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-1.5 rounded-full bg-ink/95 backdrop-blur-md text-white shadow-hover px-2 py-2"
      >
        <button
          onClick={() => setEditing(!editing)}
          className={cn(
            "inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-[15px] font-bold transition-colors",
            editing ? "bg-brand-500 text-white" : "hover:bg-white/10",
          )}
        >
          {editing ? <Check size={15} /> : <Pencil size={15} />}
          {editing ? "Hotovo" : "Upraviť texty"}
        </button>

        {hasDraft && (
          <button
            onClick={() => void publish()}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-bold bg-coral hover:bg-coral-dark transition-colors disabled:opacity-60"
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
            {busy ? "Zverejňujem…" : "Zverejniť"}
          </button>
        )}

        <span className="w-px h-5 bg-white/15 mx-0.5" />

        <Link
          to="/admin"
          aria-label="Administrácia"
          className="w-9 h-9 rounded-full grid place-items-center hover:bg-white/10 transition-colors"
        >
          <Settings size={16} />
        </Link>
      </motion.div>

      {editing && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-center text-[14.5px] text-ink bg-white rounded-full px-3 py-1 w-max mx-auto shadow-soft"
        >
          Kliknite na text s čiarkovaným okrajom a prepíšte ho.
        </motion.p>
      )}
    </div>
  );
}

/** Malé „X“ na zatvorenie režimu úprav klávesou — pre úplnosť. */
export function EditEscapeHint() {
  const { editing, setEditing } = useEdit();
  if (!editing) return null;
  return (
    <button
      onClick={() => setEditing(false)}
      aria-label="Ukončiť úpravy"
      className="fixed top-[112px] right-6 z-40 w-10 h-10 rounded-full grid place-items-center bg-ink/90 text-white shadow-card hover:bg-ink transition"
    >
      <X size={17} />
    </button>
  );
}
