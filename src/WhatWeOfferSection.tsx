import { useEffect, useRef, useState } from 'react';
import AmbientBackground from './components/AmbientBackground';
import KineticRibbon from './components/KineticRibbon.js';

const assetPathPrefix = '/assets';
const imgUniversity = `${assetPathPrefix}/242659c13368b01a.png`;
const imgHandshake = `${assetPathPrefix}/9937f4c99b150bbd.png`;
const imgEventAccepted = `${assetPathPrefix}/e28161cf251647e6.png`;
const imgBrain = `${assetPathPrefix}/7d5cb122c24f3c50.png`;
const imgProjectManagement = `${assetPathPrefix}/cbe9782bc7aa6ad7.png`;

type Offering = {
  id: string;
  icon: string;
  title: string;
  body: string[];
  value: string;
};

const offerings: Offering[] = [
  {
    id: 'community',
    icon: imgHandshake,
    title: 'Community & Networking',
    body: [
      'Connect with individuals from different academic backgrounds, interests and areas of expertise.',
      'Build meaningful relationships, exchange perspectives and discover people who share your curiosity.',
    ],
    value:
      'Expand your network, find potential collaborators and become part of a multidisciplinary environment.',
  },
  {
    id: 'events',
    icon: imgEventAccepted,
    title: 'Events & Workshops',
    body: [
      'Explore learning and interaction opportunities through workshops, sessions, discussions and community activities.',
      'These initiatives aim to encourage knowledge-sharing and provide opportunities to engage with new ideas.',
    ],
    value:
      'Discover new concepts, interact with others and explore areas beyond your usual learning environment.',
  },
  {
    id: 'resources',
    icon: imgBrain,
    title: 'Resources & Knowledge Sharing',
    body: [
      'Encourage the exchange of useful learning resources, insights and experiences within the community.',
    ],
    value: 'Discover new learning directions and benefit from shared knowledge.',
  },
  {
    id: 'projects',
    icon: imgProjectManagement,
    title: 'Project Building',
    body: [
      'Explore opportunities to turn ideas into practical experiments and collaborative projects.',
      'NODE aims to foster an environment where members can discuss concepts, find collaborators and work towards building something tangible.',
    ],
    value: 'Gain exposure to collaborative problem-solving and practical creation.',
  },
  {
    id: 'campus',
    icon: imgUniversity,
    title: 'Campus Network',
    body: [
      'Connect with individuals and communities across campuses through a growing network of student representatives and contributors.',
    ],
    value: 'Build connections beyond your own institution and help bring people together.',
  },
];

// Share of a viewport height the user scrolls to advance one tab.
const STEP_VH = 0.7;

export default function WhatWeOfferSection() {
  const [active, setActive] = useState(0);
  const current = offerings[active];
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<number | null>(null);
  const targetTimer = useRef<number>(0);

  // Page scroll drives the active tab while the section is pinned.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = trackRef.current;
      if (!el) return;
      const step = window.innerHeight * STEP_VH;
      const scrolled = -el.getBoundingClientRect().top;
      const index = Math.min(offerings.length - 1, Math.max(0, Math.round(scrolled / step)));
      if (targetRef.current !== null) {
        if (index !== targetRef.current) return;
        targetRef.current = null;
      }
      setActive(index);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = (i: number) => {
    const el = trackRef.current;
    setActive(i);
    if (!el) return;
    targetRef.current = i;
    window.clearTimeout(targetTimer.current);
    targetTimer.current = window.setTimeout(() => (targetRef.current = null), 1200);
    const top = el.getBoundingClientRect().top + window.scrollY + i * window.innerHeight * STEP_VH;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  const onRailKeyDown = (e: React.KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = Math.min(offerings.length - 1, Math.max(0, active + dir));
    goTo(next);
    railRef.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <section id="what-we-offer" className="w-full bg-[#0d0d0d] text-white" aria-label="What we offer">
      {/* Tall scroll track; the inner stage stays pinned while tabs advance. */}
      <div
        ref={trackRef}
        className="relative"
        style={{ height: `calc(100dvh + ${(offerings.length - 1) * STEP_VH * 100}dvh)` }}
      >
        <div className="sticky top-0 flex h-dvh w-full items-center overflow-hidden">
          <AmbientBackground />

          <div className="relative z-[2] mx-auto flex w-full max-w-[1100px] flex-col items-center px-6 py-10 text-center">
            <h2
              data-scroll-reveal="intro"
              className="font-['Lequire_DEMO',sans-serif] text-[clamp(28px,4.4vw,45.147px)] leading-[normal]"
            >
              what we <span className="text-[#73ffec]">offer</span>
            </h2>

            <div
              data-scroll-reveal="rise"
              className="mt-[clamp(24px,6dvh,52px)] max-w-[980px] font-['Google_Sans',sans-serif] text-[16px] leading-[1.35] space-y-2"
            >
              <p>
                Discover the possibilities of being part of an ecosystem designed around people,
                ideas and collaboration.
              </p>
              <p>
                NODE aims to create opportunities that help members connect with others, explore
                unfamiliar areas, develop practical skills and take their ideas forward.
              </p>
            </div>

            <div className="relative mt-[clamp(40px,11dvh,100px)] flex w-screen items-center justify-center">
              {/* Full-width 3D KineticRibbon behind icon tabs, softer overall and extra-dimmed behind icons */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-55"
                style={{
                  maskImage:
                    'radial-gradient(ellipse 340px 110px at 50% 50%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.3) 55%, rgba(0,0,0,1) 100%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 340px 110px at 50% 50%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.3) 55%, rgba(0,0,0,1) 100%)',
                }}
              >
                <KineticRibbon animationSpeed={1} backgroundOpacity={0} />
              </div>

              <div
                ref={railRef}
                onKeyDown={onRailKeyDown}
                role="group"
                aria-label="Offerings"
                data-scroll-reveal="rise"
                className="relative z-10 flex h-[90px] items-center justify-center gap-[clamp(20px,6vw,72px)]"
              >
                {offerings.map((o, i) => {
                  const selected = i === active;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      aria-label={o.title}
                      aria-pressed={selected}
                      aria-controls="offering-panel"
                      onClick={() => goTo(i)}
                      className={`group relative shrink-0 cursor-pointer rounded-xl transition-all duration-500 ease-out focus-visible:outline-[#73ffec] ${
                        selected
                          ? 'size-[clamp(64px,9vw,90px)] opacity-100'
                          : 'size-[clamp(34px,5vw,51px)] opacity-35 hover:opacity-70'
                      }`}
                    >
                      <img
                        alt=""
                        src={o.icon}
                        className="pointer-events-none absolute inset-0 size-full max-w-none object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.75)]"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id="offering-panel"
              aria-live="polite"
              key={current.id}
              className="offering-fade mt-[clamp(28px,6dvh,52px)] min-h-[200px] flex max-w-[705px] flex-col items-center"
            >
              <h3 className="font-['Google_Sans',sans-serif] text-[clamp(24px,3vw,29.978px)] leading-[normal] text-[#a6eee4]">
                {current.title}
              </h3>
              <div className="mt-[22px] font-['Google_Sans',sans-serif] text-[16px] leading-[1.35] space-y-2">
                {current.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="mt-[17px]">
                  <span className="font-bold text-[#73ffec]">Member Value:</span> {current.value}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
