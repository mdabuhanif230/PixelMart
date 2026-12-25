import type { Metadata } from "next";
import { Heart, Headphones, ShieldCheck, Zap } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { HomeDealBanner } from "@/components/home/HomeDealBanner";
import {
  CreatorsSection,
  FeaturedSection,
  HowItWorks,
  ReviewsSection,
  SellerCTA,
  TrendingSection,
  WhySection,
} from "@/components/home/Sections";
import { AISection } from "@/components/home/AISection";

export const metadata: Metadata = {
  title: "PixelMart — Digital Product Marketplace",
};

const assurances = [
  { icon: ShieldCheck, title: "Secure & Reliable", detail: "Your payment is safe with us" },
  { icon: Zap, title: "Instant Download", detail: "Get files immediately" },
  { icon: Headphones, title: "24/7 Support", detail: "We're here to help" },
  { icon: Heart, title: "Loved by Community", detail: "Join 10,000+ happy users" },
];

export default function HomePage() {
  return (
    <div data-homepage>
      <Hero />
      <TrendingSection />
      <HomeDealBanner />
      <div className="container-x py-3">
        <div className="grid gap-3 rounded-2xl border border-emerald-100 bg-white px-4 py-3.5 shadow-[0_12px_30px_-24px_rgba(22,101,52,0.42)] sm:grid-cols-2 sm:px-6 site:grid-cols-4">
          {assurances.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#087a3e]">
                <Icon size={19} strokeWidth={2.1} />
              </span>
              <div>
                <p className="text-[12px] font-bold text-[#14251d]">{title}</p>
                <p className="mt-0.5 text-[10.5px] text-[#66776d]">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <WhySection />
      <div className="market-section container-x grid gap-4 site:grid-cols-2">
        <ReviewsSection compact />
        <CreatorsSection compact />
      </div>
      <FeaturedSection />
      <AISection />
      <HowItWorks />
      <SellerCTA />
    </div>
  );
}
