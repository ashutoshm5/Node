import { useEffect, useRef, type ReactNode } from 'react';
import NodeLogo from './components/NodeLogo';

const assetPathPrefix = '/assets';
const imgCube = `${assetPathPrefix}/0113768831a595fa.png`;
const imgLine7 = `${assetPathPrefix}/c6b5afd81992462d.svg`;
const imgLine8 = `${assetPathPrefix}/2cbf3d06dc536a76.svg`;
const imgLine9 = `${assetPathPrefix}/5fa6b57f663835cd.svg`;
const imgNodeMark = `${assetPathPrefix}/f08a5b4181aa3819.svg`;

const Hi = ({ children }: { children: ReactNode }) => (
  <span className="text-[#73ffec]">{children}</span>
);

const gradientText =
  'bg-clip-text bg-gradient-to-b from-white to-[#93fff1b5] text-transparent';

function Line({ src, height }: { src: string; height: number }) {
  return (
    <div className="relative w-0" style={{ height }}>
      <div className="absolute inset-[0_-0.5px]">
        <img alt="" className="block max-w-none size-full" src={src} />
      </div>
    </div>
  );
}

function NodeMark() {
  return (
    <div className="relative h-[23.88px] w-[23px]">
      <div className="absolute inset-[-15.39%_-24.48%_-19.37%_-22.01%]">
        <img alt="" className="block max-w-none size-full" src={imgNodeMark} />
      </div>
    </div>
  );
}

function RowLabel({ label }: { label: string }) {
  return (
    <h2 className="flex flex-col items-start lg:items-end">
      <span className="font-body text-[16px] leading-[1.109] text-[#73ffec]">{label}</span>
      <span className="mt-1">
        <NodeLogo />
      </span>
    </h2>
  );
}

const bodyText = 'font-body text-[15px] leading-[1.45] text-white space-y-[16px]';

export default function WhatWeDoSection() {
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
      id="what-we-do"
      ref={sectionRef}
      className="relative min-h-dvh w-full overflow-hidden bg-[#0d0d0d] text-white"
      aria-label="What we do"
    >
      {/* Smooth black dissolve at upper edge to blend from ExecutionEngine */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[200px]"
        style={{
          background:
            'linear-gradient(to bottom, #000000 0%, rgba(0, 0, 0, 0.72) 42%, transparent 100%)',
        }}
      />

      {/* Cube — evenly cropped at bottom-right edge of section */}
      <div
        aria-hidden="true"
        data-scroll-reveal="rise"
        className="pointer-events-none absolute bottom-[-95px] right-[-95px] z-10 size-[360px] lg:bottom-[-140px] lg:right-[-140px] lg:size-[520px]"
      >
        <img alt="" className="absolute inset-0 max-w-none object-cover size-full" src={imgCube} />
      </div>

      <div className="relative z-10 min-h-[832px] w-full px-[clamp(37px,7.9vw,101px)] pb-[260px] pt-16 lg:pb-[120px] lg:pt-[88px]">
        <div className="relative flex flex-col-reverse gap-14 lg:flex-row lg:justify-between lg:gap-8">
          {/* What is / Why */}
          <section className="lg:mt-[41.5px] grid grid-cols-1 gap-y-10 md:grid-cols-[109px_23px_minmax(0,491px)] md:gap-x-[35px] md:gap-y-0 md:grid-rows-[177.5px_auto]">
            <div
              aria-hidden="true"
              data-scroll-reveal="rise"
              className="hidden md:col-start-2 md:row-span-2 md:row-start-1 md:flex md:flex-col md:items-center"
            >
              <Line src={imgLine7} height={20} />
              <div className="mt-[3.5px]">
                <NodeMark />
              </div>
              <div className="mt-[4.12px]">
                <Line src={imgLine8} height={145.5} />
              </div>
              <div className="mt-[3.5px]">
                <NodeMark />
              </div>
              <div className="mt-[4.12px]">
                <Line src={imgLine9} height={122.5} />
              </div>
            </div>

            <div className="md:col-start-1 md:row-start-1 md:pt-[0.5px]" data-scroll-reveal="rise">
              <RowLabel label="What is" />
            </div>
            <div
              className={`${bodyText} md:col-start-3 md:row-start-1 md:pt-[18.5px]`}
              data-scroll-reveal="rise"
            >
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

            <div className="md:col-start-1 md:row-start-2" data-scroll-reveal="rise">
              <RowLabel label="Why" />
            </div>
            <div
              className={`${bodyText} md:col-start-3 md:row-start-2 md:pt-[19px]`}
              data-scroll-reveal="rise"
            >
              <p>
                Opportunities often exist, but discovering them, finding the right people and taking
                the first step can be challenging.
              </p>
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
          </section>

          {/* What we do */}
          <aside
            className="flex flex-col items-start text-left lg:items-end lg:text-right"
            data-scroll-reveal="intro"
          >
            <h1 className="font-display text-[34px] leading-[normal] text-white sm:text-[45.147px]">
              what we <span className="text-[#73ffec]">do</span>
            </h1>
            <p className="mt-[29px] w-[280px] max-w-full text-[16px] font-medium leading-[normal] text-[#73ffec]">
              <span className="text-white">A </span>Community{' '}
              <span className="text-white">Built Around</span> Connection, Curiosity
              <span className="text-white"> and</span> Creation.
            </p>
            <div
              data-scroll-reveal="rise"
              className={`mt-10 text-[26.625px] font-medium leading-[normal] whitespace-nowrap lg:mt-[131px] ${gradientText}`}
            >
              <p>One vision</p>
              <p>One strategy</p>
              <p>One commitment</p>
            </div>
          </aside>
        </div>

        {/* Boundaries */}
        <section
          className="relative mt-16 max-w-[850px] lg:ml-[3px] lg:mt-[67.5px]"
          data-scroll-reveal="intro"
        >
          <h2 className={`text-[26px] font-bold leading-[normal] ${gradientText}`}>
            A Community Without Disciplinary Boundaries
          </h2>
          <div className={`${bodyText} mt-[5.6px] max-w-[790px]`}>
            <p>
              <Hi>Innovation</Hi> rarely happens within a single field.
            </p>
            <p>
              A technology enthusiast might find inspiration through a designer. An entrepreneur
              might discover a potential collaborator in a researcher. A creative individual might
              bring a completely different perspective to a technical challenge.
            </p>
            <div>
              <p>
                <Hi>NODE</Hi> aims to encourage these intersections.
              </p>
              <p>
                The community welcomes diverse interests and perspectives, creating room for
                conversations and collaborations that might not otherwise happen.
              </p>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
