import { useEffect, useRef } from 'react';
import OrbitalGlassDiscs from './components/OrbitalGlassDiscs.js';
import './vision-mission.css';

function StylizedO() {
  return <span className="vm-accent">o</span>;
}

export default function VisionMissionSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const NodeAmbient = (window as unknown as { NodeAmbient?: new (el: HTMLElement, opts?: Record<string, unknown>) => { destroy: () => void } }).NodeAmbient;
    if (!el || typeof NodeAmbient !== 'function') return undefined;

    const ambient = new NodeAmbient(el, {
      speed: 1,
      brightness: 1,
      colorIntensity: 1,
      distortion: 1,
      noiseFrequency: 1,
      grain: 0.85,
      highlightX: 0.82,
      highlightY: 0.68,
      highlightStrength: 0.18,
    });

    return () => {
      ambient.destroy();
    };
  }, []);

  return (
    <section
      id="about-us"
      ref={sectionRef}
      className="vm-about-section"
      aria-label="Vision, Mission and Impact"
    >
      {/* 3D Orbital Glass Discs */}
      <div className="vm-orbital-layer" aria-hidden="true" data-scroll-reveal="rise">
        <OrbitalGlassDiscs
          discCount={10}
          rotationSpeed={1}
          glassTransparency={0.85}
          reflectionIntensity={0.85}
          materialColors={{
            shadow: '#000c0a',
            emerald: '#02201c',
            turquoise: '#045a4d',
            aqua: '#06473d',
            highlight: '#59d6c1',
          }}
          backgroundTransparency={true}
        />
      </div>

      {/* Foreground Typography & Copy */}
      <div className="vm-content-wrapper">
        <div className="vm-vision-mission-group" aria-label="Vision and Mission">
          <div className="vm-block" data-scroll-reveal="intro">
            <h2 className="vm-heading" aria-label="VISION">
              vIsI<StylizedO />n
            </h2>
            <div>
              <p className="vm-copy">
                To build a connected, multidisciplinary ecosystem where individuals can discover
                opportunities, exchange ideas and collaborate across boundaries to create meaningful
                impact.
              </p>
              <p className="vm-copy">
                We envision a future where access to the right people, knowledge and opportunities
                enables more individuals to transform their curiosity into meaningful contributions.
              </p>
            </div>
          </div>

          <div className="vm-block" data-scroll-reveal="intro">
            <h2 className="vm-heading" aria-label="MISSION">
              mIssI<StylizedO />n
            </h2>
            <p className="vm-copy">
              To bring students, creators, innovators and builders together through a collaborative
              community that encourages learning, meaningful connections and practical exploration.
            </p>
          </div>
        </div>

        <div
          className="vm-impact-section"
          aria-label="The Impact We Want to Create"
          data-scroll-reveal="intro"
        >
          <h2 className="vm-impact-heading">The Impact We Want to Create</h2>
          <p className="vm-impact-copy">
            We aim to connect people from different backgrounds, encourage collaboration and enable
            individuals to explore new fields, ideas and possibilities. We support a culture of{' '}
            <span className="vm-accent">experimentation, project development</span> and turning ideas
            into action while making{' '}
            <span className="vm-accent">
              communities, knowledge and opportunities more accessible across campuses and
              disciplines.
            </span>
          </p>
          <p className="vm-impact-copy">
            We want individuals to move from working independently to collaborating and from
            searching for opportunities to becoming active contributors within a larger ecosystem.
            For us, success is about the ideas explored, collaborations initiated and meaningful
            work created through those connections.
          </p>
        </div>
      </div>
    </section>
  );
}
