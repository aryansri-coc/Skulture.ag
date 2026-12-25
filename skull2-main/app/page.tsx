import { Navbar } from '@/components/layout/Navbar'
import { HeroSection } from '@/components/home/HeroSection'
import { EventBannerSection } from '@/components/home/EventBannerSection'
import { TrendingProductsSection } from '@/components/home/TrendingProductsSection'
import { ProductionPipelineSection } from '@/components/home/ProductionPipelineSection'
import { QuickBrowseSection } from '@/components/home/QuickBrowseSection'
import { ShopByCategorySection } from '@/components/home/ShopByCategorySection'
import { BestSellersSection } from '@/components/home/BestSellersSection'
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection'
import { CustomOrderBannerSection } from '@/components/home/CustomOrderBannerSection'
import { FinalCTASection } from '@/components/home/FinalCTASection'
import { Footer } from '@/components/layout/Footer'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-primary-text transition-colors duration-300">
      <Navbar />
      <HeroSection />
      <EventBannerSection />

      <TrendingProductsSection />
      <ProductionPipelineSection />
      <QuickBrowseSection />
      <BestSellersSection />
      <ShopByCategorySection />
      <NewArrivalsSection />
      <CustomOrderBannerSection />
      <FinalCTASection />
      <Footer />
    </main>
  )
}
