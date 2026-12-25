import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HomePromoBar } from "@/components/home/HomePromoBar";

/** Public application shell: header + dynamic content + footer. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-theme="pixelmart-marketing"
      data-public-theme
      suppressHydrationWarning
      className="flex min-h-screen flex-col bg-[var(--color-obsidian)] text-[var(--color-ink)]"
    >
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{var m=localStorage.getItem('pixelmart:theme');if(m!=='light'&&m!=='dark'){var l=localStorage.getItem('pixelmart:public-theme');m=l==='pixelmart-marketing-dark'?'dark':'light'}if(m==='dark')document.currentScript.parentElement.dataset.theme='pixelmart-marketing-dark'}catch(e){}",
        }}
      />
      <HomePromoBar />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
