import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Phone, Mail, Clock, Eye, Settings } from "lucide-react";
import { Logo } from "@/components/decor/Logo";
import { MaintenanceScene } from "@/components/decor/MaintenanceScene";
import { FloatingMedical } from "@/components/decor/FloatingMedical";
import { useContent } from "@/cms/store";
import { authState, isOk } from "@/cms/api";
import { DAY_ORDER } from "@/data/content";

/**
 * Režim údržby.
 *
 * Návštevníkovi ukáže oznam namiesto webu. Prihlásený správca vidí web
 * normálne — aby sa dal po nasadení v pokoji prekliknúť — len s plávajúcim
 * štítkom, ktorý pripomína, že ostatní ho zatiaľ nevidia.
 *
 * Administrácia je dostupná vždy, inak by sa režim nedal vypnúť.
 */
export function MaintenanceGate({ children }: { children: ReactNode }) {
  const { maintenance, clinic, hours } = useContent();
  const { pathname } = useLocation();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (!maintenance?.active || isAdminRoute) return;
    let alive = true;
    authState().then((r) => {
      if (alive) setSignedIn(isOk(r) ? !!r.user : false);
    });
    return () => { alive = false; };
  }, [maintenance?.active, isAdminRoute]);

  if (!maintenance?.active || isAdminRoute) return <>{children}</>;

  // Kým nevieme, či ide o správcu, radšej nič neblikne.
  if (signedIn === null) {
    return <div className="min-h-screen bg-cream" aria-busy="true" />;
  }

  if (signedIn) {
    return (
      <>
        {children}
        <div className="fixed bottom-6 left-6 z-40 flex items-center gap-3 rounded-2xl bg-ink text-white shadow-hover px-4 py-3 max-w-[min(92vw,26rem)]">
          <Eye size={17} className="text-gold-light flex-shrink-0" />
          <p className="text-[12.5px] leading-snug">
            <strong className="font-heading font-extrabold">Režim údržby je zapnutý.</strong>{" "}
            Web vidíte len vy – návštevníkom sa zobrazí oznam.
          </p>
          <Link
            to="/admin"
            className="ml-auto flex-shrink-0 inline-flex items-center gap-1.5 text-[12px] font-bold text-gold-light hover:text-white transition"
          >
            <Settings size={13} /> Vypnúť
          </Link>
        </div>
      </>
    );
  }

  const openDays = DAY_ORDER.filter((d) => hours[d]?.open);
  const first = hours[openDays[0]];

  return (
    <main className="min-h-[100dvh] bg-cream aurora relative overflow-hidden grid place-items-center px-5 py-12">
      <FloatingMedical variant="onLight" density="sparse" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-2xl text-center"
      >
        <div className="flex items-center justify-center gap-3 mb-8">
          <Logo className="h-[44px] w-auto flex-shrink-0" />
          <span className="leading-tight text-left">
            <span className="block font-heading font-extrabold text-ink text-[15px]">{clinic.doctor}</span>
            <span className="block text-[11px] text-ink-muted font-medium">{clinic.tagline}</span>
          </span>
        </div>

        <div className="rounded-[32px] overflow-hidden border border-line shadow-card bg-white mb-8 animate-float-y">
          <MaintenanceScene />
        </div>

        <h1 className="font-heading font-black text-ink text-[clamp(1.7rem,5vw,2.6rem)] tracking-tight mb-4">
          {maintenance.title}
        </h1>
        {/* `whitespace-pre-line` drží zalomenie riadkov tak, ako ho doktorka
            napísala — rovnako ako serverová verzia oznamu. */}
        <p className="text-ink-light text-[16px] leading-relaxed max-w-lg mx-auto text-pretty whitespace-pre-line">
          {maintenance.text}
        </p>

        {maintenance.showContact && (
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn btn-brand px-6 py-3.5 text-[14.5px]">
              <Phone size={16} /> {clinic.phone}
            </a>
            <a href={`mailto:${clinic.email}`} className="btn btn-ghost px-6 py-3.5 text-[14.5px]">
              <Mail size={16} /> Napísať e-mail
            </a>
            {first && (
              <span className="inline-flex items-center gap-2 text-[13.5px] text-ink-muted font-semibold px-2">
                <Clock size={15} className="text-brand-600" />
                Po–Pia · {first.mFrom} – {first.aTo || first.mTo}
              </span>
            )}
          </div>
        )}
      </motion.div>
    </main>
  );
}
