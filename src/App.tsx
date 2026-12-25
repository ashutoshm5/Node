import { useState } from "react";
import AmbientBackground from "./components/AmbientBackground";
import ContactSection from "./ContactSection";
import EventsOverview from "./EventsOverview";
import ExecutionEngine from "./ExecutionEngine";
import FaqSection from "./FaqSection";
import IntroExperience from "./IntroExperience";
import NodeLogo from "./NodeLogo";
import Orb from "./Orb";
import SectionReveal from "./SectionReveal";
import SiteFooter from "./SiteFooter";
import VisionMissionSection from "./VisionMissionSection";
import WhatWeDoSection from "./WhatWeDoSection";
import WhatWeOfferSection from "./WhatWeOfferSection";
import "./feature-screens.css";

const assetPathPrefix = "/assets";
const connectAccent = `${assetPathPrefix}/072dbce0bc856bd3.svg?theme=aqua-v2`;
const titleDivider = `${assetPathPrefix}/c8f66a197fe5a4b0.svg?theme=aqua-v2`;
const launchAccent = `${assetPathPrefix}/c1098c5f7ae6ef7f.svg?theme=aqua-v2`;
const background = `${assetPathPrefix}/5505c6f59aa07770.svg?theme=aqua-v2`;

const navigation = ["Home", "Community", "Programs", "Team", "Events"];

function Header() {
  return (
    <header className="node-header relative z-10 grid items-center">
      <NodeLogo />
      <nav className="node-nav flex items-center justify-between" aria-label="Main navigation">
        {navigation.map((label) =>
          label === "Home" ? (
            <a key={label} href="#home" aria-current="page">
              {label}
            </a>
          ) : label === "Events" ? (
            <a key={label} href="#events">
              {label}
            </a>
          ) : (
            <span key={label}>{label}</span>
          ),
        )}
      </nav>
      <div className="account-links flex items-center justify-between">
        <span className="login-label flex items-center">
          <span className="login-icon block" aria-hidden="true" />
          Login
        </span>
        <span className="signup-label grid place-items-center">Signup</span>
      </div>
    </header>
  );
}

const introSessionKey = "node-intro-seen";

function shouldPlayIntro() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem(introSessionKey) !== "yes";
  } catch {
    return true;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(shouldPlayIntro);
  const [showPage, setShowPage] = useState(() => !showIntro);

  function revealPage() {
    try {
      sessionStorage.setItem(introSessionKey, "yes");
    } catch {
      // The homepage still opens if storage is unavailable.
    }
    setShowPage(true);
  }

  return (
    <>
      {showIntro && (
        <IntroExperience onReveal={revealPage} onComplete={() => setShowIntro(false)} />
      )}
      {showPage && (
        <>
      <div className="node-page">
      <main id="home">
      <div className="composition relative overflow-x-clip">
        <div className="hero-backdrop pointer-events-none absolute inset-0 overflow-hidden">
          <img className="node-background absolute max-w-none" src={background} alt="" />
        </div>
        <Header />
        <section
          className="hero relative z-10 flex flex-col items-center"
          aria-labelledby="hero-title"
        >
          <h1 className="hero-title relative" id="hero-title" aria-label="Connect, build, launch">
            <span className="title-connect absolute" aria-hidden="true">
              {"Conn  ct"}
            </span>
            <img className="title-connect-accent absolute" src={connectAccent} alt="" />
            <img className="title-divider title-divider-first absolute" src={titleDivider} alt="" />
            <span className="title-build absolute" aria-hidden="true">
              {"B    ld"}
            </span>
            <span className="title-build-accent absolute" aria-hidden="true">
              {"> -"}
            </span>
            <img
              className="title-divider title-divider-second absolute"
              src={titleDivider}
              alt=""
            />
            <span className="title-launch absolute" aria-hidden="true">
              Launch
            </span>
            <img className="title-launch-accent absolute" src={launchAccent} alt="" />
          </h1>
          <p className="hero-copy text-center">
            Great ideas don’t fail from a lack of <em>ambition</em>—they fail in isolation.{" "}
            <em>NODE</em> connects builders, designers, developers, and innovators across the
            country to bridge the gap between a <em>concept</em> and a shipped <em>product</em>.
            Whether you’re looking for a co-founder, a multidisciplinary team, or your next project,
            this is where we stop talking and <em>start building</em> what’s next.
          </p>
          <a className="explore relative block" href="#events">
            <span className="explore-fill absolute inset-0 grid place-items-center">Explore</span>
          </a>
        </section>
        <Orb />
      </div>
      <EventsOverview />
      <ExecutionEngine />
      <div className="relative overflow-x-clip bg-[#0d0d0d]">
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-dvh w-full overflow-hidden"
        >
          <AmbientBackground />
        </div>
        <div className="relative z-[1] -mt-[100dvh] flex flex-col gap-[clamp(64px,7.5vw,112px)]">
          <WhatWeDoSection />
          <WhatWeOfferSection />
          <VisionMissionSection />
          <FaqSection />
          <ContactSection />
        </div>
      </div>
      </main>
      <SiteFooter />
      </div>
      <SectionReveal />
        </>
      )}
    </>
  );
}
