import { Link } from 'react-router-dom'

export default function Landing(){
  return (
    <div className="landing">
      <div className="noise"/>
      <header className="landingNav">
        <div className="brandMark">
          <div className="brandIcon">MV</div>
          <div className="brandName">MediaVault <span>AI</span></div>
        </div>
        <div className="navActions">
          <a href="#features" className="linkMuted">Platform</a>
          <a href="#workflow" className="linkMuted">Workflow</a>
          <Link to="/login" className="ghostBtn">Sign in</Link>
          <Link to="/login?mode=register" className="primaryBtn">Launch Console</Link>
        </div>
      </header>

      <section className="hero">
        <div className="heroCopy">
          <div className="eyebrow">DIGITAL RIGHTS · LICENSING · INTELLIGENCE</div>
          <h1>Protect the value of <span className="grad">every creative asset.</span></h1>
          <p className="heroLead">MediaVault AI unifies asset management, ownership records, licensing rules, royalty calculations, and media intelligence in one premium command center built for modern creative businesses.</p>
          <div className="heroCtas">
            <Link to="/login?mode=register" className="primaryBtn big">Open MediaVault</Link>
            <a href="#features" className="ghostBtn big">Explore platform</a>
          </div>
          <div className="heroStats">
            <div><div className="statNum">360°</div><div className="statLabel">Asset visibility</div></div>
            <div><div className="statNum">Rule-based</div><div className="statLabel">Licensing engine</div></div>
            <div><div className="statNum">Audited</div><div className="statLabel">Rights history</div></div>
          </div>
        </div>
        <div className="heroVisual">
          <div className="heroFrame">
            <img src="https://images.unsplash.com/photo-1578926375605-eaf7559b1458?q=80&w=1400&auto=format&fit=crop" alt="Cinematic anime-inspired city art" className="heroArt"/>
            <div className="heroOverlay"/>
            <div className="floatCard a">
              <div className="fcLabel">Asset analyzed</div>
              <div className="fcValue">Perceptual hash ready</div>
              <div className="fcNote">Discovery signal · not legal proof</div>
            </div>
            <div className="floatCard b">
              <div className="fcLabel">License status</div>
              <div className="fcValue ok">Active · Global</div>
              <div className="fcBar"><span style={{width:'72%'}}/></div>
            </div>
            <div className="floatCard c">
              <div className="fcLabel">Royalty due</div>
              <div className="fcValue">$4,280.00</div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="features">
        <div className="sectionHead">
          <div className="eyebrow">THE PLATFORM</div>
          <h2>Built for rights, not just files.</h2>
          <p>A full operational layer for creators, publishers, and media teams—where every asset carries its ownership, permissions, and value.</p>
        </div>
        <div className="featureGrid">
          {[
            ['Asset Vault','Secure uploads with metadata, versioning, previews, and integrity hashing.'],
            ['Ownership Registry','Record rights holders, percentages, and proof references with audit history.'],
            ['Licensing Engine','Define territory, usage, commercial terms, duration, and automatic expiry.'],
            ['Royalty Intelligence','Deterministic, testable royalty calculations and transparent statements.'],
            ['AI Media Signals','Metadata extraction and similarity-based discovery for images—clearly labeled as non-legal signals.'],
            ['Compliance & Audit','Trace every critical action with timestamps and actor identity.'],
          ].map(([t,d])=> (
            <div className="featureCard" key={t}>
              <div className="fIcon"/>
              <h3>{t}</h3><p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="workflow" className="workflow">
        <div className="workflowInner">
          <div>
            <div className="eyebrow">END-TO-END WORKFLOW</div>
            <h2>From upload to royalty, one connected chain.</h2>
            <ul className="steps">
              <li><span>01</span>Upload media and capture metadata + AI discovery signals.</li>
              <li><span>02</span>Register rights holders and ownership proof.</li>
              <li><span>03</span>Issue licenses with real business rules and expiry.</li>
              <li><span>04</span>Calculate royalties and keep an auditable record.</li>
            </ul>
          </div>
          <div className="workflowArt">
            <img src="https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?q=80&w=1200&auto=format&fit=crop" alt="Abstract creative gradient"/>
            <div className="workflowGlass">
              <div className="wgRow"><span className="dot ok"/> Ownership verified</div>
              <div className="wgRow"><span className="dot warn"/> License expiring in 12 days</div>
              <div className="wgRow"><span className="dot"/> Royalty statement generated</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="brandName">MediaVault <span>AI</span></div>
        <div className="footNote">A digital media rights & licensing intelligence platform. AI signals are for discovery only, not legal proof.</div>
      </footer>
    </div>
  )
}
