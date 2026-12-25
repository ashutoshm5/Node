import { useEffect, useRef, type ReactNode } from 'react';
import EmeraldShapesCanvas from './components/EmeraldShapesCanvas';
import NodeLogo from './components/NodeLogo';
import './what-we-do.css';

const assetPathPrefix = '/assets';
const imgNodeMark = `${assetPathPrefix}/f08a5b4181aa3819.svg`;

const FLOATING_BADGES = [
  {
    id: 'analytics',
    label: 'Analytics',
    src: `${assetPathPrefix}/dea4a1816c92dea3.svg`,
    groupInset: 'inset-[12.5%_8.33%]',
    innerInset: 'inset-[-5%_-4.5%]',
    slotClass: 'wwd-badge-slot--analytics',
    floatDelay: '0s',
  },
  {
    id: 'community',
    label: 'Community & Networking',
    src: `${assetPathPrefix}/9a3e50c96737ac6b.svg`,
    groupInset: 'inset-[20.83%_4.17%_16.67%_4.17%]',
    innerInset: 'inset-[-6%_-4.09%]',
    slotClass: 'wwd-badge-slot--community',
    floatDelay: '-1.4s',
  },
  {
    id: 'ideation',
    label: 'Ideation',
    src: `${assetPathPrefix}/aa88bae6638cd0bb.svg`,
    groupInset: 'inset-[7.08%_23.75%_8.33%_23.75%]',
    innerInset: 'inset-[-4.43%_-7.14%]',
    slotClass: 'wwd-badge-slot--ideation',
    floatDelay: '-2.7s',
  },
  {
    id: 'target',
    label: 'Goals & Execution',
    src: `${assetPathPrefix}/b9da503ddff0cb43.svg`,
    groupInset: 'inset-[8.33%_8.33%_9.95%_9.95%]',
    innerInset: 'inset-[-4.59%]',
    slotClass: 'wwd-badge-slot--target',
    floatDelay: '-3.9s',
  },
  {
    id: 'code',
    label: 'Engineering & Code',
    src: `${assetPathPrefix}/d726674e52e11d1f.svg`,
    groupInset: 'inset-[12.5%_4.17%]',
    innerInset: 'inset-[-5%_-4.09%]',
    slotClass: 'wwd-badge-slot--code',
    floatDelay: '-5.1s',
  },
] as const;

const Hi = ({ children }: { children: ReactNode }) => (
  <span className="text-[#73ffec]">{children}</span>
);

function NodeMark() {
  return (
    <div className="relative h-[23.88px] w-[23px] shrink-0">
      <div className="absolute inset-[-15.39%_-24.48%_-19.37%_-22.01%]">
        <img alt="" className="block max-w-none size-full" src={imgNodeMark} />
      </div>
    </div>
  );
}

function RowLabel({ label }: { label: string }) {
  return (
    <h3 className="flex flex-col items-start md:items-end">
      <span className="font-body text-[16px] leading-[1.109] text-[#73ffec]">{label}</span>
      <span className="mt-1">
        <NodeLogo />
      </span>
    </h3>
  );
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number) {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

function easeInOutCubic(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

const TOTAL_DURATION = 13.4;

export default function WhatWeDoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef(0);

  // Direct DOM refs for 60fps synchronized choreography without React re-renders
  const whyStageRef = useRef<HTMLDivElement>(null);
  const whyBrandRef = useRef<HTMLDivElement>(null);
  const whyKickerRef = useRef<HTMLParagraphElement>(null);
  const whyLogoBoxRef = useRef<HTMLDivElement>(null);
  const whyCopyRef = useRef<HTMLParagraphElement>(null);

  const whatStageRef = useRef<HTMLDivElement>(null);
  const whatBrandRef = useRef<HTMLDivElement>(null);
  const whatKickerRef = useRef<HTMLParagraphElement>(null);
  const whatLogoBoxRef = useRef<HTMLDivElement>(null);
  const whatCopyRef = useRef<HTMLParagraphElement>(null);

  const finalStageRef = useRef<HTMLDivElement>(null);
  const finalHeadingRef = useRef<HTMLHeadingElement>(null);
  const finalTimelineRef = useRef<HTMLDivElement>(null);
  const finalBoundariesRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let started = false;
    let rafId = 0;
    let prevNow = 0;

    const applyChoreography = (t: number) => {
      const mobile = window.innerWidth < 768;
      const shiftPx = mobile ? 0 : window.innerWidth <= 960 ? -145 : -190;

      // --- STAGE 1: WHY NODE (t = 1.0 -> 5.7s) ---
      // Logo slides left (2.2 -> 3.15s) BEFORE data begins appearing (3.15 -> 4.0s)
      const whyIn = easeOutCubic((t - 1.0) / 0.85);
      const whyShift = easeInOutCubic((t - 2.2) / 0.95);
      const whyDataIn = easeOutCubic((t - 3.15) / 0.85);
      const whyOut = easeInOutCubic((t - 5.15) / 0.6);
      const whyOpacity = whyIn * (1 - whyOut);

      if (whyStageRef.current) {
        whyStageRef.current.style.opacity = String(whyOpacity);
        whyStageRef.current.style.visibility = whyOpacity > 0.002 ? 'visible' : 'hidden';
      }
      if (whyBrandRef.current) {
        const y = (1 - whyIn) * 20 - whyOut * 12;
        const s = 0.95 + 0.05 * whyIn - whyOut * 0.03;
        const x = shiftPx * whyShift;
        whyBrandRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      }
      if (whyKickerRef.current && whyLogoBoxRef.current) {
        // Compute exact left-edge alignment with the NODE wordmark
        const targetOffset = -(whyLogoBoxRef.current.offsetWidth - whyKickerRef.current.offsetWidth) / 2;
        const kickerShift = mobile ? 0 : targetOffset * whyShift;
        whyKickerRef.current.style.transform = `translate3d(${kickerShift}px, 0, 0)`;
      }
      if (whyCopyRef.current) {
        const copyOpacity = whyDataIn * (1 - whyOut);
        const copyX = (1 - whyDataIn) * 28;
        whyCopyRef.current.style.opacity = String(copyOpacity);
        whyCopyRef.current.style.transform = `translate3d(${copyX}px, 0, 0)`;
      }

      // --- STAGE 2: WHAT IS NODE (t = 6.4 -> 11.3s) ---
      // Logo slides left (7.6 -> 8.55s) BEFORE data begins appearing (8.55 -> 9.4s)
      const whatIn = easeOutCubic((t - 6.4) / 0.85);
      const whatShift = easeInOutCubic((t - 7.6) / 0.95);
      const whatDataIn = easeOutCubic((t - 8.55) / 0.85);
      const whatOut = easeInOutCubic((t - 10.6) / 0.7);
      const whatOpacity = whatIn * (1 - whatOut);

      if (whatStageRef.current) {
        whatStageRef.current.style.opacity = String(whatOpacity);
        whatStageRef.current.style.visibility = whatOpacity > 0.002 ? 'visible' : 'hidden';
      }
      if (whatBrandRef.current) {
        const y = (1 - whatIn) * 20 - whatOut * 12;
        const s = 0.95 + 0.05 * whatIn - whatOut * 0.04;
        const x = shiftPx * whatShift;
        whatBrandRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      }
      if (whatKickerRef.current && whatLogoBoxRef.current) {
        const targetOffset = -(whatLogoBoxRef.current.offsetWidth - whatKickerRef.current.offsetWidth) / 2;
        const kickerShift = mobile ? 0 : targetOffset * whatShift;
        whatKickerRef.current.style.transform = `translate3d(${kickerShift}px, 0, 0)`;
      }
      if (whatCopyRef.current) {
        const copyOpacity = whatDataIn * (1 - whatOut);
        const copyX = (1 - whatDataIn) * 28;
        whatCopyRef.current.style.opacity = String(copyOpacity);
        whatCopyRef.current.style.transform = `translate3d(${copyX}px, 0, 0)`;
      }

      // --- STAGE 3: FINAL FULL WHAT WE DO PAGE (t = 11.15 -> 13.1s, staggered gradual reveal) ---
      const finalBase = easeOutCubic((t - 11.15) / 1.05);
      const headP = easeOutCubic((t - 11.15) / 0.9);
      const lineP = easeOutCubic((t - 11.5) / 1.0);
      const boundP = easeOutCubic((t - 11.85) / 1.0);

      if (finalStageRef.current) {
        finalStageRef.current.style.opacity = String(finalBase);
        finalStageRef.current.style.pointerEvents = finalBase > 0.8 ? 'auto' : 'none';
      }
      if (finalHeadingRef.current) {
        finalHeadingRef.current.style.opacity = String(headP);
        finalHeadingRef.current.style.transform = `translate3d(0, ${(1 - headP) * 22}px, 0)`;
      }
      if (finalTimelineRef.current) {
        finalTimelineRef.current.style.opacity = String(lineP);
        finalTimelineRef.current.style.transform = `translate3d(0, ${(1 - lineP) * 26}px, 0)`;
      }
      if (finalBoundariesRef.current) {
        finalBoundariesRef.current.style.opacity = String(boundP);
        finalBoundariesRef.current.style.transform = `translate3d(0, ${(1 - boundP) * 24}px, 0)`;
      }

      badgeRefs.current.forEach((el, idx) => {
        if (!el) return;
        const p = easeOutCubic((t - (11.65 + idx * 0.14)) / 0.85);
        el.style.opacity = String(p);
        el.style.transform = `translate3d(0, ${(1 - p) * 14}px, 0) scale(${0.84 + 0.16 * p})`;
      });
    };

    if (reducedMotion.matches) {
      timelineRef.current = TOTAL_DURATION;
      applyChoreography(TOTAL_DURATION);
      return undefined;
    }

    // Initialize clean hidden state before scrolling into view
    applyChoreography(0);

    const tick = (now: number) => {
      if (prevNow) {
        const dt = Math.min(0.05, Math.max(0, (now - prevNow) / 1000));
        timelineRef.current = Math.min(TOTAL_DURATION, timelineRef.current + dt);
      }
      prevNow = now;
      applyChoreography(timelineRef.current);

      if (timelineRef.current < TOTAL_DURATION) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (started) return;
        if (entries.some((e) => e.isIntersecting)) {
          started = true;
          prevNow = performance.now();
          rafId = requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(section);

    const onResize = () => applyChoreography(timelineRef.current);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <section
      id="what-we-do"
      ref={sectionRef}
      className="wwd-section"
      aria-label="What we do"
    >
      {/* Top black dissolve to blend cleanly from ExecutionEngine */}
      <div aria-hidden="true" className="wwd-top-dissolve" />

      {/* Three.js GLSL SDF + Torus Knot 3D Shapes */}
      <EmeraldShapesCanvas timelineRef={timelineRef} />

      {/* Circular discipline icon badges around the final WHAT WE DO stage */}
      <div className="wwd-badges-layer" aria-hidden="true">
        {FLOATING_BADGES.map((badge, idx) => (
          <div
            key={badge.id}
            ref={(el) => {
              badgeRefs.current[idx] = el;
            }}
            className={`wwd-badge-slot ${badge.slotClass}`}
          >
            <div
              className="wwd-badge-circle"
              style={{ animationDelay: badge.floatDelay }}
              title={badge.label}
            >
              <div className="wwd-badge-linework">
                <div className={`absolute ${badge.groupInset}`}>
                  <div className={`absolute ${badge.innerInset}`}>
                    <img alt="" className="block max-w-none size-full" src={badge.src} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Animated Stage 1: Why NODE + data */}
      <div ref={whyStageRef} className="wwd-stage-overlay" aria-hidden="true">
        <div className="wwd-hero-row">
          <div ref={whyBrandRef} className="wwd-hero-brand">
            <p ref={whyKickerRef} className="wwd-hero-kicker">
              Why
            </p>
            <div ref={whyLogoBoxRef} className="wwd-logo-giant">
              <NodeLogo />
            </div>
          </div>
          <p ref={whyCopyRef} className="wwd-hero-copy">
            <Hi>NODE</Hi> aims to address this gap by creating a connected environment where people
            can discover one another,{' '}
            <Hi>share their interests and explore opportunities collectively.</Hi>
          </p>
        </div>
      </div>

      {/* Animated Stage 2: What is NODE + data */}
      <div ref={whatStageRef} className="wwd-stage-overlay" aria-hidden="true">
        <div className="wwd-hero-row">
          <div ref={whatBrandRef} className="wwd-hero-brand">
            <p ref={whatKickerRef} className="wwd-hero-kicker">
              What is
            </p>
            <div ref={whatLogoBoxRef} className="wwd-logo-giant">
              <NodeLogo />
            </div>
          </div>
          <p ref={whatCopyRef} className="wwd-hero-copy">
            <Hi>NODE</Hi> is an emerging <Hi>multidisciplinary community</Hi> designed to bring
            together <Hi>students, creators, innovators and aspiring builders.</Hi>
          </p>
        </div>
      </div>

      {/* Stage 3: Final Full WHAT WE DO Page */}
      <div ref={finalStageRef} className="wwd-final-stage">
        <h2 ref={finalHeadingRef} className="wwd-final-heading">
          what we <span className="text-[#73ffec]">do</span>
        </h2>

        <div ref={finalTimelineRef} className="wwd-final-timeline">
          <div className="wwd-timeline-row">
            <div className="md:pt-[14px]">
              <RowLabel label="What is" />
            </div>
            <div aria-hidden="true" className="wwd-timeline-rail-cell">
              <div className="wwd-timeline-stem wwd-timeline-stem--top" />
              <div className="my-[4px]">
                <NodeMark />
              </div>
              <div className="wwd-timeline-stem wwd-timeline-stem--grow" />
            </div>
            <div className="wwd-final-body md:pt-[22px] md:pb-10">
              <p>
                <Hi>NODE</Hi> is an emerging <Hi>multidisciplinary community</Hi> designed to bring
                together <Hi>students, creators, innovators and aspiring builders.</Hi>
              </p>
              <p>
                It aims to provide a shared space where people can connect beyond their{' '}
                <Hi>
                  academic disciplines, exchange knowledge, discover opportunities and explore
                  collaborative possibilities.
                </Hi>
              </p>
              <p>
                Connections that encourage individuals to <Hi>learn, experiment and build</Hi>{' '}
                together.
              </p>
            </div>
          </div>

          <div className="wwd-timeline-row">
            <div className="md:pt-[14px]">
              <RowLabel label="Why" />
            </div>
            <div aria-hidden="true" className="wwd-timeline-rail-cell">
              <div className="wwd-timeline-stem" style={{ height: '22px' }} />
              <div className="my-[4px]">
                <NodeMark />
              </div>
              <div className="wwd-timeline-stem wwd-timeline-stem--bottom" />
            </div>
            <div className="wwd-final-body md:pt-[22px]">
              <p>
                Students may have ideas but lack access to <Hi>collaborators</Hi>. Individuals may
                want to explore unfamiliar fields but struggle to find the right community. Talented
                people may work independently without realizing how much they could achieve
                together.
              </p>
              <p>
                <Hi>NODE</Hi> aims to address this gap by creating a connected environment where
                people can discover one another,{' '}
                <Hi>share their interests and explore opportunities collectively.</Hi>
              </p>
            </div>
          </div>
        </div>

        <div ref={finalBoundariesRef} className="wwd-final-boundaries">
          <h3 className="wwd-final-boundaries-title">
            A Community Without Disciplinary Boundaries
          </h3>
          <div className="wwd-final-boundaries-body">
            <p>
              A technology enthusiast might find inspiration through a designer. An entrepreneur
              might discover a potential collaborator in a researcher. A creative individual might
              bring a completely different perspective to a technical challenge.
            </p>
            <p>
              <Hi>NODE</Hi> aims to encourage these intersections.
              <br />
              The community welcomes diverse interests and perspectives, creating room for
              conversations and collaborations that might not otherwise happen.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
