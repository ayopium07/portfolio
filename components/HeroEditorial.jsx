'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

const CLIENT_BADGES = [
  { src: '/images/TEACcHlo.png', alt: 'TEACcH' },
  { src: '/images/swiplo.jpg', alt: 'SWIP' },
  { src: '/images/FOC25.jpg', alt: 'Festival of Change' },
  { src: '/images/shopmammy.png', alt: 'Shopmammy' },
];

const RIGHT_CARD_BADGES = [
  { src: '/images/FOC25.jpg', alt: 'Festival of Change' },
  { src: '/images/swiplo.jpg', alt: 'SWIP' },
  { src: '/images/FSB.png', alt: 'FutureSkills' },
];

function FourPointStar({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5-.6-5.6-4.9-9.9-10.5-10.5C7.1 11.4 11.4 7.1 12 1.5Z" />
    </svg>
  );
}

export default function HeroEditorial({ projects, clients, site }) {
  const heroRef = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (mqReduce.matches || !mqHover.matches) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      el.style.setProperty('--hx', currentX.toFixed(4));
      el.style.setProperty('--hy', currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const city = site.location.split(',')[0];
  const projectCount = projects.length;
  const clientCount = clients.length;

  return (
    <section
      ref={heroRef}
      className="hero-editorial"
      aria-labelledby="hero-title"
    >
      {/* Subtle studio ambient aura using Joshua's palette */}
      <div className="hero-ed-aura" aria-hidden="true" />

      <div className="hero-ed-canvas">
        {/* Top-right rotating typographic stamp */}
        <Link
          href="/contact"
          className="hero-ed-stamp"
          aria-label="Available for new projects — get in touch"
        >
          <svg
            className="hero-ed-stamp-ring"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <defs>
              <path
                id="hero-stamp-circle"
                d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
              />
            </defs>
            <text>
              <textPath href="#hero-stamp-circle" startOffset="0%" textLength="258" lengthAdjust="spacing">
                WEB · MOBILE · CYBERSECURITY · LAGOS ·&#160;
              </textPath>
            </text>
          </svg>
          <span className="hero-ed-stamp-core" aria-hidden="true">
            <FourPointStar className="hero-ed-star" />
          </span>
        </Link>

        {/* Centered editorial headline, subtitle, and pill actions */}
        <header className="hero-ed-header">
          <h1 id="hero-title" className="hero-ed-title">
            <span className="hero-ed-line">Building fast, secure</span>
            <span className="hero-ed-line hero-ed-line-italic">
              digital products<span className="hero-ed-period">.</span>
            </span>
          </h1>

          <p className="hero-ed-lead">
            I&apos;m <strong>{site.name}</strong> — a web &amp; mobile developer in {city} crafting
            responsive platforms and cross-platform apps with cybersecurity built in from day one.
          </p>

          <div className="hero-ed-actions">
            <Link href="/contact" className="hero-ed-btn hero-ed-btn-primary">
              <span>Start a project</span>
              <span className="hero-ed-arrow" aria-hidden="true">→</span>
            </Link>

            <Link href="/projects" className="hero-ed-btn hero-ed-btn-secondary">
              <span className="hero-ed-btn-dot" aria-hidden="true">
                <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4.2M9.5 2.5V7.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>Explore work ({projectCount})</span>
            </Link>
          </div>
        </header>

        {/* Delicate SVG bezier connectors from left & right cards into the center orbit */}
        <svg
          className="hero-ed-connectors"
          viewBox="0 0 1280 560"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 164 110 C 164 298, 270 388, 425 404"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M 1112 185 C 1112 342, 998 412, 852 414"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        {/* Floating left editorial card */}
        <aside className="hero-ed-float hero-ed-float-left" aria-label="Core focus">
          <div className="hero-ed-float-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <path d="M4 12v0M8 8v8M12 5v14M16 8v8M20 12v0" />
            </svg>
          </div>
          <h2>
            Turn ideas into
            <br />
            live products.
          </h2>
          <p>Fast, responsive web &amp; cross-platform builds.</p>
        </aside>

        {/* Floating right editorial card */}
        <aside className="hero-ed-float hero-ed-float-right" aria-label="Shipped platforms">
          <div className="hero-ed-mini-stack">
            {RIGHT_CARD_BADGES.map((b) => (
              <span className="hero-ed-mini-avatar" key={b.alt}>
                <img src={b.src} alt={b.alt} />
              </span>
            ))}
            <Link
              href="/projects"
              className="hero-ed-mini-plus"
              aria-label={`View all ${projectCount} projects`}
            >
              +
            </Link>
          </div>
          <h2>
            Shipped, live
            <br />
            &amp; loved.
          </h2>
          <p>{projectCount} products across web, iOS &amp; Android.</p>
        </aside>

        {/* Center portrait stage with 3D curved orbiting frosted-glass cards */}
        <div className="hero-ed-stage">
          {/* Back orbital layer (behind portrait) */}
          <div className="hero-ed-orbit hero-ed-orbit-back" aria-hidden="true">
            <div className="hero-ed-orb-card orb-back-left">
              <div className="orb-preview-light">
                <span className="orb-preview-bar" />
                <span className="orb-preview-bar short" />
                <div className="orb-preview-grid">
                  <span />
                  <span />
                </div>
              </div>
            </div>

            <div className="hero-ed-orb-card orb-back-top-right" />

            <div className="hero-ed-orb-card orb-back-far-right">
              <div className="orb-preview-dark-thin" />
            </div>
          </div>

          {/* Centerpiece: Joshua's studio cutout portrait */}
          <div className="hero-ed-portrait-wrap">
            <div className="hero-ed-portrait-halo" aria-hidden="true" />
            <img
              src="/images/Ayofe-cutout.png"
              alt={`Portrait of ${site.name}`}
              className="hero-ed-portrait"
              fetchPriority="high"
            />
          </div>

          {/* Front orbital layer (curving around shoulders & silhouette) */}
          <div className="hero-ed-orbit hero-ed-orbit-front">
            {/* Upper-left glass card */}
            <Link href="/services" className="hero-ed-orb-card orb-front-top-left">
              <span className="orb-icon orb-icon-sky" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="10" cy="10" r="7" />
                  <path d="M3.5 10h13M10 3a10.5 10.5 0 0 1 0 14M10 3a10.5 10.5 0 0 0 0 14" />
                </svg>
              </span>
              <span className="orb-copy">
                <b>Web</b>
                <span>React, Next.js &amp; more.</span>
              </span>
            </Link>

            {/* Mid-left dark visual preview card */}
            <Link href="/projects" className="hero-ed-orb-card orb-front-visual-left" aria-label="View Rekora and shipped web platforms">
              <img src="/images/rekoralo.jpg" alt="" aria-hidden="true" />
              <span className="orb-visual-scrim" aria-hidden="true" />
              <span className="orb-visual-tag mono">Web · Live</span>
            </Link>

            {/* Lower-left foreground glass card */}
            <Link href="/services" className="hero-ed-orb-card orb-front-bottom-left">
              <span className="orb-icon orb-icon-mint" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 2.5L4 5v4.5c0 3.7 2.55 7.05 6 8 3.45-.95 6-4.3 6-8V5l-6-2.5Z" />
                  <path d="M7.5 10.2l1.7 1.7 3.5-3.6" />
                </svg>
              </span>
              <span className="orb-copy">
                <b>Security</b>
                <span>Built in from day one.</span>
              </span>
            </Link>

            {/* Mid-right foreground glass card */}
            <Link href="/services" className="hero-ed-orb-card orb-front-mid-right">
              <span className="orb-icon orb-icon-peach" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5.5" y="2.5" width="9" height="15" rx="2.2" />
                  <path d="M9 14.8h2" />
                </svg>
              </span>
              <span className="orb-copy">
                <b>Mobile</b>
                <span>iOS &amp; Android apps.</span>
              </span>
            </Link>

            {/* Lower-right dark visual preview card */}
            <Link href="/projects" className="hero-ed-orb-card orb-front-visual-right" aria-label="Explore performance and reliability highlights">
              <span className="orb-dark-glow" aria-hidden="true" />
              <span className="orb-dark-arc" aria-hidden="true" />
              <span className="orb-dark-dot" aria-hidden="true" />
              <span className="orb-dark-caption">
                <b className="mono">0 Missed</b>
                <span>deadlines</span>
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom-left editorial trust block */}
        <div className="hero-ed-corner hero-ed-corner-left">
          <span className="hero-ed-rule" aria-hidden="true" />
          <p>
            Trusted by {clientCount}+ teams,
            <br />
            NGOs and founders.
          </p>
          <div className="hero-ed-trust-stack">
            {CLIENT_BADGES.map((b) => (
              <span className="hero-ed-trust-avatar" key={b.alt}>
                <img src={b.src} alt={b.alt} />
              </span>
            ))}
            <Link
              href="/projects"
              className="hero-ed-trust-plus"
              aria-label="Explore all client work"
            >
              +
            </Link>
          </div>
        </div>

        {/* Bottom-right editorial motto block */}
        <div className="hero-ed-corner hero-ed-corner-right">
          <FourPointStar className="hero-ed-corner-star" />
          <div className="hero-ed-motto-row">
            <span className="hero-ed-rule" aria-hidden="true" />
            <p>
              Clean code.
              <br />
              Secure by default.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
