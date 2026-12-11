import NodeLogo from "./NodeLogo";
import "./site-footer.css";

const contactEmail = "connect@node-ecosystem.org";
const contactHref = `mailto:${contactEmail}`;

const linkGroups = [
  {
    title: "Ecosystem",
    links: [
      { label: "About NODE", href: "#execution" },
      { label: "How NODE Connects", href: "#execution-engine" },
      { label: "Departments" },
      { label: "India Chapters Map" },
      { label: "Projects & Startups" },
    ],
  },
  {
    title: "Participate",
    links: [
      { label: "Events & Hackathons", href: "#events" },
      { label: "Opportunity Board" },
      { label: "Community & Stories" },
      { label: "Resource Library" },
      { label: "Apply for Membership" },
      { label: "Track Application" },
    ],
  },
  {
    title: "Connect & Support",
    links: [
      { label: "Contact & Partnerships", href: contactHref },
      { label: "FAQ" },
      { label: "Member Login" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer" id="footer">
      <div className="footer-inner">
        <div className="footer-grid" data-scroll-reveal="rise">
          <div className="footer-brand">
            <NodeLogo />
            <p className="footer-tagline">Connect · Build · Launch</p>
            <p className="footer-summary">
              A connected national ecosystem transforming ambitious individuals into creators,
              leaders, innovators, and startup founders.
            </p>
            <p className="footer-summit">
              <span className="footer-pin" aria-hidden="true" />
              Delhi NCR Launch Summit · January 2027
            </p>
          </div>
          {linkGroups.map(({ title, links }) => (
            <div className="footer-group" key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={label}>
                    {href ? <a href={href}>{label}</a> : <span>{label}</span>}
                  </li>
                ))}
              </ul>
              {title === "Connect & Support" && (
                <a className="footer-email" href={contactHref}>
                  <span className="footer-envelope" aria-hidden="true" />
                  {contactEmail}
                </a>
              )}
            </div>
          ))}
        </div>
        <div className="footer-meta">
          <p>© 2026 NODE Ecosystem. CONNECT → COLLABORATE → CREATE → EXECUTE → GROW.</p>
          <p>Building toward 10+ launched startups in 2027.</p>
        </div>
      </div>
    </footer>
  );
}
