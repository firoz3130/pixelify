import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Image,
  Layers3,
  LockKeyhole,
  MoveRight,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'

interface HomeProps {
  onStart: () => void
}

const features = [
  {
    icon: Sparkles,
    title: 'Instant transformation',
    description: 'Watch every pixel fall into place as you fine-tune your image.',
    number: '01',
  },
  {
    icon: Layers3,
    title: 'Styles with character',
    description: 'From nostalgic 8-bit to dreamy vaporwave, find your look.',
    number: '02',
  },
  {
    icon: SlidersHorizontal,
    title: 'Make it yours',
    description: 'Dial in pixel size, color, contrast, and every detail in between.',
    number: '03',
  },
  {
    icon: Download,
    title: 'Ready to share',
    description: 'Export a crisp, high-resolution PNG in a couple of clicks.',
    number: '04',
  },
]

export default function Home({ onStart }: HomeProps) {
  return (
    <main className="home-page">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Pixelify home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>pixelify</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#">
            Home
          </a>
          <a href="#styles">Explore styles</a>
          <a href="#about">About</a>
        </nav>
        <button className="button button-dark header-cta" onClick={onStart}>
          Start creating <ArrowUpRight size={16} />
        </button>
      </header>

      <section className="landing-hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR NEW CREATIVE PLAYGROUND
          </div>
          <h1>
            Your photos.
            <br />
            Reimagined in <span>pixels.</span>
          </h1>
          <p>
            Turn the everyday into something unexpected. Give your photos a
            little retro magic, then make them completely yours.
          </p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={onStart}>
              Start creating <ArrowRight size={17} />
            </button>
            <a className="text-link" href="#styles">
              Explore styles <ArrowDownRight size={16} />
            </a>
          </div>
          <div className="hero-note">
            <LockKeyhole size={14} />
            <span>Private by design. Your photos never leave your device.</span>
          </div>
        </div>

        <div className="hero-art-wrap" aria-label="A landscape photo becoming pixel art">
          <div className="hero-art">
            <img className="hero-art-image" src="/pixel-scene.svg" alt="" />
            <div className="hero-pixel-layer">
              <img src="/pixel-scene.svg" alt="" />
              <div className="pixel-grid-overlay" />
            </div>
            <div className="hero-split-line">
              <span><MoveRight size={13} /></span>
            </div>
            <div className="art-label art-label-before">ORIGINAL</div>
            <div className="art-label art-label-after">
              <span className="mini-pixel-mark">▦</span> PIXEL ART
            </div>
            <div className="art-sticker">
              <span>✳</span> LITTLE MOMENTS,<br />NEW WORLDS
            </div>
          </div>
          <div className="hero-art-caption">
            <span>01 — 02</span>
            <span>Same moment, different universe.</span>
          </div>
        </div>
        <div className="hero-index">PIXELIFY STUDIO&nbsp; / &nbsp;01</div>
      </section>

      <section className="intro-strip" id="about">
        <div className="intro-overline">ABOUT PIXELIFY</div>
        <p>
          Pixelify is an independent project built by Firos K.
          <span> Simple tools for turning everyday photos into pixel art.</span>
        </p>
        <div className="intro-sparkle">✳</div>
      </section>

      <section className="features-section" id="styles">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> THE GOOD STUFF</div>
            <h2>Small pixels.<br /><span>Big personality.</span></h2>
          </div>
          <p>
            Everything you need to get from “what if?” to “that’s so me.”
            No steep learning curve required.
          </p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, description, number }) => (
            <article className="feature-card" key={title}>
              <div className="feature-card-top">
                <span className="feature-icon"><Icon size={18} strokeWidth={1.7} /></span>
                <span className="feature-number">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="privacy-section">
        <div className="privacy-mark"><LockKeyhole size={20} /></div>
        <div>
          <span className="privacy-overline">YOUR CAMERA ROLL STAYS YOURS</span>
          <h2>Your photos stay on your device.</h2>
          <p>All the pixel magic happens right in your browser. We never upload or store your images.</p>
        </div>
        <div className="privacy-check"><Check size={18} /></div>
      </section>

      <section className="bottom-cta">
        <div className="bottom-cta-star">✳</div>
        <span className="eyebrow">GO ON, MAKE SOMETHING</span>
        <h2>Your next favorite<br />picture is <span>a few pixels away.</span></h2>
        <button className="button button-primary" onClick={onStart}>
          Open the studio <ArrowRight size={17} />
        </button>
        <div className="bottom-cta-foot">
          <span><Image size={14} /> PNG · JPG · WEBP</span>
          <span>NO ACCOUNT. NO UPLOADS. JUST PIXELS.</span>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#" aria-label="Pixelify home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /><span /></span>
          <span>pixelify</span>
        </a>
        <span className="footer-credit">© 2026 Pixelify · Built by Firos K.</span>
        <a
          className="footer-github"
          href="https://github.com/firoz3130"
          target="_blank"
          rel="noreferrer"
          aria-label="Firos K. on GitHub"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.607.069-.607 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.272.098-2.65 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.844a9.55 9.55 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.378.203 2.397.1 2.65.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.338-.012 2.417-.012 2.747 0 .268.18.58.688.482A10.001 10.001 0 0 0 22 12c0-5.523-4.477-10-10-10Z" />
          </svg>
        </a>
      </footer>
    </main>
  )
}
