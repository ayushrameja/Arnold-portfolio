import HeroReveal from "./_components/HeroReveal";
import Story from "./_components/home/Story";
import Marquee from "./_components/home/Marquee";
import Work from "./_components/home/Work";
import Career from "./_components/home/Career";
import Toolkit from "./_components/home/Toolkit";
import Contact from "./_components/home/Contact";
import Footer from "@/components/Footer";

/** One evening, top to bottom: sunset (hero) → dusk → twilight → blue hour → night → city lights. */
export default function Home() {
  return (
    <>
      <main className="relative">
        <HeroReveal />
        <Story />
        <Marquee />
        <Work />
        <Career />
        <Toolkit />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
