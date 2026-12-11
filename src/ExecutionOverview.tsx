import "./execution-overview.css";

export default function ExecutionOverview() {
  return (
    <section
      className="feature-screen execution-screen"
      id="execution"
      aria-labelledby="execution-title"
    >
      <div className="feature-backdrop" aria-hidden="true">
        <img
          className="node-background absolute max-w-none"
          src="/assets/5505c6f59aa07770.svg"
          alt=""
        />
      </div>
      <header className="feature-intro execution-intro" data-scroll-reveal="intro">
        <h2 className="feature-title" id="execution-title">
          Built for <em>Execution</em>
          <br />
          Not Passive <em>Conversation</em>
        </h2>
        <p className="feature-copy">
          <em>NODE</em> is not simply an event club or chat group. It is an execution-first digital
          and physical operating system connecting students, engineers, designers, researchers,
          mentors, startups, and sponsors across India into accountable squads that ship{" "}
          <em>real products.</em>
        </p>
      </header>
      <div className="execution-layout">
        <div className="execution-art" data-scroll-reveal="rise">
          <p className="execution-motto">
            One vision
            <br />
            One strategy
            <br />
            One commitment
          </p>
          <figure className="execution-photo execution-photo-lower">
            <img
              src="/assets/175925e78bb1b7a7.png"
              alt="Builders collaborating around a workshop table"
            />
          </figure>
          <figure className="execution-photo execution-photo-upper">
            <img
              src="/assets/3e62fdd1e66a6b37.png"
              alt="A facilitator presenting ideas to a group"
            />
          </figure>
          <img className="execution-path" src="/assets/36815f64feb5717e.svg" alt="" />
        </div>
        <div className="execution-notes">
          <article className="execution-note note-impact" data-scroll-reveal="rise">
            <h3>Connected Impact at Scale</h3>
            <p>
              Build a connected ecosystem where ideas, people, opportunities, and execution come
              together to create meaningful impact.
            </p>
          </article>
          <article className="execution-note note-ventures" data-scroll-reveal="rise">
            <h3>From Ideas to Shipped Ventures</h3>
            <p>
              Bridge the gap between concept and launch through hands-on meetups, team building, and
              real-world collaboration—turning raw ideas into scalable projects and startups.
            </p>
          </article>
          <article className="execution-note note-builders" data-scroll-reveal="rise">
            <h3>Empowering Builders &amp; Founders</h3>
            <p>
              Empower individuals through collaboration, mentorship, resources, technology, and
              opportunities—transforming talent into creators, leaders, innovators, and
              entrepreneurs.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
