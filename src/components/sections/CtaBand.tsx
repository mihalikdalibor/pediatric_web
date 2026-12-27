import { ArrowRight, Phone, CalendarHeart } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { FloatingMedical } from "@/components/decor/FloatingMedical";
import { useContent } from "@/cms/store";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

export function CtaBand() {
  const { clinic } = useContent();
  return (
    <section className="relative pt-12 pb-28 bg-mist overflow-hidden">
      <MedicalBackdrop seed={143} count={8} />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <Reveal direction="scale">
          <div
            className="relative overflow-hidden rounded-[40px] px-7 sm:px-12 py-14 text-center"
            style={{ background: "linear-gradient(135deg, #2C5A0E 0%, #4F9D14 45%, #66C41C 100%)" }}
          >
            <div className="absolute inset-0 dot-grid pointer-events-none" />
            <FloatingMedical variant="onGreen" density="sparse" />
            <div className="blob anim-blob-b" style={{ width: 360, height: 360, top: "-30%", left: "10%", background: "radial-gradient(circle, rgba(252,211,77,0.2), transparent 70%)" }} />

            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 bg-white/15 glow-pulse">
                <CalendarHeart size={30} className="text-white" />
              </span>
              <h2 className="font-heading font-extrabold text-white text-[clamp(1.8rem,4vw,2.6rem)] leading-[1.12] tracking-tight mb-4">
                Objednajte sa <span className="shimmer-text">online</span>
              </h2>
              <p className="text-white/85 text-[17px] leading-relaxed mb-9">
                Termín si vyberiete v eCasenke, alebo nám zavolajte.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-white px-8 py-4 text-[15px]">
                  Objednať sa online <ArrowRight size={17} />
                </a>
                <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn btn-outline px-8 py-4 text-[15px]">
                  <Phone size={16} /> {clinic.phone}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
