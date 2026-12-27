import { connection } from "next/server";
import Hero from "../components/layout/Hero.component";
import InventoryCTA from "../components/shop/InventoryCTA.component";
import MonthlySelection from "../components/shop/MonthlySelection.component";
import NewArrivals from "../components/shop/NewArrivals.component";
import UpcomingReleases from "../components/shop/Upcoming.component";

export default async function ShopPage() {
  // Catálogo por petición: nada de esto debe quedar congelado en el build.
  await connection();

  return (
    <div className="flex flex-col">
      <Hero />
      <NewArrivals />
      <InventoryCTA />
      {/* El ancla vive fuera de la sección, que desaparece si no hay preventas */}
      <div id="proximos">
        <UpcomingReleases />
      </div>
      <MonthlySelection />
    </div>
  );
}
