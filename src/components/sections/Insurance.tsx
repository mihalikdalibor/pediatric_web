import { ShieldCheck } from "lucide-react";
import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import vseob from "@/assets/vseob_logo.png";
import dovera from "@/assets/dovera-logo.webp";
import union from "@/assets/union-logo.png";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

const insurers = [
  { name: "Všeobecná zdravotná poisťovňa", logo: vseob, scale: 1.8 },
  { name: "Dôvera", logo: dovera, scale: 1 },
  { name: "Union", logo: union, scale: 1 },
];

/** `blend` — triedy, ktorými sa sekcia zlieva do farby susedov (viď Home.tsx). */
export function Insurance({ blend = "blend-y" }: { blend?: string }) {
  return (
    <section className={`relative ${blend} py-16 bg-mist overflow-hidden`}>
      <MedicalBackdrop seed={110} count={8} />
      <div className="absolute inset-0 cross-grid pointer-events-none" />
      <div className="relative mx-auto w-full max-w-5xl px-5 lg:px-8">
        <Reveal className="flex items-center justify-center gap-3 mb-10">
          <ShieldCheck size={18} className="text-brand-700" />
          <p className="text-center text-xs uppercase tracking-[0.18em] text-brand-800 font-bold">Zazmluvnené poisťovne</p>
          <ShieldCheck size={18} className="text-brand-700" />
        </Reveal>

        <RevealGroup className="flex flex-col sm:flex-row items-center justify-center gap-6" stagger={0.12}>
          {insurers.map((ins) => (
            <motion.div key={ins.name} variants={revealItem} className="group">
              <div className="relative bg-white border border-line rounded-3xl overflow-hidden shadow-soft transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-card" style={{ width: 224, height: 104 }}>
                <span className="absolute bottom-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" style={{ background: "linear-gradient(90deg, #A3DB2E, #66C41C)" }} />
                <div className="w-full h-full grid place-items-center p-4">
                  <img src={ins.logo} alt={ins.name} className="h-[58px] object-contain transition-transform duration-300 group-hover:scale-105" style={{ transform: `scale(${ins.scale})` }} loading="lazy" />
                </div>
              </div>
              <p className="text-center text-[11px] text-ink-light mt-2.5 font-medium opacity-80 group-hover:opacity-100 transition-opacity">{ins.name}</p>
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
