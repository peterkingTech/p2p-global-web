import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Hero from "@/components/sections/Hero";
import LearningJourney from "@/components/sections/LearningJourney";
import AppExperience from "@/components/sections/AppExperience";
import JesusCenter from "@/components/sections/JesusCenter";
import MovementFilmFeature from "@/components/films/MovementFilmFeature";
import ScriptureFull from "@/components/sections/ScriptureFull";
import EcosystemStrip from "@/components/sections/EcosystemStrip";
import GlobalCommunity from "@/components/sections/GlobalCommunity";
import KingdomStoriesPreview from "@/components/sections/KingdomStoriesPreview";
import FinalCTA from "@/components/sections/FinalCTA";
import VisionChapter from "@/components/chapters/Vision";
import AboutChapter from "@/components/chapters/About";
import HowItWorksChapter from "@/components/chapters/HowItWorks";
import GettingStartedChapter from "@/components/chapters/GettingStarted";
import ProfileChapter from "@/components/chapters/Profile";
import MessagingChapter from "@/components/chapters/Messaging";
import PrayerChapter from "@/components/chapters/Prayer";
import StudyTogetherChapter from "@/components/chapters/StudyTogether";
import GrainChapter from "@/components/chapters/Grain";
import DiscipleshipChapter from "@/components/chapters/Discipleship";
import PeerGuideChapter from "@/components/chapters/PeerGuide";
import LivingTreeChapter from "@/components/chapters/LivingTree";
import GenerationalForestChapter from "@/components/chapters/GenerationalForest";
import LearningChapter from "@/components/chapters/Learning";
import KingdomSchoolChapter from "@/components/chapters/KingdomSchool";
import BibleChapter from "@/components/chapters/Bible";
import KingdomStoriesChapter from "@/components/chapters/KingdomStories";
import KingdomWinsChapter from "@/components/chapters/KingdomWins";
import FamiliesChapter from "@/components/chapters/Families";
import ChurchesChapter from "@/components/chapters/Churches";
import GiftsChapter from "@/components/chapters/Gifts";
import MissionsChapter from "@/components/chapters/Missions";
import FilmsChapter from "@/components/chapters/Films";
import FaqChapter from "@/components/chapters/Faq";
import JoinChapter from "@/components/chapters/Join";
import FounderNote from "@/components/sections/FounderNote";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * The whole website is this one page. Each former page is a chapter with its own anchor (the old addresses
 * redirect to it, see next.config.ts); a section that used to appear on several pages appears once.
 *  1  who P2P is: the movement film, vision and mission, about, the founder's welcome, Jesus at the center
 *  2  how it works: getting started, profile, messaging, prayer, study together, the grain
 *  3  discipleship: peer guides, the living tree, the generational forest
 *  4  learning: Kingdom School, the Bible, Kingdom Stories, Kingdom Wins
 *  5  community: families, churches, gifts and service, missions
 *  6  the films, the app, questions, and the invitation to join
 */
export default async function Home() {
  const tVision = await getTranslations("Scripture.vision");
  const tMission = await getTranslations("Scripture.mission");

  return (
    <>
      {/* 1 — who P2P is */}
      <Hero />
      <MovementFilmFeature />
      <ScriptureFull eyebrow={tVision("eyebrow")} reference={tVision("reference")} text={tVision("text")} mediaKey="vision" filmId="02" />
      <ScriptureFull
        eyebrow={tMission("eyebrow")}
        reference={tMission("reference")}
        text={tMission("text")}
        mediaKey="mission"
        footer={tMission("footer")}
        reverse
        tone="forest"
      />
      <VisionChapter />
      <AboutChapter />
      <FounderNote />
      <JesusCenter />

      {/* 2 — how it works */}
      <HowItWorksChapter />
      <GettingStartedChapter />
      <ProfileChapter />
      <MessagingChapter />
      <PrayerChapter />
      <StudyTogetherChapter />
      <GrainChapter />

      {/* 3 — discipleship */}
      <DiscipleshipChapter />
      <PeerGuideChapter />
      <LivingTreeChapter />
      <GenerationalForestChapter />

      {/* 4 — learning and stories */}
      <LearningChapter />
      <LearningJourney />
      <KingdomSchoolChapter />
      <BibleChapter />
      <KingdomStoriesChapter />
      <KingdomStoriesPreview />
      <KingdomWinsChapter />

      {/* 5 — community */}
      <FamiliesChapter />
      <ChurchesChapter />
      <GiftsChapter />
      <EcosystemStrip />
      <MissionsChapter />
      <GlobalCommunity />

      {/* 6 — films, the app, questions, joining */}
      <FilmsChapter />
      <div id="app">
        <AppExperience />
      </div>
      <FaqChapter />
      <FinalCTA />
      <JoinChapter />
    </>
  );
}
