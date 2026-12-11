import { useState, type CSSProperties } from "react";
import FeatureBackdrop from "./FeatureBackdrop";

const logoLayers = [
  [
    "/assets/a58ebdd2d01e4d0b.svg",
    "/assets/adb433427ce3d7a4.svg",
    "/assets/9259bd58cb608f7e.svg",
    "/assets/e1d059ae2fab20d5.svg",
    "/assets/9f9b869f45729d44.svg",
  ],
  [
    "/assets/a58ebdd2d01e4d0b.svg",
    "/assets/adb433427ce3d7a4.svg",
    "/assets/9259bd58cb608f7e.svg",
    "/assets/e1d059ae2fab20d5.svg",
    "/assets/9f9b869f45729d44.svg",
  ],
  [
    "/assets/a58ebdd2d01e4d0b.svg",
    "/assets/a354d6491c8f1edc.svg",
    "/assets/6b74c57ac45fb3a0.svg",
    "/assets/016940cebee64063.svg",
    "/assets/a51bfda5b661bbed.svg",
  ],
] as const;

const logoSlots = ["shadow", "n", "o", "d", "e"];

export default function EventsOverview() {
  const [active, setActive] = useState(0);

  return (
    <section className="feature-screen events-screen" id="events" aria-labelledby="events-title">
      <FeatureBackdrop variant="events" />
      <header className="feature-intro events-intro" data-scroll-reveal="intro">
        <h2 id="events-title" className="feature-title">
          <span>Upcoming</span>{" "}
          <span>
            <em>Summits</em>
          </span>{" "}
          <span>
            &amp; <em>Sprints</em>
          </span>
        </h2>
        <p className="feature-copy">
          Discover conferences, workshops, and meetups from <em>Node</em>
        </p>
      </header>
      <div className="event-stack" data-scroll-reveal="cards" role="group" aria-label="Upcoming events">
        {logoLayers.map((logo, index) => {
          const position = (index - active + logoLayers.length) % logoLayers.length;
          return (
            <button
              key={index}
              className="event-card"
              type="button"
              data-position={position}
              style={{ "--position": position } as CSSProperties}
              aria-pressed={active === index}
              aria-label={`Event ${index + 1} of ${logoLayers.length}: NODE Zero-to-One AI Buildathon`}
              aria-describedby={`event-details-${index} event-location-${index}`}
              onClick={() => setActive(index)}
            >
              <span className="event-logo" aria-hidden="true">
                {logo.map((src, layer) => (
                  <img key={src} className={`event-logo-${logoSlots[layer]}`} src={src} alt="" />
                ))}
              </span>
              <span className="event-name">
                NODE Zero-to-One
                <br />
                AI Buildathon
              </span>
              <span className="event-details" id={`event-details-${index}`}>
                48 hours from problem statement to deployed prototype.
              </span>
              <img className="event-pin" src="/assets/c78ab6124eceda35.png" alt="" />
              <span className="event-location" id={`event-location-${index}`}>
                91springboard, Bengaluru &amp; Online
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
