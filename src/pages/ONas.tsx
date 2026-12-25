import { About } from "@/components/sections/About";
import { Team } from "@/components/sections/Team";
import { TrustBar } from "@/components/sections/TrustBar";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/layout/PageHero";
import { usePageTitle } from "@/hooks/useUi";

export default function ONas() {
  usePageTitle("O nás");
  return (
    <>
      <PageHero
        eyebrow="O ambulancii"
        eyebrowIcon="heart"
        title="O nás"
        subtitle="Spoznajte ambulanciu, ktorá kladie dôraz na prevenciu, individuálny prístup a otvorenú komunikáciu s rodinami."
        waveColor="#FAFAF5"
      />
      <About withText />
      {/* Iné poradie než na úvode, preto aj iné zlievanie. */}
      <Team blend="blend-y blend-b-cream" />
      <TrustBar blend="blend-y blend-b-mist" />
      <CtaBand />
    </>
  );
}
