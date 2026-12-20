import { useRef, useState } from 'react';
import AmbientBackground from './components/AmbientBackground';

const assetPathPrefix = '/assets';
const dividers = `${assetPathPrefix}/b2c5db23b4e5b3cb.svg`;

const faqs = [
  [
    'What is NODE?',
    'NODE is an emerging multidisciplinary community that aims to bring together students, creators, innovators and builders to connect, share ideas and explore collaborative opportunities.',
  ],
  [
    'What is the purpose of NODE?',
    'NODE aims to make meaningful connections and opportunities more accessible by creating a shared environment for learning, networking and collaboration.',
  ],
  [
    'What does Connect. Build. Launch. mean?',
    'It represents the philosophy behind NODE: connect with people, work together to develop ideas and take those ideas forward.',
  ],
  [
    'Is NODE limited to a particular academic field?',
    'No. NODE aims to encourage participation across different disciplines, backgrounds and areas of interest.',
  ],
  [
    'Who can join NODE?',
    'NODE is intended for students, creators, innovators and aspiring builders interested in connecting and collaborating. Final eligibility requirements are subject to confirmation.',
  ],
  [
    'How can I become a member?',
    'You can express your interest through the official membership application channel. The final application process will be shared through the website.',
  ],
  [
    'Do I need to have a project or an idea before joining?',
    'No. You can join with an interest in learning, connecting and exploring. Having an established project is not a stated prerequisite.',
  ],
  [
    'What happens after I submit my application?',
    'You should follow the official communication channel for application updates and any further onboarding instructions. The exact process is to be confirmed.',
  ],
  [
    'What is the NODE Campus Ambassador Program?',
    'It is an initiative intended to build a campus-level network of student representatives who help introduce NODE and encourage community participation.',
  ],
  [
    'What does a Campus Ambassador do?',
    'Ambassadors help build awareness, connect interested students with NODE and support relevant community initiatives.',
  ],
  [
    'Can I collaborate with NODE?',
    'Individuals and organisations interested in meaningful collaborations can reach out through the official contact channel.',
  ],
  [
    'How can I contact NODE?',
    'You can reach NODE through its official email address, contact form or verified social media channels once these are published on the website.',
  ],
  [
    'Where can I find the latest updates?',
    "Follow NODE's official communication channels for announcements, events, opportunities and community updates.",
  ],
] as const;

const dividerOffsets = [0, 44, 88, 132, 176, 220, 264, 308, 352, 396, 432, 468, 504];

function Divider({ index }: { index: number }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-px overflow-hidden ${failed ? 'bg-[#73ffec]/15' : ''}`}
    >
      {!failed && (
        <img
          alt=""
          src={dividers}
          onError={() => setFailed(true)}
          className="absolute left-1/2 max-w-none -translate-x-1/2"
          style={{ top: -dividerOffsets[index] }}
        />
      )}
    </div>
  );
}

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const lastHovered = useRef<number | null>(null);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="relative isolate min-h-dvh overflow-x-clip bg-[#0d0d0d] px-5 pt-12 pb-20 text-white sm:pt-[89px]"
    >
      <AmbientBackground />

      <div className="relative z-10">
        <h2
          id="faq-title"
          data-scroll-reveal="intro"
          className="text-center font-display text-[clamp(1.5rem,3.53vw,45.147px)] leading-normal font-normal tracking-[0.08em]"
        >
          frequently asked questIons
        </h2>

        <div
          data-scroll-reveal="rise"
          className="mx-auto mt-6 w-full max-w-[732.5px] font-sans sm:mt-[17px] sm:translate-x-[2.25px]"
          onPointerLeave={() => {
            lastHovered.current = null;
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && openIndex !== null) {
              event.stopPropagation();
              setOpenIndex(null);
            }
          }}
        >
          {faqs.map(([question, answer], index) => {
            const open = openIndex === index;

            return (
              <div key={question}>
                <h3>
                  <button
                    type="button"
                    id={`faq-question-${index}`}
                    aria-expanded={open}
                    aria-controls={`faq-answer-${index}`}
                    onPointerMove={(event) => {
                      if (event.pointerType === 'mouse' && lastHovered.current !== index) {
                        lastHovered.current = index;
                        setOpenIndex(index);
                      }
                    }}
                    onClick={(event) => {
                      const nativeEvent = event.nativeEvent;
                      if (
                        event.detail > 0 &&
                        'pointerType' in nativeEvent &&
                        nativeEvent.pointerType === 'mouse'
                      ) {
                        setOpenIndex(index);
                      } else {
                        setOpenIndex((current) => (current === index ? null : index));
                      }
                    }}
                    className="min-h-11 w-full cursor-pointer rounded-sm px-3 py-2 text-center text-base leading-[1.06] font-normal outline-offset-[-3px] hover:text-[#affff1] focus-visible:outline-2 focus-visible:outline-[#affff1] aria-expanded:text-[#affff1]"
                  >
                    {question}
                  </button>
                </h3>
                <div
                  id={`faq-answer-${index}`}
                  aria-hidden={!open}
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <p className="mx-auto max-w-[60ch] px-4 pt-1 pb-4 text-center text-[15px] leading-relaxed text-[#c9d8d5]">
                      {answer}
                    </p>
                  </div>
                </div>
                <Divider index={index} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
