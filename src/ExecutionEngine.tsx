import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import FeatureBackdrop from "./FeatureBackdrop";

const steps = [
  {
    label: "Connect",
    artwork: "connect",
    description: "Meet ambitious builders, designers, researchers, founders, and mentors across campuses and cities through verified NODE chapters.",
  },
  {
    label: "Collaborate",
    artwork: "collaborate",
    description: "Form accountable product squads inside structured departments and regional hubs with clear roles and shared ownership.",
  },
  {
    label: "Create",
    artwork: "create",
    description: "Turn raw ideas into validated prototypes, open-source tooling, research papers, and community-impact initiatives.",
  },
  {
    label: "Execute",
    artwork: "execute",
    description: "Ship consistently with Kanban sprint boards, milestone reviews, CIO alignment tracking, and expert mentor clinics.",
  },
  {
    label: "Grow",
    artwork: "grow",
    description: "Graduate top teams into the 2027 startup cohort, unlock fellowships, partner backing, and national summit stages.",
  },
] as const;

const initialStepIndex = 0;
const blocksPerStep = 6;
const degreesPerBlock = 5;
const blockCount = 360 / degreesPerBlock;
const outerRadius = 540;
const innerRadius = 455;
const halfBlockAngle = 4.15 / 2;

function point(radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return `${(radius * Math.cos(radians)).toFixed(2)} ${(radius * Math.sin(radians)).toFixed(2)}`;
}

const blocks = Array.from({ length: blockCount }, (_, index) => {
  const offset = index - blockCount / 2;
  const center = offset * degreesPerBlock - 90;
  const start = center - halfBlockAngle;
  const end = center + halfBlockAngle;

  return {
    offset,
    path: [
      `M ${point(outerRadius, start)}`,
      `A ${outerRadius} ${outerRadius} 0 0 1 ${point(outerRadius, end)}`,
      `L ${point(innerRadius, end)}`,
      `A ${innerRadius} ${innerRadius} 0 0 0 ${point(innerRadius, start)} Z`,
    ].join(" "),
  };
});

const rotationDuration = 400;

export default function ExecutionEngine() {
  const [active, setActive] = useState(initialStepIndex);
  const rotorRef = useRef<SVGGElement>(null);
  const activeIndex = useRef(initialStepIndex);
  const angle = useRef(0);
  const animationFrame = useRef<number | null>(null);

  const goToStep = useCallback((next: number) => {
    const rotor = rotorRef.current;
    if (!rotor || !steps[next] || next === activeIndex.current) return;
    if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);

    const startAngle = angle.current;
    const endAngle = (initialStepIndex - next) * blocksPerStep * degreesPerBlock;
    let litBlock = Math.round(-startAngle / degreesPerBlock) + blockCount / 2;
    activeIndex.current = next;
    setActive(next);

    const draw = (rotation: number) => {
      angle.current = rotation;
      // Paths and rotation share the same center in SVG user coordinates.
      rotor.setAttribute("transform", `rotate(${rotation} 0 0)`);
      const blockAtTop = Math.round(-rotation / degreesPerBlock) + blockCount / 2;
      if (blockAtTop === litBlock) return;

      rotor.children[litBlock].setAttribute("data-active", "false");
      rotor.children[blockAtTop].setAttribute("data-active", "true");
      litBlock = blockAtTop;
    };

    function finish() {
      draw(endAngle);
      animationFrame.current = null;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const startTime = performance.now();
    function animate(now: number) {
      const progress = Math.min(1, (now - startTime) / rotationDuration);
      if (progress >= 1) {
        finish();
        return;
      }

      const eased = (1 - Math.cos(progress * Math.PI)) / 2;
      draw(startAngle + (endAngle - startAngle) * eased);
      animationFrame.current = requestAnimationFrame(animate);
    }
    animationFrame.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => () => {
    if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const previous = ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key);
    const next = ["ArrowRight", "ArrowDown", "PageDown"].includes(event.key);
    if (!previous && !next) return;

    const target = activeIndex.current + (previous ? -1 : 1);
    if (!steps[target]) return;
    event.preventDefault();
    goToStep(target);
  }

  return (
    <section
      className="feature-screen engine-screen"
      id="execution-engine"
      aria-labelledby="execution-engine-title"
    >
      <FeatureBackdrop variant="execution" />
      <header className="feature-intro engine-intro" data-scroll-reveal="intro">
        <h2 className="feature-title" id="execution-engine-title">
          How NODE turns <em>ambition</em> into <em>action</em>
        </h2>
        <p className="feature-copy">
          Explore the five-step <em>NODE</em> execution engine.
        </p>
      </header>
      <div
        className="engine-callout"
        aria-live="polite"
        aria-atomic="true"
      >
        {steps.map((step, index) => (
          <div
            className="engine-step"
            data-current={index === active}
            aria-hidden={index !== active}
            key={step.label}
          >
            <h3>
              <img src={`/assets/execution-engine/${step.artwork}.svg?theme=aqua-v2`} alt={step.label} />
            </h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
      <div
        className="engine-controls"
        role="group"
        aria-label="Execution engine navigation"
        onKeyDown={handleKeyDown}
      >
        <div className="engine-step-buttons">
          {steps.map((step, index) => (
            <button
              key={step.label}
              type="button"
              aria-current={index === active ? "step" : undefined}
              onClick={() => goToStep(index)}
            >
              {step.label}
            </button>
          ))}
        </div>
        <div className="engine-step-arrows">
          <button
            type="button"
            aria-label={steps[active - 1] ? 'Previous step: ' + steps[active - 1].label : 'Previous step'}
            aria-disabled={active === 0}
            onClick={() => goToStep(activeIndex.current - 1)}
          >
            <span aria-hidden="true">←</span>
            {steps[active - 1]?.label ?? "Previous"}
          </button>
          <button
            type="button"
            aria-label={steps[active + 1] ? 'Next step: ' + steps[active + 1].label : 'Next step'}
            aria-disabled={active === steps.length - 1}
            onClick={() => goToStep(activeIndex.current + 1)}
          >
            {steps[active + 1]?.label ?? "Next"}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <div
        className="engine-dial"
        data-scroll-reveal="rise"
        role="group"
        tabIndex={0}
        aria-label="Execution engine steps. Use the arrow keys to change steps."
        onKeyDown={handleKeyDown}
      >
        <svg className="engine-ring" viewBox="-540 -540 1080 1080" aria-hidden="true">
          <g ref={rotorRef}>
            {blocks.map((block) => (
              <path
                className="engine-block"
                data-active={block.offset === 0}
                d={block.path}
                key={block.offset}
              />
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
