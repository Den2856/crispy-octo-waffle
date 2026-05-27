import Footer from "../components/Footer"
import Header from "../components/Header"
import BenefitsSection from "../components/layout/BenefitsSection"
import FaqSection from "../components/layout/FaqSection"
import Hero from "../components/home/Hero"
import HomeCtaSection from "../components/layout/HomeCtaSection"
import HomeNewsSection from "../components/home/HomeNewsSection"
import HowToRentSection from "../components/layout/HowToRentSection"
import RentalTermsSection from "../components/layout/RentalTermsSection"
import TestimonialsSection from "../components/home/TestimonialsSection"
import VehicleCatalogSection from "../components/home/VehicleCatalogSection"

export default function Home() {
  return (
    <main>
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>
      <Hero />
      <VehicleCatalogSection personalized />
      <RentalTermsSection />
      <TestimonialsSection />
      <HowToRentSection />
      <BenefitsSection />
      <FaqSection />
      <HomeNewsSection />
      <HomeCtaSection />
      <Footer />
    </main>
  )
}
