import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import medved from "@/assets/hero/medved-760.webp";
import { usePageTitle } from "@/hooks/useUi";

export default function NotFound() {
  usePageTitle("Stránka sa nenašla");
  return (
    <section className="pod-listou bg-[#FFC93C]">
      <div className="mx-auto max-w-[1100px] px-5 lg:px-8 pt-12 pb-16 lg:py-20 grid md:grid-cols-[1.2fr_1fr] items-center gap-8">
        <div className="text-center md:text-left">
          <h1 className="font-heading font-black text-ink text-[clamp(2.6rem,6.6vw,5rem)] leading-[0.98] tracking-[-0.035em] text-balance">Túto stránku sme nenašli</h1>
          <p className="mt-5 text-ink text-[18px] leading-relaxed max-w-[40ch] mx-auto md:mx-0">Možno sa presunula, alebo je v adrese preklep. Skúste to z úvodnej stránky.</p>
          <Link to="/" className="btn mt-7 px-8 py-4 text-[17px] text-white bg-[#24500B] hover:bg-[#38700F]">Na úvod <ArrowRight size={18} aria-hidden /></Link>
        </div>
        <img src={medved} alt="" className="mx-auto w-[230px] md:w-full max-w-[380px]" />
      </div>
    </section>
  );
}
