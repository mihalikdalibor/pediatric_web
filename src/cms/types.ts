/** Typed content model — everything on the site that is editable via the CMS. */

export type DayKey =
  | "pondelok" | "utorok" | "streda" | "stvrtok" | "piatok" | "sobota" | "nedela";

export type HoursRow = {
  open: boolean;
  mFrom: string; mTo: string;   // dopoludnia
  lFrom: string; lTo: string;   // obed
  aFrom: string; aTo: string;   // popoludní
  note: string;                 // napr. "Poradňa"
};

export type Category = "Dôležité" | "Informácia" | "Novinka" | "Zmena";

export type Announcement = {
  id: number;
  title: string;
  text: string;
  category: Category;
  priority: number;          // vyššia = vyššie v zozname
  banner: boolean;           // zobraziť aj ako pás naprieč webom
  active: boolean;
  dateFrom: string | null;   // ISO yyyy-mm-dd
  dateTo: string | null;
};

export type Vacation = {
  active: boolean;
  from: string;              // ISO yyyy-mm-dd
  to: string;
  text: string;              // text pásu, napr. dôvod / zástup
};

/** Farby avatara. Iniciály sa použijú, keď člen nemá nahratú fotku. */
export type TeamTone = "brand" | "coral" | "sky" | "gold" | "violet" | "rose" | "teal" | "slate";

/** Míľnik v profile člena — obdobie je voľný text („1996“, „od 2006“, „dodnes“). */
export type TeamMilestone = { id: number; period: string; text: string };

/** Podrobný profil člena tímu pre stránku Kolektív. */
export type TeamProfile = {
  /** Vypnutý profil sa na webe neukáže — člen ostane len ako karta. */
  enabled: boolean;
  intro: string;
  /** Odseky oddelené prázdnym riadkom. Obyčajný text, žiadne HTML. */
  bio: string;
  milestones: TeamMilestone[];
  /** Väčší portrét pre profil. Prázdne = použije sa fotka z Náš tím. */
  photo?: string;
  photoX?: number;
  photoY?: number;
  photoZoom?: number;
};

export type TeamMember = {
  id: number;
  name: string;
  role: string;
  initials: string;
  tone: TeamTone;
  /** Adresa nahratej fotky (/media/…). Prázdne = zobrazia sa iniciály. */
  photo?: string;
  /** Výrez fotky v percentách — 50/50 je stred. Vyššie číslo posunie výrez nižšie/doprava. */
  photoX?: number;
  photoY?: number;
  /** Priblíženie, 1 = bez priblíženia. */
  photoZoom?: number;
  /** Profil na stránke Kolektív. Nepovinný — v starých zálohách chýba, vtedy je člen len karta. */
  profile?: TeamProfile;
};

export type Faq = { id: number; question: string; answer: string };

export type Service = {
  id: number;
  name: string;
  category: string;
  price: number;             // 0 = podľa dohody
  unit: string;
  description: string;
};

export type Article = {
  id: number;
  icon: string;              // názov ikony z Icon mapy
  title: string;
  perex: string;             // krátky súhrn na karte
  body: string;              // odseky oddelené prázdnym riadkom
};

export type CareArea = {
  icon: string;
  title: string;
  text: string;
  tone: "brand" | "coral" | "sky" | "gold";
};

/* ── Články ─────────────────────────────────────────────────────────────
 *
 * Rubriky sa dajú v administrácii pridávať a premenovávať, preto sa článok
 * na rubriku odkazuje ČÍSLOM, nie jej názvom. Po premenovaní tak nezostane
 * osirotený.
 */

export type BlogTone = "brand" | "coral" | "sky" | "gold" | "violet" | "rose" | "teal";

export type BlogCategory = {
  id: number;
  name: string;
  tone: BlogTone;
};

export type BlogPost = {
  id: number;
  /** Adresa článku: /clanky/<slug>. Odvodí sa z nadpisu, dá sa prepísať. */
  slug: string;
  title: string;
  /** Krátky súhrn na karte a pre vyhľadávače. */
  perex: string;
  categoryId: number;
  icon: string;
  /** Úvodná fotografia (/media/…). Bez nej sa použije farebný podklad rubriky. */
  cover?: string;
  coverX?: number;
  coverY?: number;
  author: string;
  /** Dátum uverejnenia, ISO RRRR-MM-DD. */
  date: string;
  /** Vyzdvihnutý článok — zobrazí sa hore vo väčšej karte. */
  featured: boolean;
  /** Nezverejnený článok vidí len administrácia. */
  published: boolean;
  /**
   * Telo článku ako HTML.
   *
   * Prechádza cez `sanitizujHtml()` PRI ZÁPISE aj PRI VYKRESLENÍ. Dvakrát
   * zámerne: obsah v content.json mohol vzniknúť aj inak než cez editor
   * (import zo súboru, obnovená záloha, ručná úprava).
   */
  body: string;
};

/**
 * Časti webu, ktoré sa dajú v administrácii vypnúť.
 *
 * Vypnutá časť zmizne z menu, z pätičky aj z adresy — nestačí skryť odkaz,
 * lebo adresu si ľudia posielajú a majú ju v záložkách.
 */
export type SekciaKluc = "blog" | "sluzby" | "poradenstvo" | "navody" | "onas" | "kolektiv" | "cennik" | "prvaNavsteva";

/** Sekcie úvodnej stránky, ktoré sa dajú vypnúť. Hero a Kontakt sa vypnúť nedajú. */
export type UvodKluc =
  | "dovera" | "oznamy" | "hodiny" | "oAmbulancii" | "starostlivost"
  | "galeria" | "tim" | "faq" | "poistovne" | "vyzva"
  | "vek" | "novi" | "prvaNavsteva" | "newsletter";

/** Fotka s výrezom. Prázdne `url` = zástupná plocha s ikonou. */
export type Fotka = { url: string; alt: string; x: number; y: number; zoom: number };

export type SiteContent = {
  version: number;

  clinic: {
    doctor: string;
    tagline: string;
    city: string;
    bookingUrl: string;
    phone: string;
    email: string;
    address1: string;
    address2: string;
    mapUrl: string;
    copyright: string;
    insurers: string[];
  };

  /** Prevádzkovateľ ambulancie — údaje, ktoré musia byť zverejnené. */
  company: {
    name: string;
    role: string;
    ico: string;
    dic: string;
    icDph: string;
    vatNote: string;
    street: string;
    city: string;
    supervisor: string;
  };

  hero: {
    badge: string;
    headingLead: string;
    headingHighlight: string;
    headingTail: string;
    subheading: string;
    cta1: string;
    cta2: string;
    trust: { icon: string; label: string }[];
    /** Fotka v bubline na úvode. Bez `url` sa ukáže prázdna bublina. */
    photo: Fotka;
  };

  trust: {
    eyebrow: string;
    heading: string;
    pillars: { icon: string; title: string; text: string }[];
  };

  about: {
    label: string;
    headingLead: string;
    headingHighlight: string;
    headingTail: string;
    p1: string;
    p2: string;
    stats: { number: string; label: string }[];
  };

  care: {
    label: string;
    heading: string;
    subheading: string;
    areas: CareArea[];
  };

  /** „Starostlivosť v každom veku“ — tri karty s fotkou. `points`: jeden bod na riadok. */
  ages: {
    heading: string;
    items: { icon: string; title: string; points: string; photo: Fotka }[];
  };

  /** „Prijímame nových pacientov“ — fotka a krátke pokyny. */
  newPatients: {
    heading: string;
    points: { strong: string; text: string }[];
    button: string;
    photo: Fotka;
  };

  /** Prvá návšteva — pás na úvode a samostatná stránka s krokmi. */
  firstVisit: {
    cardTitle: string;
    cardText: string;
    cardButton: string;
    title: string;
    intro: string;
    /** `points`: jeden bod na riadok. */
    steps: { icon: string; title: string; text: string; points: string }[];
    endTitle: string;
    endText: string;
  };

  /** Newsletter — zatiaľ len vzhľad, prihlasovanie sa zapojí neskôr. */
  newsletter: {
    heading: string;
    text: string;
    label: string;
    button: string;
    /** Čo sa ukáže po odoslaní, kým prihlasovanie nefunguje. */
    soon: string;
  };

  team: {
    heading: string;
    subheading: string;
    members: TeamMember[];
  };

  /** Stránka Kolektív — profily členov tímu. */
  kolektiv: {
    eyebrow: string;
    title: string;
    subtitle: string;
    /** Text odkazu z karty na úvode na profil. */
    moreLabel: string;
  };

  hours: Record<DayKey, HoursRow>;
  hoursInfo: string;

  /** Sekcia s ordinačnými hodinami — nadpisy a popisky tabuľky. */
  hoursSection: {
    label: string;
    heading: string;
    highlight: string;
    intro: string;
    weekendLabel: string;
    weekendValue: string;
  };

  /** Ilustrovaná prehliadka návštevy. */
  gallery: {
    enabled: boolean;
    label: string;
    heading: string;
    highlight: string;
    subheading: string;
    footnote: string;
    steps: {
      id: number;
      step: string;
      title: string;
      text: string;
      /** Nahratá fotka. Bez nej sa zobrazí kreslená scéna podľa poradia. */
      image?: string;
      imageX?: number;
      imageY?: number;
    }[];
  };

  /** Lišta so súhlasom s cookies a externým obsahom. */
  cookies: {
    enabled: boolean;
    title: string;
    text: string;
    acceptAll: string;
    rejectAll: string;
    settings: string;
    save: string;
    necessaryTitle: string;
    necessaryText: string;
    mapTitle: string;
    mapText: string;
    /** Text na zástupnej ploche mapy, kým návštevník nesúhlasí. */
    mapBlockedTitle: string;
    mapBlockedText: string;
    mapBlockedButton: string;
  };

  /** Režim údržby — web sa návštevníkom nahradí oznamom. */
  maintenance: {
    active: boolean;
    title: string;
    text: string;
    /** Zobraziť pod textom telefón a ordinačné hodiny. */
    showContact: boolean;
  };

  announcements: Announcement[];
  vacation: Vacation;

  faq: Faq[];
  services: Service[];
  servicesNote: string;

  contact: {
    heading: string;
    /** Kontaktný formulár — dá sa celý vypnúť aj preformulovať z CMS. */
    form: {
      enabled: boolean;
      heading: string;
      intro: string;
      /** Upozornenie nad formulárom — akútne stavy a zdravotné údaje. */
      warning: string;
      topics: string[];
      consent: string;
      submit: string;
      successTitle: string;
      successText: string;
      /** Automatické potvrdenie, ktoré príde odosielateľovi z no-reply@. */
      confirmSubject: string;
      confirmText: string;
    };
  };

  /** Nadpisy a krátke texty sekcií, ktoré nemajú vlastný blok. */
  texty: {
    oznamy: string;
    faq: string;
    poistovne: string;
    onasIntro: string;
    zasadyNadpis: string;
    zasady: { title: string; text: string }[];
    cennikIntro: string;
    cennikPoistovna: string;
    cennikPoistovnaText: string;
    ozvite: string;
  };

  pages: {
    sluzby: { enabled: boolean; title: string; intro: string; items: { icon: string; title: string; text: string }[] };
    poradenstvo: { enabled: boolean; title: string; intro: string; temyNadpis: string; temy: { title: string; text: string }[]; articles: Article[] };
    navody: { enabled: boolean; title: string; intro: string; articles: Article[] };
  };

  /** Zapnutie sekcií úvodu a stránok. Chýbajúci kľúč = zapnuté. Prehliadka, Služby,
      Poradenstvo, Návody a Články majú prepínač vo vlastnej sekcii (gallery, pages, blog). */
  sekcie: {
    uvod: Record<Exclude<UvodKluc, "galeria">, boolean>;
    stranky: { onas: boolean; kolektiv: boolean; cennik: boolean; prvaNavsteva: boolean };
  };

  /** Články — príznaky, postupy, tlačivá a návody písané lekárkou a sestrou. */
  blog: {
    enabled: boolean;
    title: string;
    intro: string;
    /** Text pod nadpisom, keď v rubrike nie je ani jeden článok. */
    emptyText: string;
    /** Upozornenie pod každým článkom — články nenahrádzajú vyšetrenie. */
    disclaimer: string;
    categories: BlogCategory[];
    posts: BlogPost[];
  };

  footer: { blurb: string };
};
