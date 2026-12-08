import { SEOHead, websiteSchema } from "@/components/SEOHead";
import { EdPage } from "@/components/site/EdPage";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeRooms } from "@/components/home/HomeRooms";
import { HomeSong } from "@/components/home/HomeSong";
import { HomeLibrary } from "@/components/home/HomeLibrary";
import { EdSystem } from "@/components/editorial/EdSystem";
import { EdIndex } from "@/components/editorial/EdIndex";

/**
 * Homepage.
 * Hero + live Moon clock → Five Rooms → Make a song → Library → The System → Index.
 */
const Home = () => (
  <EdPage>
    <SEOHead
      title="Moontuner — Lunar Alignment System"
      description="A lunar alignment system for tracking intention, energy, and momentum through the Moon's cycles. The live Moon clock, books, programs, tools, and songs made from your birth chart."
      canonical="/"
      keywords={["Moontuner", "Phasecraft", "moon phase today", "lunar alignment", "birth chart song", "Lunar Chaperone"]}
      jsonLd={websiteSchema()}
    />
    <HomeHero />
    <HomeRooms />
    <HomeSong />
    <HomeLibrary />
    <EdSystem />
    <EdIndex />
  </EdPage>
);

export default Home;
