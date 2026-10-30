import { Link } from "react-router-dom";
import { ArrowRight, Phone, Mail, CalendarCheck, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useContent } from "@/cms/store";

/**
 * Spoločný kontaktný pásik pod obsahom stránok pre rodičov.
 *
 * Zámerne pásik, nie ďalšia karta — stránky sú už poskladané z kariet a ďalšia
 * by v poradí zanikla. Tri farebné pruhy vedľa seba sa od zvyšku odlíšia samy.
 *
 * Každá cesta sedí inému človeku: kto chce odpoveď hneď volá, kto plánuje
 * návštevu sa objedná, kto sa pýta na niečo nesúrne napíše. Preto majú
 * rovnakú váhu a žiadna nie je „hlavná“.
 *
 * Farby podľa zadania: telefón zelená, objednanie modrá, formulár oranžová.
 * Pokoj → sýta farba pri prejdení myšou; text sa vtedy prepne na biely.
 */
const HELP_TONE = {
  telefon: { tint: "rgba(102,196,28,0.14)", full: "#66C41C", fg: "#3E7A11" },
  objednanie: { tint: "rgba(94,200,232,0.18)", full: "#2C90B5", fg: "#22708F" },
  formular: { tint: "rgba(249,115,22,0.13)", full: "#F97316", fg: "#C2540A" },
};

function HelpStripItem({
  icon: IconCmp,
  title,
  note,
  tone,
  href,
  to,
  external,
}: {
  icon: typeof Phone;
  title: string;
  note: string;
  tone: keyof typeof HELP_TONE;
  href?: string;
  to?: string;
  external?: boolean;
}) {
  const t = HELP_TONE[tone];

  const obsah = (
    <>
      {/* Sýta výplň sa prekrýva cez pokojnú — prechod krytia beží na GPU,
          na rozdiel od animovania samotnej farby pozadia. */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        style={{ background: t.full }}
      />
      <span className="relative w-12 h-12 rounded-2xl grid place-items-center flex-shrink-0 bg-white/75 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-white/25">
        <IconCmp
          size={21}
          className="transition-colors duration-300 group-hover:text-white group-focus-visible:text-white"
          style={{ color: t.fg }}
        />
      </span>
      <span className="relative min-w-0">
        <span className="block font-heading font-extrabold text-[16px] leading-tight text-ink transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">
          {title}
        </span>
        <span className="block text-[13.5px] leading-tight mt-1 text-ink-muted transition-colors duration-300 group-hover:text-white/85 group-focus-visible:text-white/85">
          {note}
        </span>
      </span>
      <span className="relative flex-shrink-0 text-ink-muted transition-all duration-300 group-hover:text-white group-hover:translate-x-1 group-focus-visible:text-white">
        {external ? <ExternalLink size={15} /> : <ArrowRight size={17} />}
      </span>
    </>
  );

  const cls =
    "group relative overflow-hidden flex items-center justify-center gap-4 min-h-[108px] px-6 py-5 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70 transition-colors";

  const style = { background: t.tint };

  return to ? (
    <Link to={to} className={cls} style={style}>
      {obsah}
    </Link>
  ) : (
    <a
      href={href}
      className={cls}
      style={style}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {obsah}
    </a>
  );
}

/**
 * Pásik ide zámerne cez celú šírku okna a sadá tesne na pätičku — nie je to
 * obsah stránky, ale spoločný záver. Tým je aj na všetkých stránkach rovnako
 * veľký; keď sedel v obsahovom stĺpci, na Službách bol širší (1100 px) než
 * na Poradenstve a Návodoch (768 px).
 *
 * Vykresliť ho treba AŽ ZA `</section>`, ako posledný prvok stránky. SiteShell
 * hneď za obsahom kreslí pätičku, takže na ňu takto nalícuje bez medzery.
 */
export function HelpStrip() {
  const { clinic } = useContent();
  return (
    // `direction="none"` — len prelínanie. Zvislý posun by pásik pri
    // vstupe odlepil od pätičky a bolo by to vidieť ako preskok.
    <Reveal direction="none" amount={0.35}>
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/60 border-t border-line">
        <HelpStripItem
          icon={Phone}
          title="Zavolajte nám"
          note={clinic.phone}
          tone="telefon"
          href={`tel:${clinic.phone.replace(/\s/g, "")}`}
        />
        <HelpStripItem
          icon={CalendarCheck}
          title="Objednajte sa"
          note="Online cez eCasenku"
          tone="objednanie"
          href={clinic.bookingUrl}
          external
        />
        <HelpStripItem
          icon={Mail}
          title="Kontaktujte nás"
          note="Cez formulár na webe"
          tone="formular"
          to="/#formular"
        />
      </div>
    </Reveal>
  );
}
