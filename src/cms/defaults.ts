import type { SiteContent } from "./types";

/**
 * Predvolený obsah webu — načíta sa, keď neexistuje publikovaný content.json
 * ani lokálne úpravy z CMS. Všetky fakty pochádzajú z pôvodného webu;
 * žiadne medicínske tvrdenia neboli vymyslené.
 */
export const DEFAULT_CONTENT: SiteContent = {
  version: 2,

  clinic: {
    doctor: "MUDr. Patrícia Mihalíková",
    tagline: "Všeobecná ambulancia pre deti a dorast",
    city: "Topoľčany",
    bookingUrl:
      "https://www.ecasenka.sk/ordinacia/pelikaninvestsro-mudrpatriciamihalikova",
    phone: "0918 985 289",
    email: "ambulancia@mudrmihalikova.sk",
    address1: "Pribinova 4727/1A",
    address2: "955 01 Topoľčany",
    /*
     * Bodka je zadaná SÚRADNICAMI, nie adresou — zámerne.
     *
     * Google si adresu „Pribinova 4727/1A“ geokóduje o 38 m vedľa, na druhú
     * stranu Obchodnej. Súradnice 48.5595187, 18.1764293 sú tie, ktoré Google
     * Maps sám vracia pri hľadaní ambulancie podľa mena lekárky, a OpenStreetMap
     * má budovu s číslom 4727/1A 16 m od nich — čiže tá istá budova.
     * Adresa /1A je správna, chybu má mapový podklad.
     *
     * Text v zátvorke je menovka bodky.
     */
    mapUrl:
      "https://maps.google.com/maps?q=48.5595187,18.1764293(MUDr.%20Patr%C3%ADcia%20Mihal%C3%ADkov%C3%A1%20%E2%80%93%20deti%20a%20dorast)&z=18&hl=sk&output=embed",
    // {rok} sa nahradí aktuálnym rokom, aby pätička nezostarla.
    copyright: "© {rok} MUDr. Patrícia Mihalíková · Všetky práva vyhradené",
    insurers: ["VšZP", "Dôvera", "Union"],
  },

  company: {
    name: "Pelikán Invest, s.r.o.",
    role: "Držiteľ povolenia na prevádzkovanie ambulancie",
    ico: "47594586",
    dic: "2023999945",
    icDph: "SK2023999945",
    vatNote: "podľa § 4, platiteľ DPH od 23. 11. 2015",
    street: "Pribinova 4727/1A",
    city: "955 01 Topoľčany",
    supervisor: "Úrad pre dohľad nad zdravotnou starostlivosťou a Nitriansky samosprávny kraj",
  },

  hero: {
    badge: "Detská ambulancia · Topoľčany",
    headingLead: "Staráme sa o",
    headingHighlight: "zdravie",
    headingTail: "vašich detí",
    subheading:
      "Všeobecná ambulancia pre deti a dorast v Topoľčanoch. Prevencia, očkovanie a liečba od narodenia až po dospelosť.",
    cta1: "Objednať sa online",
    cta2: "Kontakt",
    trust: [
      { icon: "award", label: "Od roku 2006 v Topoľčanoch" },
      { icon: "star", label: "VšZP · Dôvera · Union" },
      { icon: "stethoscope", label: "Dve atestácie z pediatrie" },
    ],
    photo: { url: "", alt: "Detská ambulancia MUDr. Patrície Mihalíkovej", x: 50, y: 50, zoom: 1 },
  },

  trust: {
    eyebrow: "Prečo k nám",
    heading: "Čo od nás môžete čakať",
    pillars: [
      {
        icon: "shieldCheck",
        title: "Skúsená lekárka",
        text: "Dve atestácie z pediatrie a prax na detskom aj novorodeneckom oddelení.",
      },
      {
        icon: "heartHandshake",
        title: "Čas na otázky",
        text: "Čo bude nasledovať, vysvetlíme pri prehliadke aj v popoludňajšej poradni.",
      },
      {
        icon: "star",
        title: "Všetky tri poisťovne",
        text: "Máme zmluvy so VšZP, Dôverou aj Unionom.",
      },
      {
        icon: "stethoscope",
        title: "Dôraz na prevenciu",
        text: "Preventívne prehliadky a sledovanie zdravého vývoja vášho dieťaťa.",
      },
    ],
  },

  about: {
    label: "O ambulancii",
    headingLead: "Detská ambulancia",
    headingHighlight: "v Topoľčanoch",
    headingTail: "od roku 2006",
    p1: "Ambulancia MUDr. Patrície Mihalíkovej v Topoľčanoch sa stará o deti a dorast od narodenia až po dospelosť: preventívne prehliadky, očkovanie, liečba akútnych ochorení aj potvrdenia pre školu a šport.",
    p2: "Doktorka Mihalíková tu ordinuje od roku 2006 a raz týždenne pôsobí aj na detskom a novorodeneckom oddelení.",
    stats: [
      { number: "15+", label: "rokov skúseností" },
      { number: "2540", label: "spokojných pacientov" },
    ],
  },

  /* Texty nových sekcií sú NÁVRH — pred zverejnením ich má skontrolovať lekárka. */
  ages: {
    heading: "Starostlivosť v každom veku",
    items: [
      {
        icon: "baby",
        title: "Novorodenci a dojčatá",
        points: "Prvé prehliadky po príchode z pôrodnice\nSledovanie rastu a vývinu\nRady ku kojeniu, výžive a spánku",
        photo: { url: "", alt: "Vyšetrenie dojčaťa v ambulancii", x: 50, y: 50, zoom: 1 },
      },
      {
        icon: "smile",
        title: "Škôlkari a školáci",
        points: "Preventívne prehliadky podľa veku\nOčkovanie so záznamom do preukazu\nPotvrdenia do školy, na tábor a šport",
        photo: { url: "", alt: "Dieťa s rodičom na prehliadke", x: 50, y: 50, zoom: 1 },
      },
      {
        icon: "heartPulse",
        title: "Dospievajúci",
        points: "Preventívne prehliadky dorastu\nPotvrdenie na vodičský preukaz\nČas na otázky o zdraví a dospievaní",
        photo: { url: "", alt: "Rozhovor lekárky s dospievajúcim", x: 50, y: 50, zoom: 1 },
      },
    ],
  },

  newPatients: {
    heading: "Prijímame nových pacientov",
    points: [
      { strong: "Zavolajte nám", text: "a dohodneme si termín prvej návštevy." },
      { strong: "Prineste zdravotný a očkovací preukaz", text: "dieťaťa." },
      { strong: "Kartičku poistenca", text: "majte so sebou pri každej návšteve." },
    ],
    button: "Zavolať do ambulancie",
    photo: { url: "", alt: "Lekárka a sestra s malým pacientom", x: 50, y: 50, zoom: 1 },
  },

  firstVisit: {
    cardTitle: "Idete k nám prvýkrát?",
    cardText: "Pripravili sme krátky návod, čo si priniesť a ako návšteva prebieha.",
    cardButton: "Viac informácií",
    title: "Prvá návšteva",
    intro: "Nastúpte si. Prevedieme vás prvou návštevou zastávku po zastávke, aby vás ani dieťa nič neprekvapilo.",
    steps: [
      {
        icon: "phone",
        title: "Ozvite sa nám",
        text: "Zavolajte alebo napíšte do ambulancie. Povieme vám, kedy máme voľno, a dohodneme termín, ktorý vyhovuje vám aj dieťaťu.",
        points: "Meno a vek dieťaťa\nZdravotná poisťovňa\nČi prechádzate od iného lekára",
      },
      {
        icon: "clipboardCheck",
        title: "Pripravte si doklady",
        text: "Doklady si nachystajte deň vopred, ráno potom netreba nič hľadať.",
        points: "Kartička poistenca dieťaťa\nZdravotný a očkovací preukaz\nPri novorodencovi prepúšťacia správa z pôrodnice\nZoznam liekov, ktoré dieťa užíva",
      },
      {
        icon: "hospital",
        title: "Príchod do ambulancie",
        text: "Príďte o pár minút skôr. Sestrička si vás zapíše a dieťa má čas rozkukať sa a zvyknúť si na nové prostredie.",
        points: "Pribaľte obľúbenú hračku alebo knižku\nAk má dieťa horúčku alebo vyrážku, zavolajte nám ešte pred príchodom",
      },
      {
        icon: "stethoscope",
        title: "Prvá prehliadka",
        text: "Dieťa odvážime, odmeriame a vyšetríme. Popri tom sa porozprávame o tom, čo už má za sebou a čo vás zaujíma.",
        points: "Otázky si pokojne napíšte vopred\nDieťa môže sedieť u vás na rukách",
      },
      {
        icon: "calendarCheck",
        title: "Čo bude ďalej",
        text: "Spolu podpíšeme dohodu o poskytovaní zdravotnej starostlivosti a povieme si, kedy sa uvidíme nabudúce.",
        points: "Termín najbližšej preventívnej prehliadky\nPrehľad očkovaní\nAko si vybaviť recept alebo potvrdenie",
      },
    ],
    endTitle: "Konečná! Tešíme sa na vás",
    endText: "Ak vám niečo nie je jasné, zavolajte. Radšej odpovieme na desať otázok vopred, ako keby ste mali prísť v strese.",
  },

  newsletter: {
    heading: "Novinky z ambulancie do e-mailu",
    text: "Zmeny hodín, dovolenky a sezónne pripomienky, napríklad očkovanie proti chrípke.",
    label: "E-mailová adresa",
    button: "Odoberať",
    soon: "Ďakujeme za záujem. Odber noviniek práve pripravujeme, vašu adresu sme zatiaľ neuložili.",
  },

  care: {
    label: "Naša starostlivosť",
    heading: "S čím k nám môžete prísť",
    subheading:
      "Od preventívnych prehliadok po očkovanie a potvrdenia.",
    areas: [
      {
        icon: "baby",
        title: "Preventívne prehliadky",
        text: "Pravidelné kontroly rastu a vývoja podľa veku dieťaťa s individuálnym prístupom.",
        tone: "brand",
      },
      {
        icon: "syringe",
        title: "Očkovanie",
        text: "Povinné očkovanie aj očkovanie na vlastnú žiadosť so záznamom do očkovacieho preukazu.",
        tone: "coral",
      },
      {
        icon: "activity",
        title: "Akútne stavy",
        text: "Vyšetrenie a liečba akútnych ochorení detí a dorastu počas ordinačných hodín.",
        tone: "sky",
      },
      {
        icon: "clipboardCheck",
        title: "Potvrdenia a výkony",
        text: "Potvrdenia pre šport, tábory, školu v prírode či vodičský preukaz.",
        tone: "gold",
      },
      {
        icon: "messageHeart",
        title: "Poradňa pre rodičov",
        text: "Popoludňajšie poradenské hodiny pre otázky o zdraví a vývoji vašich detí.",
        tone: "brand",
      },
      {
        icon: "fileText",
        title: "Administratíva",
        text: "Recepty, výpisy zo zdravotnej dokumentácie a elektronická komunikácia s lekárňou.",
        tone: "coral",
      },
    ],
  },

  team: {
    heading: "Kto vás u nás privíta",
    subheading: "Lekárka a sestra, v ambulancii každý pracovný deň.",
    members: [
      {
        id: 1,
        name: "MUDr. Patrícia Mihalíková",
        role: "Všeobecná lekárka pre deti a dorast",
        initials: "PM",
        tone: "brand",
        profile: {
          enabled: true,
          intro: "Detská lekárka s dvomi atestáciami z pediatrie vrátane európskej. Vlastnú ambulanciu vediem od roku 2006.",
          bio: [
            "Medicínske vzdelanie som získala na Lekárskej fakulte UK v Bratislave, štúdium som ukončila v roku 1996. Po atestačnej a pediatrickej praxi som získala dve atestácie z pediatrie, vrátane európskej. Od roku 2006 ordinujem v súkromnej detskej ambulancii. Dovtedy som pracovala na detskom oddelení v Partizánskom a v Topoľčanoch, kde popri ambulancii pôsobím dodnes – raz týždenne na detskom a novorodeneckom oddelení.",
            "Rada a často sa vzdelávam – zúčastňujem sa na kongresoch a fórach a pravidelne si obnovujem vedomosti v študijných programoch Resuscitácia novorodencov a Náhla podpora životných funkcií.",
            "Som mama dvoch úžasných dospelých synov. Moja práca je zároveň mojím koníčkom, no rada si užívam aj čas mimo nej – vo voľnom čase športujem, čítam, varím a trávim čas s rodinou a priateľmi.",
          ].join("\n\n"),
          milestones: [
            { id: 1, period: "1996", text: "Lekárska fakulta UK v Bratislave" },
            { id: 2, period: "do 2006", text: "Detské oddelenie v Partizánskom a v Topoľčanoch" },
            { id: 3, period: "od 2006", text: "Súkromná detská ambulancia" },
            { id: 4, period: "dodnes", text: "Raz týždenne na detskom a novorodeneckom oddelení" },
            { id: 5, period: "pravidelne", text: "Resuscitácia novorodencov a Náhla podpora životných funkcií" },
          ],
        },
      },
      {
        id: 2,
        name: "Zdravotná sestra",
        role: "Diplomovaná všeobecná sestra",
        initials: "ZS",
        tone: "coral",
      },
    ],
  },

  kolektiv: {
    eyebrow: "Spoznajte nás",
    title: "Kolektív",
    subtitle: "Kto sa u nás stará o vaše deti.",
    moreLabel: "Viac o mne",
  },

  hours: {
    pondelok: { open: true, mFrom: "08:00", mTo: "12:00", lFrom: "12:00", lTo: "13:00", aFrom: "13:00", aTo: "15:00", note: "Poradenstvo" },
    utorok:   { open: true, mFrom: "08:00", mTo: "12:00", lFrom: "12:00", lTo: "13:00", aFrom: "13:00", aTo: "15:00", note: "Poradenstvo" },
    streda:   { open: true, mFrom: "08:00", mTo: "12:00", lFrom: "12:00", lTo: "13:00", aFrom: "13:00", aTo: "15:00", note: "Poradenstvo" },
    stvrtok:  { open: true, mFrom: "08:00", mTo: "12:00", lFrom: "12:00", lTo: "13:00", aFrom: "13:00", aTo: "15:00", note: "Poradenstvo" },
    piatok:   { open: true, mFrom: "08:00", mTo: "12:00", lFrom: "12:00", lTo: "13:00", aFrom: "13:00", aTo: "15:00", note: "Poradenstvo" },
    sobota:   { open: false, mFrom: "", mTo: "", lFrom: "", lTo: "", aFrom: "", aTo: "", note: "Zatvorené" },
    nedela:   { open: false, mFrom: "", mTo: "", lFrom: "", lTo: "", aFrom: "", aTo: "", note: "Zatvorené" },
  },
  hoursInfo:
    "V prípade otázok nás kontaktujte telefonicky alebo sa objednajte online cez eCasenku.",

  hoursSection: {
    label: "Otváracie hodiny",
    heading: "Kedy nás nájdete",
    highlight: "v ambulancii",
    intro:
      "Dopoludnie patrí vyšetreniam, popoludnie vašim otázkam.",
    weekendLabel: "Sobota – Nedeľa",
    weekendValue: "Zatvorené",
  },

  gallery: {
    enabled: true,
    label: "Prehliadka",
    heading: "Nahliadnite k nám",
    highlight: "pred návštevou",
    subheading:
      "Krok za krokom, aby deti aj rodičia vedeli, čo ich čaká.",
    footnote: "Obrázky sú ilustrácie kreslené pre tento web, nie fotografie ambulancie.",
    steps: [
      {
        id: 1,
        step: "Príchod",
        title: "Príchod a čakáreň",
        text: "Po príchode počkáte v čakárni, kým na vás príde rad. Ak sa objednáte cez eCasenku, čakanie býva kratšie.",
      },
      {
        id: 2,
        step: "Vyšetrenie",
        title: "V ordinácii",
        text: "Prebehne vyšetrenie alebo preventívna prehliadka podľa veku dieťaťa – vždy s vysvetlením, čo bude nasledovať.",
      },
      {
        id: 3,
        step: "Pre deti",
        title: "Kútik pre deti",
        text: "Deťom sa snažíme návštevu spríjemniť, aby k lekárke chodili bez strachu a s dôverou.",
      },
      {
        id: 4,
        step: "Očkovanie",
        title: "Očkovanie",
        text: "Povinné očkovanie aj očkovanie na vlastnú žiadosť so záznamom do očkovacieho preukazu.",
      },
    ],
  },

  cookies: {
    enabled: true,
    title: "Súbory cookies",
    text:
      "Web sám o sebe neukladá do vášho prehliadača nič na sledovanie. Súhlas potrebujeme len na zobrazenie mapy od Googlu, ktorá si ukladá vlastné údaje.",
    acceptAll: "Prijať všetko",
    rejectAll: "Odmietnuť",
    settings: "Podrobnosti",
    save: "Uložiť výber",
    necessaryTitle: "Nevyhnutné",
    necessaryText:
      "Prihlásenie do administrácie, ochrana formulára proti robotom a zapamätanie tejto voľby. Bez nich by web nefungoval.",
    mapTitle: "Mapa (Google Maps)",
    mapText:
      "Vložená mapa s polohou ambulancie. Google pri jej načítaní vidí vašu IP adresu a ukladá si vlastné súbory cookies.",
    mapBlockedTitle: "Mapa je vypnutá",
    mapBlockedText:
      "Mapu načítava Google, preto na ňu potrebujeme váš súhlas.",
    mapBlockedButton: "Zobraziť mapu",
  },

  maintenance: {
    active: false,
    title: "Pracujeme na webe",
    text: "Stránku práve upravujeme, o chvíľu bude späť. Ambulancia funguje bez zmeny – ak nás potrebujete, zavolajte alebo napíšte.",
    showContact: true,
  },

  texty: {
    oznamy: "Aktuálne oznamy",
    faq: "Na čo sa rodičia pýtajú najčastejšie",
    poistovne: "Zmluvu máme so všetkými poisťovňami",
    onasIntro: "Dôraz na prevenciu, individuálny prístup a otvorenú komunikáciu s rodinami.",
    zasadyNadpis: "Ako pracujeme",
    zasady: [
      { title: "Radšej predchádzame", text: "Pri preventívnych prehliadkach sledujeme rast, vývin aj celkový zdravotný stav vášho dieťaťa." },
      { title: "Každé dieťa je iné", text: "Vyšetrenie aj vysvetlenie prispôsobíme jeho veku a povahe." },
      { title: "Hovoríme zrozumiteľne", text: "Poviete nám, čo vás trápi. My vám vysvetlíme, čo sme zistili a čo bude ďalej." },
    ],
    cennikIntro: "Výkony, ktoré neplatí zdravotná poisťovňa. Ceny sú vrátane DPH.",
    cennikPoistovna: "Bežnú starostlivosť platí poisťovňa",
    cennikPoistovnaText: "Zmluvu máme so všetkými tromi zdravotnými poisťovňami na Slovensku.",
    ozvite: "Ozvite sa nám",
  },

  announcements: [
    {
      id: 1,
      title: "Zmena ordinačných hodín",
      text: "Upozorňujeme pacientov na zmenu ordinačných hodín počas sviatkov.",
      category: "Dôležité",
      priority: 5,
      banner: false,
      active: true,
      dateFrom: null,
      dateTo: null,
    },
    {
      id: 2,
      title: "Chrípková sezóna",
      text: "Počas chrípkovej sezóny prosíme rodičov, aby telefonicky konzultovali príznaky pred návštevou.",
      category: "Informácia",
      priority: 3,
      banner: false,
      active: true,
      dateFrom: null,
      dateTo: null,
    },
    {
      id: 3,
      title: "Online objednávanie",
      text: "Nový systém online objednávania je dostupný cez eCasenku.",
      category: "Novinka",
      priority: 2,
      banner: false,
      active: true,
      dateFrom: null,
      dateTo: null,
    },
  ],

  vacation: {
    active: false,
    from: "",
    to: "",
    text: "Ambulancia je z dôvodu dovolenky zatvorená. V súrnych prípadoch kontaktujte LSPP pre deti a dorast v Topoľčanoch, pri ohrození života volajte 155.",
  },

  faq: [
    {
      id: 1,
      question: "Ako sa môžem objednať na vyšetrenie?",
      answer:
        "Objednať sa môžete online cez systém eCasenka (tlačidlo „Objednať sa“ v hornom menu), telefonicky počas ordinačných hodín, alebo osobne v ambulancii.",
    },
    {
      id: 2,
      question: "Akceptujete všetky zdravotné poisťovne?",
      answer:
        "Áno, sme zazmluvnení s Všeobecnou zdravotnou poisťovňou, Dôverou aj Unionom. Logá poisťovní nájdete v dolnej časti úvodnej stránky.",
    },
    {
      id: 3,
      question: "Čo si mám priniesť na prvú návštevu?",
      answer:
        "Prineste si preukaz poistenca dieťaťa, občiansky preukaz zákonného zástupcu, očkovací preukaz a prípadne lekárske správy alebo výsledky vyšetrení z iných ambulancií.",
    },
    {
      id: 4,
      question: "Ako požiadam o recept alebo predpis?",
      answer:
        "Opakovaný recept si môžete vyžiadať telefonicky alebo e-mailom. Pripravíme ho počas nasledujúcich ordinačných hodín a pošleme elektronicky do lekárne podľa vášho výberu.",
    },
    {
      id: 5,
      question: "Čo robiť v prípade akútneho stavu mimo ordinačných hodín?",
      answer:
        "Pri akútnych stavoch mimo ordinačných hodín kontaktujte Lekársku službu prvej pomoci pre deti a dorast v Topoľčanoch, prípadne pri život ohrozujúcich stavoch volajte linku 155.",
    },
    {
      id: 6,
      question: "Kedy sa môžem prísť poradiť o vývoji dieťaťa?",
      answer:
        "Na poradenstvo pre rodičov sú vyhradené popoludnia od pondelka do piatka. Termín si rezervujte online cez eCasenku alebo telefonicky.",
    },
  ],

  services: [
    {
      id: 1,
      name: "Vyšetrenie pred športovou aktivitou",
      category: "Výkony na žiadosť",
      price: 15,
      unit: "€",
      description:
        "Telesné vyšetrenie dieťaťa potrebné pre registráciu v športovom klube alebo účasť na súťažiach. Zahŕňa meranie krvného tlaku, tepovej frekvencie, posúdenie kondície a vystavenie potvrdenia.",
    },
    {
      id: 2,
      name: "Potvrdenie o zdravotnej spôsobilosti (tábory, škola v prírode)",
      category: "Potvrdenia",
      price: 10,
      unit: "€",
      description:
        "Vystavenie zdravotného potvrdenia pre letné tábory, školy v prírode, lyžiarske kurzy a iné mimoškolské aktivity. Vystavuje sa na základe aktuálneho stavu dieťaťa a preventívnej dokumentácie.",
    },
    {
      id: 3,
      name: "Vyšetrenie pre vodičský preukaz",
      category: "Potvrdenia",
      price: 20,
      unit: "€",
      description: "",
    },
    {
      id: 4,
      name: "Očkovanie na vlastnú žiadosť (nehradené poisťovňou)",
      category: "Očkovanie",
      price: 0,
      unit: "€",
      description:
        "Cena závisí od konkrétnej vakcíny. V cene je zahrnutá aplikácia a záznam do očkovacieho preukazu. Kontaktujte nás pre aktuálny cenník vakcín.",
    },
    {
      id: 5,
      name: "Výpis zo zdravotnej dokumentácie",
      category: "Administratíva",
      price: 5,
      unit: "€",
      description: "",
    },
  ],
  servicesNote:
    "Platiť môžete v hotovosti aj kartou, priamo v ambulancii po vykonaní výkonu. Ceny sú uvedené vrátane DPH.",

  contact: {
    heading: "Nájdete nás v",
    form: {
      enabled: true,
      heading: "Napíšte nám",
      intro:
        "Na správy odpovedáme počas ordinačných hodín, zvyčajne do dvoch pracovných dní.",
      warning:
        "Formulár slúži na bežné otázky. Termín si objednajte cez eCasenku alebo telefonicky, pri akútnych ťažkostiach vždy zavolajte.",
      topics: [
        "Otázka k očkovaniu",
        "Potvrdenie alebo tlačivo",
        "Iné",
      ],
      consent:
        "Súhlasím so spracovaním uvedených údajov na účel vybavenia mojej správy.",
      submit: "Odoslať správu",
      successTitle: "Správa odoslaná",
      successText:
        "Ďakujeme, ozveme sa vám čo najskôr. Ak ide o súrnu vec, zavolajte nám prosím.",
      confirmSubject: "Prijali sme vašu správu",
      confirmText:
        "Dobrý deň, {meno},\n\nďakujeme za vašu správu – prijali sme ju a ozveme sa vám počas ordinačných hodín, zvyčajne do dvoch pracovných dní.\n\nAk ide o súrnu vec alebo o akútne ťažkosti, zavolajte nám prosím.",
    },
  },

  pages: {
    sluzby: {
      enabled: true,
      title: "Služby",
      intro:
        "Prehľad starostlivosti, ktorú v našej ambulancii poskytujeme deťom a dorastu. Samoplatné výkony a ich ceny nájdete v cenníku.",
      items: [
        {
          icon: "baby",
          title: "Preventívne prehliadky",
          text: "Pravidelné preventívne prehliadky podľa veku dieťaťa – sledovanie rastu, vývoja a celkového zdravotného stavu.",
        },
        {
          icon: "syringe",
          title: "Očkovanie",
          text: "Povinné očkovanie podľa očkovacieho kalendára aj očkovanie na vlastnú žiadosť. Každé očkovanie zaznamenávame do očkovacieho preukazu.",
        },
        {
          icon: "activity",
          title: "Vyšetrenie akútnych stavov",
          text: "Vyšetrenie a liečba akútnych ochorení počas ordinačných hodín. Počas chrípkovej sezóny prosíme o telefonickú konzultáciu pred návštevou.",
        },
        {
          icon: "messageHeart",
          title: "Poradňa",
          text: "Popoludňajšie poradenské hodiny (pondelok až piatok) pre rodičov – otázky o raste, vývoji a starostlivosti o dieťa.",
        },
        {
          icon: "clipboardCheck",
          title: "Potvrdenia a posudky",
          text: "Potvrdenia pre športové kluby, tábory, školy v prírode, lyžiarske kurzy či vodičský preukaz. Ceny nájdete v cenníku.",
        },
        {
          icon: "fileText",
          title: "Recepty a administratíva",
          text: "Opakované recepty telefonicky alebo e-mailom s elektronickým zaslaním do lekárne, výpisy zo zdravotnej dokumentácie.",
        },
      ],
    },

    poradenstvo: {
      enabled: true,
      title: "Poradenstvo",
      intro:
        "Poradňa a užitočné informácie pre rodičov – kedy nás zastihnete a na koho sa obrátiť mimo ordinačných hodín.",
      temyNadpis: "S čím vám poradíme",
      temy: [
        { title: "Starostlivosť o bábätko", text: "Kúpanie, pokožka, pupok, bolesti bruška aj plač. Najmä v prvých týždňoch doma sa pokojne pýtajte aj na maličkosti." },
        { title: "Výživa a prikrmovanie", text: "Dojčenie, umelé mlieko, prvé príkrmy a neskôr aj to, čo s dieťaťom, ktoré si pri jedle vyberá." },
        { title: "Rast a vývoj", text: "Ako dieťa priberá a rastie, čo zvláda vo svojom veku a kedy má zmysel ďalšie vyšetrenie." },
        { title: "Očkovanie", text: "Čo vás čaká podľa očkovacieho kalendára, ako sa na očkovanie pripraviť a čo robiť, keď termín nestihnete." },
        { title: "Spánok a denný režim", text: "Uspávanie, nočné budenie, denný spánok aj zmeny, ktoré prináša nástup do škôlky." },
        { title: "Škola a dospievanie", text: "Únava, šport, držanie tela, čas pri obrazovke a otázky, ktoré prichádzajú s dospievaním." },
      ],
      articles: [
        {
          id: 1,
          icon: "messageHeart",
          title: "Poradňa pre rodičov",
          perex: "Popoludňajšie poradenské hodiny od pondelka do piatka.",
          body:
            "Poradňa prebieha od pondelka do piatka od 13:00 do 15:00.\n\nPoradňa je priestor pre vaše otázky o raste, vývoji a starostlivosti o dieťa. Odporúčame sa vopred objednať online cez eCasenku alebo telefonicky.",
        },
        {
          id: 2,
          icon: "phone",
          title: "Telefonické konzultácie",
          perex: "Kedy je vhodné najprv zavolať.",
          body:
            "Počas chrípkovej sezóny prosíme rodičov, aby príznaky ochorenia najprv konzultovali telefonicky – predídeme tak šíreniu infekcie v čakárni.\n\nTelefonicky vybavíte aj opakované recepty a objednanie na vyšetrenie. Volajte počas ordinačných hodín na 0918 985 289.",
        },
        {
          id: 4,
          icon: "clipboardCheck",
          title: "Ako sa na poradňu pripraviť",
          perex: "Čo si vziať so sebou, aby sme všetko stihli.",
          body:
            "Pomôže nám, keď si so sebou prinesiete:\n\n• otázky napísané vopred, najdôležitejšie na začiatku,\n• zdravotný a očkovací preukaz dieťaťa,\n• zoznam liekov a výživových doplnkov, ktoré dieťa užíva,\n• krátke poznámky za posledné dni, ak riešite jedlo, spánok alebo plač.\n\nPoradňa nie je určená na akútne ochorenia. Ak je dieťa choré, najprv nám zavolajte a dohodneme sa na vyšetrení.",
        },
        {
          id: 3,
          icon: "alertTriangle",
          title: "Pomoc mimo ordinačných hodín",
          perex: "Dôležité kontakty pre akútne situácie.",
          body:
            "Pri akútnych stavoch mimo našich ordinačných hodín kontaktujte Lekársku službu prvej pomoci (LSPP) pre deti a dorast v Topoľčanoch.\n\nPri život ohrozujúcich stavoch volajte okamžite tiesňovú linku 155 alebo 112.",
        },
      ],
    },

    navody: {
      enabled: true,
      title: "Návody & Rady",
      intro:
        "Praktické návody, ako u nás vybavíte objednanie, prvú návštevu či recept – rýchlo a bez čakania.",
      articles: [
        {
          id: 1,
          icon: "calendarCheck",
          title: "Ako sa objednať cez eCasenku",
          perex: "Online objednanie na pár klikov.",
          body:
            "Kliknite na tlačidlo „Objednať sa“ v hornom menu – otvorí sa objednávací systém eCasenka pre našu ambulanciu.\n\nVyberte si voľný termín, vyplňte údaje dieťaťa a objednávku odošlite. Objednať sa môžete aj telefonicky počas ordinačných hodín alebo osobne v ambulancii.",
        },
        {
          id: 2,
          icon: "clipboardCheck",
          title: "Čo si priniesť na prvú návštevu",
          perex: "Doklady a dokumenty, ktoré budete potrebovať.",
          body:
            "Na prvú návštevu si prineste:\n\n• preukaz poistenca dieťaťa,\n• občiansky preukaz zákonného zástupcu,\n• očkovací preukaz,\n• lekárske správy alebo výsledky vyšetrení z iných ambulancií, ak ich máte.",
        },
        {
          id: 3,
          icon: "fileText",
          title: "Ako požiadať o opakovaný recept",
          perex: "Recept vybavíte telefonicky alebo e-mailom.",
          body:
            "Opakovaný recept si vyžiadajte telefonicky počas ordinačných hodín alebo e-mailom na ambulancia@mudrmihalikova.sk.\n\nRecept pripravíme počas nasledujúcich ordinačných hodín a pošleme elektronicky (e-recept) do lekárne podľa vášho výberu – do lekárne už nemusíte nosiť papier.",
        },
        {
          id: 4,
          icon: "shieldCheck",
          title: "Zdravotné poisťovne",
          perex: "Sme zazmluvnení so všetkými poisťovňami.",
          body:
            "Naša ambulancia má zmluvy so všetkými tromi zdravotnými poisťovňami na Slovensku: Všeobecná zdravotná poisťovňa, Dôvera a Union.\n\nŠtandardná starostlivosť je hradená z verejného zdravotného poistenia. Samoplatné výkony (potvrdenia, vyšetrenia na žiadosť) nájdete v cenníku.",
        },
      ],
    },
  },

  sekcie: {
    uvod: {
      dovera: false,
      oznamy: true,
      hodiny: true,
      oAmbulancii: true,
      starostlivost: true,
      tim: true,
      faq: true,
      poistovne: true,
      vyzva: false,
      vek: true,
      novi: true,
      prvaNavsteva: true,
      newsletter: true,
    },
    stranky: { onas: true, kolektiv: true, cennik: true, prvaNavsteva: true },
  },

  /*
   * Články.
   *
   * Predvolené sú zámerne len dva a žiadny z nich neobsahuje medicínske
   * tvrdenie, ktoré by nebolo inde na tomto webe. Odborný obsah patrí
   * lekárke — nie predvolenému nastaveniu.
   *
   * Druhý článok je NEZVEREJNENÝ vzor. Ukazuje všetky možnosti editora,
   * takže si ich vie doktorka pozrieť a rozobrať, kým sa jej nezunuje —
   * a rodičia ho pritom nikdy neuvidia.
   */
  blog: {
    enabled: true,
    title: "Články",
    intro:
      "Príznaky, postupy a praktické návody od nás. Prečítajte si ich ešte pred návštevou – mnohé otázky sa tak vyriešia rýchlejšie.",
    emptyText: "V tejto rubrike zatiaľ nie je žiadny článok. Pozrite si ostatné rubriky.",
    disclaimer:
      "Články slúžia na informovanie a nenahrádzajú vyšetrenie u lekára. Pri akútnych ťažkostiach nám zavolajte, pri život ohrozujúcich stavoch volajte 155 alebo 112.",
    categories: [
      { id: 1, name: "Príznaky a choroby", tone: "brand" },
      { id: 2, name: "Postupy a návody", tone: "sky" },
      { id: 3, name: "Tlačivá a potvrdenia", tone: "coral" },
      { id: 4, name: "Prevencia a očkovanie", tone: "teal" },
    ],
    posts: [
      {
        id: 1,
        slug: "kedy-nas-kontaktovat",
        title: "Kedy nám zavolať a kedy volať pohotovosť",
        perex:
          "Prehľad, na koho sa obrátiť počas ordinačných hodín, po nich a pri stavoch, ktoré neznesú odklad.",
        categoryId: 2,
        icon: "phone",
        author: "MUDr. Patrícia Mihalíková",
        date: "2026-08-24",
        featured: true,
        published: true,
        body:
          "<p>Rodičia sa nás najčastejšie pýtajú, kam sa obrátiť, keď sa dieťaťu priťaží. Odpoveď závisí od toho, koľko je hodín a ako súrne to je.</p>"
          + "<h2>Počas ordinačných hodín</h2>"
          + "<p>Volajte nám na <strong>0918 985 289</strong>. Počas chrípkovej sezóny vás prosíme, aby ste príznaky ochorenia najprv konzultovali telefonicky – predídeme tak šíreniu infekcie v čakárni.</p>"
          + "<p>Telefonicky vybavíte aj opakovaný recept a objednanie na vyšetrenie.</p>"
          + "<h2>Mimo ordinačných hodín</h2>"
          + "<p>Obráťte sa na <strong>Lekársku službu prvej pomoci pre deti a dorast v Topoľčanoch</strong>.</p>"
          + "<div class=\"blok blok-varovanie\"><p><strong>Pri život ohrozujúcich stavoch nečakajte.</strong> Volajte okamžite <strong>155</strong> alebo <strong>112</strong>.</p></div>"
          + "<h2>Čo si pripraviť pred hovorom</h2>"
          + "<ul><li>vek a približnú hmotnosť dieťaťa,</li><li>odkedy ťažkosti trvajú a ako sa vyvíjajú,</li><li>nameranú teplotu a čas merania,</li><li>lieky, ktoré dieťa už dostalo, a kedy.</li></ul>"
          + "<div class=\"blok blok-tip\"><p>Zapíšte si merania na papier. Pri telefonáte sa na ne nebudete musieť rozpamätávať a hovor bude o polovicu kratší.</p></div>",
      },
      {
        id: 2,
        slug: "vzor-clanku",
        title: "Vzor článku – čo všetko sa dá naformátovať",
        perex:
          "Nezverejnená ukážka pre lekárku a sestru. Ukazuje nadpisy, zvýraznenia, farebné bloky a odkazy.",
        categoryId: 2,
        icon: "fileText",
        author: "MUDr. Patrícia Mihalíková",
        date: "2026-08-24",
        featured: false,
        published: false,
        body:
          "<p>Tento článok je <strong>nezverejnený</strong> – v administrácii ho vidíte, na webe nie. Pokojne si v ňom skúšajte, čo chcete.</p>"
          + "<h2>Toto je nadpis druhej úrovne</h2>"
          + "<p>Bežný text. Slová sa dajú <strong>zvýrazniť tučným</strong>, <em>skloniť kurzívou</em>, <u>podčiarknuť</u> alebo <s>prečiarknuť</s>. Dá sa zmeniť aj <span class=\"farba-zelena\">farba písma</span> a <span class=\"txt-l\">jeho veľkosť</span>.</p>"
          + "<h3>Nadpis tretej úrovne</h3>"
          + "<p>Zoznam s odrážkami:</p>"
          + "<ul><li>prvá položka,</li><li>druhá položka,</li><li>tretia položka.</li></ul>"
          + "<p>Číslovaný zoznam pre postup krok za krokom:</p>"
          + "<ol><li>Zmerajte teplotu.</li><li>Zapíšte si čas merania.</li><li>Zavolajte nám.</li></ol>"
          + "<h2>Farebné bloky</h2>"
          + "<div class=\"blok blok-info\"><p>Modrý blok je na pokojné doplnenie – vysvetlenie pojmu, odkaz na tlačivo.</p></div>"
          + "<div class=\"blok blok-varovanie\"><p>Červený blok je na to, čo neznesie odklad. Používajte ho striedmo, inak stratí váhu.</p></div>"
          + "<div class=\"blok blok-tip\"><p>Zelený blok je praktická rada, ktorá rodičovi uľahčí život.</p></div>"
          + "<div class=\"blok blok-krok\"><p>Oranžový blok označuje postup – kroky, ktoré idú po sebe.</p></div>"
          + "<h2>Odkazy a citácie</h2>"
          + "<p>Odkaz môže viesť na <a href=\"/cennik\">inú stránku webu</a> alebo na iný článok.</p>"
          + "<blockquote>Citácia sa hodí na zvýraznenie jednej vety, ktorú si má rodič odniesť.</blockquote>"
          + "<hr>"
          + "<p>Vodorovná čiara oddelí témy, keď je článok dlhý.</p>",
      },
    ],
  },

  footer: {
    blurb:
      "Všeobecná ambulancia pre deti a dorast v Topoľčanoch. Ordinujeme pondelok až piatok.",
  },
};
