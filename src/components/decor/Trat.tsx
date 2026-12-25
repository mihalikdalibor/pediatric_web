import { useEffect, useRef, useState, type RefObject } from "react";
import lokomotiva from "@/assets/vlacik/lokomotiva.webp";
import vagon from "@/assets/vlacik/vagon.webp";

/*
 * Koľajnice medzi zastávkami a vláčik, ktorý po nich ide podľa rolovania.
 *
 * Trať sa počíta zo skutočnej polohy blokov (`[data-zastavka]`), takže sedí
 * pri akejkoľvek dĺžke textu aj šírke okna: popri bloku ide voľnou stranou,
 * v medzere pod ním prejde na druhú stranu.
 *
 * Vláčik je vyrenderovaný v Blenderi z 31 uhlov (180–360° po 6°, kamera
 * šikmo zhora pod 50°), zdroj je v `tools/vlacik-3d.py`. Podľa smeru trate
 * sa vyberie správny pohľad — preto sa na zákrutách naozaj otáča.
 */
const UHOL_KROK = 6;
const STLPCOV = 6;
const RIADKOV = 6;
/** Skrátenie hĺbky pri pohľade pod 50° (sin 50°). */
const HLBKA = 0.766;
/** Koľko jednotiek modelu je na šírku jedného políčka. */
const SIRKA_POLICKA = 4.1;
/** Kde v políčku leží bod na koľajnici (zlomok výšky). */
const KOTVA_Y = 0.649;

type Tvar = { d: string; w: number; h: number; velkost: number; rozchod: number };

function spocitajTrat(box: HTMLElement): Tvar | null {
  const b = box.getBoundingClientRect();
  const bloky = [...box.querySelectorAll<HTMLElement>("[data-zastavka]")].map((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top - b.top, bottom: r.bottom - b.top, left: r.left - b.left, right: r.right - b.left, strana: el.dataset.zastavka };
  });
  const koniec = box.querySelector<HTMLElement>("[data-konecna]");
  if (!bloky.length || !koniec) return null;

  const w = b.width;
  const mobil = w < 760;
  // Stred voľného miesta vedľa bloku.
  const xs = bloky.map((k) => (k.strana === "vlavo" ? (k.right + w) / 2 : k.left / 2));
  const yKonca = koniec.getBoundingClientRect().top - b.top - (mobil ? 14 : 26);

  let d = `M${xs[0]} 0`;
  bloky.forEach((k, i) => {
    const dalsi = bloky[i + 1];
    const x = xs[i];
    const x2 = dalsi ? xs[i + 1] : w / 2;
    const dalsiTop = dalsi ? dalsi.top : yKonca + (mobil ? 40 : 90);
    const gap = dalsiTop - k.bottom;
    // Trať ide v dolnej časti medzery, aby medvedík nezakrýval blok nad ňou.
    const y = k.bottom + gap * (dalsi ? 0.64 : 0.5);
    const smer = Math.sign(x2 - x);
    const r = Math.min(mobil ? 46 : 110, Math.abs(x2 - x) / 2);
    const r2 = dalsi ? r : Math.min(r, yKonca - y);
    d += `L${x} ${y - r}Q${x} ${y} ${x + smer * r} ${y}L${x2 - smer * r2} ${y}Q${x2} ${y} ${x2} ${y + r2}`;
  });
  d += `L${w / 2} ${yKonca}`;
  const velkost = mobil ? 132 : Math.min(250, w * 0.23);
  return { d, w, h: b.height, velkost, rozchod: velkost * 0.2 };
}

export function Trat({ box }: { box: RefObject<HTMLElement> }) {
  const [tvar, setTvar] = useState<Tvar | null>(null);
  const cesta = useRef<SVGPathElement>(null);
  const prejdene = useRef<SVGPathElement>(null);
  const loko = useRef<HTMLDivElement>(null);
  const vag = useRef<HTMLDivElement>(null);

  // Prepočet trate pri zmene rozmerov (otočenie mobilu, dlhší text, písma).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const prepocitaj = () => setTvar(spocitajTrat(el));
    prepocitaj();
    const ro = new ResizeObserver(prepocitaj);
    ro.observe(el);
    el.querySelectorAll("[data-zastavka]").forEach((x) => ro.observe(x));
    return () => ro.disconnect();
  }, [box]);

  useEffect(() => {
    const p = cesta.current;
    const el = box.current;
    if (!tvar || !p || !el) return;
    const L = p.getTotalLength();
    const jednotka = tvar.velkost / SIRKA_POLICKA;
    const zaciatok = jednotka * 3.4; // aj vagónik je od začiatku celý na trati
    const koniec = L - jednotka * 1.2;

    /*
     * Rolovanie → miesto na trati. Vodorovné úseky majú takmer nulovú výšku,
     * takže čisto podľa výšky by nimi vlak preletel. Mieša sa preto výška
     * s dĺžkou trate: ostáva v zábere a ide približne rovnomerne.
     */
    const N = 400;
    const yMax = p.getPointAtLength(L).y;
    const mapa = Array.from({ length: N + 1 }, (_, i) => {
      const s = (i / N) * L;
      return 0.62 * (p.getPointAtLength(s).y / yMax) + 0.38 * (s / L);
    });
    const naTrati = (v: number) => {
      let a = 0, b = N;
      while (b - a > 1) { const m = (a + b) >> 1; if (mapa[m] < v) a = m; else b = m; }
      const f = (v - mapa[a]) / Math.max(1e-6, mapa[b] - mapa[a]);
      return ((a + Math.min(1, Math.max(0, f))) / N) * L;
    };
    // Dĺžka trate, pri ktorej vlak dôjde k zastávke — vtedy sa rozsvieti.
    const zastavky = [...el.querySelectorAll<HTMLElement>("[data-zastavka]")];
    const top0 = el.getBoundingClientRect().top;
    const vyska = zastavky.map((z) => z.getBoundingClientRect().top - top0 + 40);

    const uloz = (uzol: HTMLDivElement | null, s: number) => {
      if (!uzol) return { y: 0, f: 1 };
      const q = p.getPointAtLength(s);
      const a = p.getPointAtLength(Math.max(0, s - 6));
      const b = p.getPointAtLength(Math.min(L, s + 6));
      const gx = b.x - a.x;
      const gy = Math.max(0, b.y - a.y) / HLBKA;
      const uhol = 360 - (Math.atan2(gy, gx) * 180) / Math.PI; // 180 = vľavo, 270 = k nám, 360 = vpravo
      const k = Math.min(30, Math.max(0, Math.round((uhol - 180) / UHOL_KROK)));
      uzol.style.transform = `translate3d(${q.x - tvar.velkost / 2}px, ${q.y - tvar.velkost * KOTVA_Y}px, 0)`;
      uzol.style.backgroundPosition = `${((k % STLPCOV) / (STLPCOV - 1)) * 100}% ${(Math.floor(k / STLPCOV) / (RIADKOV - 1)) * 100}%`;
      const c = Math.hypot(gx, gy) || 1;
      return { y: q.y, f: Math.hypot(gx / c, (gy / c) * HLBKA) };
    };

    const ciel = () => {
      const r = el.getBoundingClientRect();
      const v = (window.innerHeight * 0.52 - r.top) / yMax;
      return Math.min(koniec, Math.max(zaciatok, naTrati(Math.min(1, Math.max(0, v)))));
    };
    const pokoj = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let s = ciel();
    let raf = 0;
    const kresli = () => {
      const { y, f } = uloz(loko.current, s);
      const v = uloz(vag.current, Math.max(0, s - jednotka * 2.36 * f));
      if (loko.current && vag.current) {
        // Kto je na obrázku nižšie, je bližšie k nám.
        loko.current.style.zIndex = y >= v.y - 1 ? "2" : "1";
        vag.current.style.zIndex = y >= v.y - 1 ? "1" : "2";
      }
      if (prejdene.current) prejdene.current.style.strokeDashoffset = String(L - s);
      zastavky.forEach((z, i) => z.toggleAttribute("data-prejdena", y >= vyska[i]));
    };
    const krok = () => {
      const c = ciel();
      s = pokoj ? c : s + (c - s) * 0.12;
      kresli();
      raf = Math.abs(c - s) > 0.4 ? requestAnimationFrame(krok) : 0;
    };
    const spusti = () => { if (!raf) raf = requestAnimationFrame(krok); };
    if (prejdene.current) prejdene.current.style.strokeDasharray = String(L);
    kresli();
    window.addEventListener("scroll", spusti, { passive: true });
    window.addEventListener("resize", spusti);
    return () => {
      window.removeEventListener("scroll", spusti);
      window.removeEventListener("resize", spusti);
      cancelAnimationFrame(raf);
    };
  }, [tvar, box]);

  if (!tvar) return null;
  const { d, w, h, velkost, rozchod } = tvar;
  const sprite = (src: string) => ({
    width: velkost, height: velkost, left: 0, top: 0,
    backgroundImage: `url(${src})`, backgroundSize: `${STLPCOV * 100}% ${RIADKOV * 100}%`, willChange: "transform",
  });
  const kolaje = (podval: string, kolajnica: string) => (
    <>
      <path d={d} fill="none" stroke={podval} strokeWidth={rozchod * 1.55} strokeDasharray={`${rozchod * 0.2} ${rozchod * 0.36}`} />
      <path d={d} fill="none" stroke={kolajnica} strokeWidth={rozchod * 1.12} mask="url(#kolajnice)" />
    </>
  );

  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 overflow-visible">
        <defs>
          {/* Dve koľajnice z jednej čiary: hrubá mínus tenšia. */}
          <mask id="kolajnice" maskUnits="userSpaceOnUse" x={-80} y={-80} width={w + 160} height={h + 160}>
            <path d={d} fill="none" stroke="#fff" strokeWidth={rozchod * 1.12} />
            <path d={d} fill="none" stroke="#000" strokeWidth={rozchod * 0.88} />
          </mask>
          <mask id="prejdene" maskUnits="userSpaceOnUse" x={-80} y={-80} width={w + 160} height={h + 160}>
            <path ref={prejdene} d={d} fill="none" stroke="#fff" strokeWidth={rozchod * 2} />
          </mask>
        </defs>
        <path ref={cesta} d={d} fill="none" stroke="none" />
        {kolaje("#E3DCC6", "#CBD3BC")}
        <g mask="url(#prejdene)">{kolaje("#B98A55", "#4F6B3A")}</g>
      </svg>
      <div className="absolute inset-0 z-20">
        <div ref={vag} className="absolute" style={sprite(vagon)} />
        <div ref={loko} className="absolute" style={sprite(lokomotiva)} />
      </div>
    </div>
  );
}
