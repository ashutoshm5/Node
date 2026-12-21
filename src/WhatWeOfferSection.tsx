import AmbientBackground from './components/AmbientBackground';
import './what-we-offer.css';

const A = '/assets';

const CAMPUS_GRID_CELLS = [
  // Row 1
  { inset: '12.74% 68.82% 75.55% 12.8%', src: `${A}/a52805156e80c228.svg` },
  { inset: '12.74% 50.15% 75.55% 31.47%', src: `${A}/1c3f55fbd54f9e42.svg` },
  { inset: '12.74% 31.47% 75.55% 50.15%', src: `${A}/ed703031cfc9a108.svg` },
  { inset: '12.74% 12.8% 75.55% 68.82%', src: `${A}/b8d489a844475f05.svg` },
  // Row 2
  { inset: '24.64% 68.82% 63.64% 12.8%', src: `${A}/73dc849fecf5faf6.svg` },
  { inset: '24.64% 50.15% 63.64% 31.47%', src: `${A}/bf77ffedf5af8659.svg` },
  { inset: '24.64% 31.47% 63.64% 50.15%', src: `${A}/ce51513298f3e390.svg` },
  { inset: '24.64% 12.8% 63.64% 68.82%', src: `${A}/c1a0e25720c1c65c.svg` },
  // Row 3
  { inset: '36.54% 68.82% 51.74% 12.8%', src: `${A}/6cf769360fc6c11d.svg` },
  { inset: '36.54% 50.15% 51.74% 31.47%', src: `${A}/9c0b5298f8f595f9.svg` },
  { inset: '36.54% 31.47% 51.74% 50.15%', src: `${A}/4ba3b3539eb32ba9.svg` },
  { inset: '36.54% 12.8% 51.74% 68.82%', src: `${A}/ec4643cd1bad9b15.svg` },
  // Row 4
  { inset: '48.45% 68.82% 39.84% 12.8%', src: `${A}/8f6954e54bbcf471.svg` },
  { inset: '48.45% 50.15% 39.84% 31.47%', src: `${A}/b5355b86498632be.svg` },
  { inset: '48.45% 31.47% 39.84% 50.15%', src: `${A}/be55344f99bf7bfc.svg` },
  { inset: '48.45% 12.8% 39.84% 68.82%', src: `${A}/588dd153bb8fc900.svg` },
] as const;

const PROJECT_LAYERS = [
  { inset: '39.85% 9.69% 38.23% 9.69%', src: `${A}/fc5dfefd9999d365.svg` },
  { inset: '32.48% 9.69% 45.6% 9.69%', src: `${A}/c428aa5786519182.svg` },
  { inset: '25.11% 9.69% 52.97% 9.69%', src: `${A}/f9317d7de9bc4950.svg` },
  { inset: '17.75% 9.69% 60.34% 9.69%', src: `${A}/10ef8ea0d295b502.svg` },
  { inset: '10.38% 9.69% 67.71% 9.69%', src: `${A}/4fbbb4c439d59e14.svg` },
] as const;

function Pass01Community() {
  return (
    <div className="wwo-pass-card">
      <img alt="" className="wwo-svg-fill" src={`${A}/50dd29fb84a43a03.svg`} />
      <div style={{ position: 'absolute', inset: '19.07% 7.32% 46.17% 7.32%' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/6ea3cb14187006c7.svg`} />
      </div>
      <div className="wwo-perforation">
        <div className="wwo-perforation-inner">
          <img alt="" className="wwo-svg-fill" src={`${A}/69ba64bc714dc2f1.svg`} />
        </div>
      </div>
      <div className="wwo-barcode" style={{ width: '63.025px', left: 'calc(50% + 0.08px)' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/aa40c8d52bfece9b.svg`} />
      </div>
      <p className="wwo-pass-code" style={{ color: '#0b271e' }}>
        NODE
      </p>
      <div className="wwo-pass-title" style={{ color: '#0b271e', left: 'calc(50% + 0.07px)' }}>
        <p>Community &amp;</p>
        <p>Networking</p>
      </div>
    </div>
  );
}

function Pass02Events() {
  return (
    <div className="wwo-pass-card">
      <img alt="" className="wwo-svg-fill" src={`${A}/3ca13f351d88603f.svg`} />
      <div style={{ position: 'absolute', inset: '12.27% 12.06% 39.37% 12.06%' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/74a1eb7172955cb4.svg`} />
      </div>
      <div className="wwo-perforation">
        <div className="wwo-perforation-inner">
          <img alt="" className="wwo-svg-fill" src={`${A}/3ad03e5ca7c5c12d.svg`} />
        </div>
      </div>
      <div className="wwo-barcode" style={{ width: '64.95px', left: 'calc(50% - 0.48px)' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/ad833c6d9c1310cd.svg`} />
      </div>
      <p className="wwo-pass-code" style={{ color: '#a4ffd5' }}>
        NODE
      </p>
      <div className="wwo-pass-title" style={{ color: '#a4ffd5', left: 'calc(50% - 0.95px)' }}>
        <p>Events &amp;</p>
        <p>Workshops</p>
      </div>
    </div>
  );
}

function Pass05Projects() {
  return (
    <div className="wwo-pass-card">
      <img alt="" className="wwo-svg-fill" src={`${A}/12db87433b63730c.svg`} />
      {PROJECT_LAYERS.map((layer) => (
        <div key={layer.src} style={{ position: 'absolute', inset: layer.inset }}>
          <div style={{ position: 'absolute', inset: '-2.34%' }}>
            <img alt="" className="wwo-svg-fill" src={layer.src} />
          </div>
        </div>
      ))}
      <div className="wwo-perforation">
        <div className="wwo-perforation-inner">
          <img alt="" className="wwo-svg-fill" src={`${A}/b442ead1dc164067.svg`} />
        </div>
      </div>
      <div className="wwo-barcode" style={{ width: '64.649px', left: 'calc(50% - 0.15px)' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/6a7daffbcc00b982.svg`} />
      </div>
      <p className="wwo-pass-code" style={{ color: '#02362d' }}>
        NODE
      </p>
      <div className="wwo-pass-title" style={{ color: '#02362d', left: 'calc(50% + 0.03px)' }}>
        <p>Project</p>
        <p>Building</p>
      </div>
    </div>
  );
}

function Pass04Resources() {
  return (
    <div className="wwo-pass-card">
      <img alt="" className="wwo-svg-fill" src={`${A}/6aa5c7b6bc62333b.svg`} />
      <div style={{ position: 'absolute', inset: '11.41% 17.66% 38.36% 17.66%' }}>
        <div style={{ position: 'absolute', inset: '-0.42% -0.68% -0.2% -0.71%' }}>
          <img alt="" className="wwo-svg-fill" src={`${A}/61b2425b2a20f32b.svg`} />
        </div>
      </div>
      <div className="wwo-perforation">
        <div className="wwo-perforation-inner">
          <img alt="" className="wwo-svg-fill" src={`${A}/b70d601d44bbe5ed.svg`} />
        </div>
      </div>
      <div className="wwo-barcode" style={{ width: '63.446px', left: 'calc(50% - 0.27px)' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/87eaea7f94792326.svg`} />
      </div>
      <p className="wwo-pass-code" style={{ color: '#a6ffef' }}>
        NODE
      </p>
      <div
        className="wwo-pass-title wwo-pass-title--resources"
        style={{ color: '#a6ffef', left: 'calc(50% - 0.49px)' }}
      >
        <p>Resources &amp;</p>
        <p>Knowledge Sharing</p>
      </div>
    </div>
  );
}

function Pass06Campus() {
  return (
    <div className="wwo-pass-card wwo-pass-card--campus">
      <img alt="" className="wwo-svg-fill" src={`${A}/de4a397a51c832de.svg`} />
      {CAMPUS_GRID_CELLS.map((cell) => (
        <div key={cell.src} style={{ position: 'absolute', inset: cell.inset }}>
          <img alt="" className="wwo-svg-fill" src={cell.src} />
        </div>
      ))}
      <div className="wwo-perforation">
        <div className="wwo-perforation-inner wwo-perforation-inner--campus">
          <img alt="" className="wwo-svg-fill" src={`${A}/223edcb22b6a8cb9.svg`} />
        </div>
      </div>
      <div className="wwo-barcode" style={{ width: '64.307px', left: 'calc(50% + 0.18px)' }}>
        <img alt="" className="wwo-svg-fill" src={`${A}/a6ad0353b62a6e37.svg`} />
      </div>
      <p className="wwo-pass-code wwo-pass-code--campus" style={{ color: '#143c30' }}>
        NODE
      </p>
      <div
        className="wwo-pass-title wwo-pass-title--campus"
        style={{ color: '#143c30', left: 'calc(50% + 0.03px)' }}
      >
        <p>Campus</p>
        <p>Network</p>
      </div>
    </div>
  );
}

export default function WhatWeOfferSection() {
  return (
    <section id="what-we-offer" className="wwo-section" aria-label="What we offer">
      <AmbientBackground />

      <div className="wwo-stage">
        <header className="wwo-header" data-scroll-reveal="intro">
          <h2 className="wwo-heading">
            what we <span className="wwo-accent">offer</span>
          </h2>

          <p className="wwo-intro">
            <span>
              Discover the possibilities of being part of an ecosystem designed around people,
              ideas and collaboration.
            </span>
            <span>
              NODE aims to create opportunities that help members connect with others, explore
              unfamiliar areas, develop practical skills and take their ideas forward.
            </span>
          </p>
        </header>

        <div className="wwo-cards-grid">
          <article className="wwo-column" data-scroll-reveal="rise">
            <Pass01Community />
            <p className="wwo-caption">
              Connect with individuals from different academic backgrounds, interests and areas of
              expertise.
            </p>
          </article>

          <article className="wwo-column" data-scroll-reveal="rise">
            <Pass02Events />
            <p className="wwo-caption">
              Explore learning and interaction opportunities through workshops, sessions,
              discussions and community activities.
            </p>
          </article>

          <article className="wwo-column" data-scroll-reveal="rise">
            <Pass05Projects />
            <p className="wwo-caption">
              NODE aims to foster an environment where members can discuss concepts, find
              collaborators and work towards building something tangible.
            </p>
          </article>

          <article className="wwo-column" data-scroll-reveal="rise">
            <Pass04Resources />
            <p className="wwo-caption">
              Encourage the exchange of useful learning resources, insights and experiences within
              the community.
            </p>
          </article>

          <article className="wwo-column wwo-column--campus" data-scroll-reveal="rise">
            <Pass06Campus />
            <p className="wwo-caption">
              Connect with individuals and communities across campuses through a growing network of
              student representatives and contributors.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
