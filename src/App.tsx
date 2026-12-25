import { Routes, Route, Outlet } from "react-router-dom";
import { SiteShell } from "@/components/layout/SiteShell";
import { MaintenanceGate } from "@/components/layout/MaintenanceGate";
import { Cursor } from "@/components/ui/Cursor";
import Home from "@/pages/Home";
import ONas from "@/pages/ONas";
import Kolektiv from "@/pages/Kolektiv";
import Cennik from "@/pages/Cennik";
import PrvaNavsteva from "@/pages/PrvaNavsteva";
import { Sluzby, Poradenstvo, Navody } from "@/pages/ParentPages";
import { Clanky, Clanok } from "@/pages/Clanky";
import NotFound from "@/pages/NotFound";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import type { SekciaKluc } from "@/cms/types";
import Admin from "@/pages/admin/Admin";

/**
 * Routa časti webu, ktorá sa dá v administrácii vypnúť.
 *
 * Prepínač sa volá „Zobraziť na webe“, takže po vypnutí nesmie stránka ostať
 * dostupná tým, čo poznajú adresu — inak prepínač klame a stránka žije ďalej
 * v záložkách aj v preposlaných odkazoch. Odkazy z menu a z pätičky si
 * filtruje navigácia sama.
 */
function Vypinatelna({ sekcia, children }: { sekcia: SekciaKluc; children: React.ReactNode }) {
  const content = useContent();
  return sekciaZapnuta(content, sekcia) ? <>{children}</> : <NotFound />;
}

function ShellLayout() {
  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}

export default function App() {
  return (
    <MaintenanceGate>
      <Cursor />
      <Routes>
        {/* Administrácia — bez verejného chrome */}
        <Route path="/admin" element={<Admin />} />

        {/* Verejný web */}
        <Route element={<ShellLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/o-nas" element={<Vypinatelna sekcia="onas"><ONas /></Vypinatelna>} />
          <Route path="/kolektiv" element={<Vypinatelna sekcia="kolektiv"><Kolektiv /></Vypinatelna>} />
          <Route path="/prva-navsteva" element={<Vypinatelna sekcia="prvaNavsteva"><PrvaNavsteva /></Vypinatelna>} />
          <Route path="/cennik" element={<Vypinatelna sekcia="cennik"><Cennik /></Vypinatelna>} />
          <Route path="/sluzby" element={<Vypinatelna sekcia="sluzby"><Sluzby /></Vypinatelna>} />
          <Route path="/poradenstvo" element={<Vypinatelna sekcia="poradenstvo"><Poradenstvo /></Vypinatelna>} />
          <Route path="/navody" element={<Vypinatelna sekcia="navody"><Navody /></Vypinatelna>} />
          <Route path="/clanky" element={<Vypinatelna sekcia="blog"><Clanky /></Vypinatelna>} />
          <Route path="/clanky/:slug" element={<Vypinatelna sekcia="blog"><Clanok /></Vypinatelna>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MaintenanceGate>
  );
}
