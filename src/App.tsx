import { useState } from "react";
import EventsOverview from "./EventsOverview";
import ExecutionOverview from "./ExecutionOverview";
import IntroExperience from "./IntroExperience";
import Orb from "./Orb";
import "./feature-screens.css";

const assetPathPrefix = "/assets";
const logoShadow = `${assetPathPrefix}/51a43e42d5422114.svg`;
const logoN = `${assetPathPrefix}/685fe885bed4f714.svg`;
const logoOBase = `${assetPathPrefix}/b954a232a52f4daa.svg`;
const logoO = `${assetPathPrefix}/8417c99fc0c3bbe8.svg`;
const logoD = `${assetPathPrefix}/4a4442d11525aba0.svg`;
const logoE = `${assetPathPrefix}/8970a100347ca10a.svg`;
const connectAccent = `${assetPathPrefix}/072dbce0bc856bd3.svg`;
const titleDivider = `${assetPathPrefix}/c8f66a197fe5a4b0.svg`;
const launchAccent = `${assetPathPrefix}/c1098c5f7ae6ef7f.svg`;
const exploreMark = `${assetPathPrefix}/425ecc52223c1710.svg`;
const background = `${assetPathPrefix}/5505c6f59aa07770.svg`;

const navigation = ["Home", "Community", "Products", "Team", "Events"];

function NodeLogo() {
  return (
    <a className="node-logo relative block" href="#home" aria-label="NODE home">
      {[0, 1].map((layer) => (
        <div className="logo-n-layer absolute" key={layer} aria-hidden="true">
          <img className="logo-shadow absolute" src={logoShadow} alt="" />
          <span className="logo-shade absolute" />
          <img className="logo-n absolute" src={logoN} alt="" />
        </div>
      ))}
      <img className="logo-o-base absolute" src={logoOBase} alt="" />
      <img className="logo-o absolute" src={logoO} alt="" />
      <img className="logo-d absolute" src={logoD} alt="" />
      <img className="logo-d absolute" src={logoD} alt="" />
      <img className="logo-e absolute" src={logoE} alt="" />
      <img className="logo-e absolute" src={logoE} alt="" />
    </a>
  );
}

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

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <>
      {showIntro && <IntroExperience onComplete={() => setShowIntro(false)} />}
      <main className="node-page" id="home">
      <div className="composition relative isolate overflow-hidden">
        <img
          className="node-background pointer-events-none absolute max-w-none"
          src={background}
          alt=""
        />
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
            <span className="explore-outline absolute" aria-hidden="true" />
            <img className="explore-mark absolute" src={exploreMark} alt="" />
            <span className="explore-fill absolute grid place-items-center">Explore</span>
          </a>
        </section>
        <Orb />
      </div>
      <EventsOverview />
      <ExecutionOverview />
      </main>
    </>
  );
}
