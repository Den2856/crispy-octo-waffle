import Footer from "../components/Footer"
import Header from "../components/Header"
import VehicleCatalogSection from "../components/home/VehicleCatalogSection"

export default function Vehicles() {
  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10">
        <VehicleCatalogSection standalone />
        <Footer />
      </main>
    </div>
  )
}
