import HomeNavbar from '@/components/home/HomeNavbar';
import HomeHero from '@/components/home/HomeHero';
import HomeFeatures from '@/components/home/HomeFeatures';
import HomeHowItWorks from '@/components/home/HomeHowItWorks';
import HomeMetrics from '@/components/home/HomeMetrics';
import HomeFieldReady from '@/components/home/HomeFieldReady';
import HomeTestimonialAndCta from '@/components/home/HomeTestimonialAndCta';
import HomeFooter from '@/components/home/HomeFooter';
import MsesoAssistantWidget from '@/components/home/MsesoAssistantWidget';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAFCFE] selection:bg-[#00E5D9] selection:text-slate-900 relative w-full">
      <HomeNavbar />
      <HomeHero />
      <HomeFeatures />
      <HomeMetrics />
      <HomeFieldReady />
      <HomeHowItWorks />
      <HomeTestimonialAndCta />
      <HomeFooter />

      {/* Floating AI Assistant Widget */}
      <MsesoAssistantWidget />
    </main>
  );
}
