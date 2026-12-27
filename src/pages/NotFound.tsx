import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { FloatingMedical } from "@/components/decor/FloatingMedical";

export default function NotFound() {
  return (
    <section
      className="pod-listou relative min-h-[calc(78vh+var(--lista))] grid place-items-center overflow-hidden text-center px-6"
      style={{ background: "linear-gradient(140deg, #3E7A11 0%, #57AC17 40%, #66C41C 100%)" }}
    >
      <div className="absolute inset-0 dot-grid pointer-events-none" />
      <FloatingMedical variant="onGreen" density="dense" />
      <div className="blob anim-blob-a" style={{ width: 460, height: 460, top: "-10%", left: "10%", background: "radial-gradient(circle, rgba(255,255,255,0.14), transparent 70%)" }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10"
      >
        <p className="font-heading font-black text-white/90 text-[clamp(5rem,16vw,9rem)] leading-none shimmer-text">404</p>
        <h1 className="font-heading font-extrabold text-white text-2xl sm:text-3xl mb-3">Stránka sa nenašla</h1>
        <p className="text-white/80 max-w-md mx-auto mb-8">
          Ľutujeme, túto stránku sa nám nepodarilo nájsť. Vráťte sa späť na úvodnú stránku.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link to="/" className="btn btn-white px-7 py-3.5 text-sm">
            <Home size={16} /> Domov
          </Link>
          <button onClick={() => window.history.back()} className="btn btn-outline px-7 py-3.5 text-sm">
            <ArrowLeft size={16} /> Späť
          </button>
        </div>
      </motion.div>
    </section>
  );
}
