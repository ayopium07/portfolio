'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import Eyes from '@/components/Eyes';

const DEMO_QUERIES = [
  'oasis-one-sage.vercel.app',
  'festivalofchange.org',
  'sdg9.vercel.app',
  'shopmammy',
  'futureskills',
  'theswip.org',
];

const QUICK_CHIPS = ['Oasis Bank', 'SDG 9', 'Festival of Change', 'Shopmammy', 'Security'];

const TAG_LABEL = { web: 'Web', mobile: 'Mobile', security: 'Security' };
const TONES = ['peach', 'sky', 'mint'];

const INTRO_DURATION_MS = 4200;
const OPENING_DURATION_MS = 650;
const QUERIES_PER_CYCLE = 2;

/**
 * Full-page browser-frame hero with a rich animated loop:
 *  intro -> opening (cursor/shortcut cue) -> typing -> matched (spotlight) -> clearing (backspace) -> intro
 */
export default function HeroBrowser({ projects, site }) {
  const [scene, setScene] = useState('intro'); // 'intro' | 'search'
  const [phase, setPhase] = useState('intro'); // 'intro' | 'opening' | 'typing' | 'matched' | 'clearing' | 'manual'
  const [cycleId, setCycleId] = useState(0);
  const [resultWave, setResultWave] = useState(0);
  const [typedQuery, setTypedQuery] = useState('');
  const [userQuery, setUserQuery] = useState('');
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [paused, setPaused] = useState(false);
  const [manualLock, setManualLock] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const cycleOffsetRef = useRef(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Multi-phase animated loop choreography
  useEffect(() => {
    if (paused || manualLock || isUserTyping || reducedMotion) {
      if (scene === 'intro') {
        setPhase((p) => (p === 'opening' ? 'intro' : p));
      }
      return;
    }

    let cancelled = false;
    const timers = [];
    const schedule = (fn, ms) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    if (scene === 'intro') {
      setPhase('intro');

      // Cue: subtle ⌘K / Search work button highlight before opening search
      schedule(() => {
        setPhase('opening');
      }, INTRO_DURATION_MS - OPENING_DURATION_MS);

      schedule(() => {
        setTypedQuery('');
        setPhase('typing');
        setScene('search');
      }, INTRO_DURATION_MS);
    } else {
      const startIndex = cycleOffsetRef.current;
      let cursor = 520; // let search bar spring into view first

      for (let qIdx = 0; qIdx < QUERIES_PER_CYCLE; qIdx++) {
        const target = DEMO_QUERIES[(startIndex + qIdx) % DEMO_QUERIES.length];

        schedule(() => setPhase('typing'), cursor);

        // Realistic staggered typing cadence
        for (let c = 1; c <= target.length; c++) {
          const slice = target.slice(0, c);
          schedule(() => setTypedQuery(slice), cursor);
          cursor += c % 4 === 0 ? 78 : 48;
        }

        // Spotlight match found beat
        schedule(() => {
          setPhase('matched');
          setResultWave((w) => w + 1);
        }, cursor + 120);

        // Hold matched spotlight so visitors can read or click
        cursor += 2450;

        // Animated character-by-character backspace
        schedule(() => setPhase('clearing'), cursor);
        for (let c = target.length - 1; c >= 0; c--) {
          const slice = target.slice(0, c);
          cursor += 24;
          schedule(() => setTypedQuery(slice), cursor);
        }

        cursor += 320;
      }

      // Loop seamlessly back to Intro with a fresh entrance wave
      schedule(() => {
        cycleOffsetRef.current = (startIndex + QUERIES_PER_CYCLE) % DEMO_QUERIES.length;
        setTypedQuery('');
        setCycleId((n) => n + 1);
        setPhase('intro');
        setScene('intro');
      }, cursor);
    }

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [scene, paused, manualLock, isUserTyping, reducedMotion]);

  const activeQuery = isUserTyping ? userQuery : typedQuery;

  const matches = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    if (!q) return projects.slice(0, 4);

    const filtered = projects.filter((p) => {
      const haystack = [
        p.title,
        p.blurb,
        p.domain,
        p.href,
        p.kind,
        ...(p.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return filtered.slice(0, 4);
  }, [activeQuery, projects]);

  const addressBarText = useMemo(() => {
    if (scene === 'intro') return 'joshua.dev';
    if (activeQuery.trim() && matches[0]?.domain) return matches[0].domain;
    if (activeQuery.trim()) return `joshua.dev/projects?q=${activeQuery.trim()}`;
    return 'joshua.dev/projects';
  }, [scene, activeQuery, matches]);

  const handleSceneSelect = (next) => {
    setScene(next);
    setManualLock(true);
    setPhase('manual');
    if (next === 'search') {
      setIsUserTyping(true);
      setUserQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setIsUserTyping(false);
      setUserQuery('');
      setTypedQuery('');
      setCycleId((n) => n + 1);
    }
  };

  const handleChipClick = (chip) => {
    setScene('search');
    setManualLock(true);
    setPhase('manual');
    setIsUserTyping(true);
    setUserQuery(chip);
    setResultWave((w) => w + 1);
    inputRef.current?.focus();
  };

  const resumeLoop = () => {
    setManualLock(false);
    setIsUserTyping(false);
    setUserQuery('');
    setPaused(false);
    setPhase(scene === 'intro' ? 'intro' : 'typing');
  };

  const city = site.location.split(',')[0];
  const isAnimating = !paused && !manualLock && !isUserTyping && !reducedMotion;
  const isMatchedSpotlight =
    scene === 'search' &&
    activeQuery.trim().length > 0 &&
    (phase === 'matched' || isUserTyping);

  const statusText = useMemo(() => {
    if (manualLock) return 'Interactive mode · Filter works or resume the loop';
    if (paused) return 'Paused on hover · Move cursor away to continue';
    if (phase === 'opening') return '01 → 02 · Opening work search...';
    if (scene === 'intro') return '01 / Overview · Launching work search next';
    if (phase === 'typing') return '02 / Searching shipped work links...';
    if (phase === 'matched') return '02 / Match highlighted · Click any card to open';
    if (phase === 'clearing') return '02 / Switching to next query...';
    return '02 / Live Work Search';
  }, [manualLock, paused, phase, scene]);

  return (
    <div
      className={`hero-browser-shell${isAnimating ? ' is-looping' : ''}`}
      data-scene={scene}
      data-phase={phase}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Top-right floating developer identity chip */}
      <div className="sticker hero-id-chip">
        <span className="hero-avatar">
          <img src="/images/Ayofe.png" alt={site.name} />
          <span className="hero-avatar-dot" aria-hidden="true" />
        </span>
        <span className="hero-id-copy">
          <b>Joshua Adeyefa</b>
          <span className="mono">{city} · Remote</span>
        </span>
      </div>

      {/* Full-page macOS browser frame */}
      <div className="sticker hero-window hero-window-full">
        <div className="hero-window-bar">
          <div className="hero-window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>

          <div
            className={`hero-window-url mono${phase === 'typing' ? ' is-loading' : ''}`}
            aria-live="polite"
          >
            <span className="hero-url-lock" aria-hidden="true">
              ●
            </span>
            <span key={addressBarText} className="hero-url-text">
              {addressBarText}
            </span>
          </div>

          <div className="hero-chrome-controls" role="tablist" aria-label="Hero mode">
            <button
              type="button"
              role="tab"
              aria-selected={scene === 'intro'}
              className={`hero-chrome-tab${scene === 'intro' ? ' is-active' : ''}`}
              onClick={() => handleSceneSelect('intro')}
            >
              Intro
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scene === 'search'}
              className={`hero-chrome-tab${scene === 'search' ? ' is-active' : ''}${phase === 'opening' ? ' is-pulsing' : ''}`}
              onClick={() => handleSceneSelect('search')}
            >
              Search work
            </button>
          </div>

          {/* Animated chrome progress bar showing loop rhythm */}
          <div className="hero-chrome-progress" aria-hidden="true">
            <span
              key={`${scene}-${cycleId}-${isAnimating ? 'run' : 'stop'}`}
              className={`hero-chrome-progress-fill${isAnimating ? ' is-running' : ''}${scene === 'search' ? ' is-search' : ''}`}
            />
          </div>
        </div>

        {/* Looping viewport stage */}
        <div className="hero-browser-viewport">
          {/* Scene 1: Editorial Intro (Image 2 inside the browser) */}
          <div
            className={`hero-scene hero-scene-intro${scene === 'intro' ? ' is-visible' : ''}${phase === 'opening' ? ' is-exiting' : ''}`}
            aria-hidden={scene !== 'intro'}
          >
            <div key={cycleId} className="hero-copy">
              <div className="hero-topline hero-stagger" style={{ '--stagger': '0ms' }}>
                <Link
                  href="/contact"
                  className="badge"
                  id="hero-badge"
                  tabIndex={scene === 'intro' ? 0 : -1}
                >
                  <span className="dot" />
                  Available for new projects
                  <span aria-hidden="true">→</span>
                </Link>
                <span className="hero-disciplines mono">Web · Mobile · Security</span>
              </div>

              <h1
                id="hero-title"
                className="hero-title hero-stagger"
                style={{ '--stagger': '70ms' }}
              >
                Building <span className="serif">fast,</span>
                <br />
                <span className="hero-mark">secure</span> digital
                <br />
                products <Eyes />
              </h1>

              <p className="lead hero-stagger" style={{ '--stagger': '140ms' }}>
                I&apos;m <b>{site.name}</b> — a web &amp; mobile developer in {city} crafting
                responsive platforms and cross-platform iOS &amp; Android apps with cybersecurity
                built in from day one.
              </p>

              <div className="hero-actions hero-stagger" style={{ '--stagger': '210ms' }}>
                <Link
                  href="/contact"
                  className="btn btn-dark"
                  tabIndex={scene === 'intro' ? 0 : -1}
                >
                  Start a project <span className="arrow" aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/projects"
                  className="btn btn-ghost"
                  tabIndex={scene === 'intro' ? 0 : -1}
                >
                  Explore work <span className="hero-count mono">{projects.length}</span>
                </Link>
                <a
                  href={site.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-resume"
                  tabIndex={scene === 'intro' ? 0 : -1}
                >
                  Resume <span aria-hidden="true">↗</span>
                </a>
              </div>

              <dl className="hero-metrics hero-stagger" style={{ '--stagger': '280ms' }}>
                <div>
                  <dt className="mono">Shipped</dt>
                  <dd>{projects.length} live products</dd>
                </div>
                <div>
                  <dt className="mono">Platforms</dt>
                  <dd>Web, iOS &amp; Android</dd>
                </div>
                <div>
                  <dt className="mono">Response</dt>
                  <dd>Within 24 hours</dd>
                </div>
              </dl>
            </div>

            {/* Subtle ⌘K Search Launch toast cue right before switching to Search */}
            <div className={`hero-launch-cue${phase === 'opening' ? ' is-active' : ''}`} aria-hidden="true">
              <span className="hero-kbd mono">⌘K</span>
              <span>Searching live works…</span>
            </div>
          </div>

          {/* Scene 2: Live Work Search Bar + Matching Results */}
          <div
            className={`hero-scene hero-scene-search${scene === 'search' ? ' is-visible' : ''}`}
            aria-hidden={scene !== 'search'}
          >
            <div className="hero-search-stage">
              <div className="hero-search-head">
                <span className="eyebrow">Work Explorer</span>
                <div className="hero-search-status">
                  {manualLock ? (
                    <button type="button" className="hero-resume-loop mono" onClick={resumeLoop}>
                      ↻ Resume auto-loop
                    </button>
                  ) : (
                    <span className={`mono hero-loop-badge phase-${phase}`}>
                      <span className="dot" aria-hidden="true" />
                      {paused
                        ? 'Paused'
                        : phase === 'matched'
                          ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'} found`
                          : phase === 'clearing'
                            ? 'Next work…'
                            : 'Searching…'}
                    </span>
                  )}
                </div>
              </div>

              {/* Interactive + animated search bar */}
              <div
                className={`hero-search-box${phase === 'typing' ? ' is-typing' : ''}${phase === 'matched' ? ' is-matched' : ''}`}
                onClick={() => {
                  setIsUserTyping(true);
                  setManualLock(true);
                  setPhase('manual');
                  window.setTimeout(() => inputRef.current?.focus(), 0);
                }}
              >
                <span className="hero-search-scan" aria-hidden="true" />

                <svg
                  className="hero-search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>

                <label htmlFor="hero-work-search" className="sr-only">
                  Search shipped works and links
                </label>

                {isUserTyping ? (
                  <input
                    ref={inputRef}
                    id="hero-work-search"
                    type="text"
                    className="hero-search-input"
                    placeholder="Search a project, URL, or tag (e.g. oasis, sdg9, mobile)..."
                    value={userQuery}
                    tabIndex={scene === 'search' ? 0 : -1}
                    onChange={(e) => {
                      setIsUserTyping(true);
                      setManualLock(true);
                      setPhase('manual');
                      setUserQuery(e.target.value);
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    className="hero-search-display"
                    tabIndex={scene === 'search' ? 0 : -1}
                    aria-label="Click to search shipped works"
                  >
                    {typedQuery ? (
                      <span className="hero-typed-text">
                        {typedQuery}
                        <span className="hero-caret" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="hero-typed-placeholder">
                        Search a project, URL, or tag...
                        <span className="hero-caret" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                )}

                {phase === 'matched' && !isUserTyping && activeQuery ? (
                  <span className="hero-match-pill mono" aria-hidden="true">
                    ✓ Match
                  </span>
                ) : activeQuery ? (
                  <button
                    type="button"
                    className="hero-search-clear mono"
                    tabIndex={scene === 'search' ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsUserTyping(true);
                      setManualLock(true);
                      setPhase('manual');
                      setUserQuery('');
                      window.setTimeout(() => inputRef.current?.focus(), 0);
                    }}
                  >
                    Clear
                  </button>
                ) : (
                  <span className="hero-search-hint mono">{projects.length} works</span>
                )}
              </div>

              {/* Quick suggestion chips */}
              <div className="hero-search-chips">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className={`hero-chip${activeQuery.toLowerCase() === chip.toLowerCase() ? ' is-active' : ''}`}
                    tabIndex={scene === 'search' ? 0 : -1}
                    onClick={() => handleChipClick(chip)}
                  >
                    {chip}
                  </button>
                ))}
                <Link
                  href="/projects"
                  className="hero-chip hero-chip-all"
                  tabIndex={scene === 'search' ? 0 : -1}
                >
                  All {projects.length} →
                </Link>
              </div>

              {/* Live results grid with animated spotlight */}
              {matches.length > 0 ? (
                <div className="hero-results" role="region" aria-live="polite">
                  {matches.map((p, idx) => {
                    const tone = TONES[idx % TONES.length];
                    const tags = (p.tags || []).map((t) => TAG_LABEL[t]).join(' + ');
                    const isTopHit = idx === 0 && isMatchedSpotlight;

                    const cardInner = (
                      <>
                        {isTopHit && <span className="hero-card-sheen" aria-hidden="true" />}
                        <div className={`hero-result-thumb tone-${tone}${p.logo ? ' is-logo' : ''}`}>
                          <img src={p.img} alt={p.title} />
                        </div>
                        <div className="hero-result-copy">
                          <div className="hero-result-meta">
                            <span className="mono">{p.kind}</span>
                            <span className="hero-result-tag mono">{tags}</span>
                          </div>
                          <h3>{p.title}</h3>
                          <p>{p.blurb}</p>
                          <div className="hero-result-foot">
                            <span className="hero-result-domain mono">
                              {p.domain || 'Private repository'}
                            </span>
                            <span className="hero-result-cta">
                              {p.href ? (p.repo ? 'View repo ↗' : 'Visit live ↗') : 'Private'}
                            </span>
                          </div>
                        </div>
                        {isTopHit && phase === 'matched' && !isUserTyping && (
                          <span className="hero-demo-cursor" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M5.5 3.21V20.8l4.93-4.93h7.36L5.5 3.21z" />
                            </svg>
                          </span>
                        )}
                      </>
                    );

                    const className = `hero-result-card${isTopHit ? ' is-top-hit' : ''}`;
                    const cardStyle = { '--idx': idx };

                    return p.href ? (
                      <a
                        key={`${p.title}-${isTopHit ? resultWave : 0}`}
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={className}
                        style={cardStyle}
                        tabIndex={scene === 'search' ? 0 : -1}
                      >
                        {cardInner}
                      </a>
                    ) : (
                      <Link
                        key={`${p.title}-${isTopHit ? resultWave : 0}`}
                        href="/projects"
                        className={className}
                        style={cardStyle}
                        tabIndex={scene === 'search' ? 0 : -1}
                      >
                        {cardInner}
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="hero-results-empty">
                  <p>
                    No shipped work matches &ldquo;<b>{activeQuery}</b>&rdquo;. Try searching{' '}
                    <b>Oasis</b>, <b>SDG 9</b>, <b>Shopmammy</b>, or <b>Web</b>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Subtle bottom loop status bar */}
        <div className="hero-window-status">
          <div className="hero-step-dots" aria-hidden="true">
            <span className={scene === 'intro' ? 'is-active' : ''} />
            <span className={scene === 'search' ? 'is-active' : ''} />
          </div>
          <span className="mono">{statusText}</span>
        </div>
      </div>

      {/* Bottom-left anchored quality seal */}
      <div className="sticker hero-seal" aria-hidden="true">
        <span className="check">✓</span>
        <span>
          <b>Secure by default</b>
          <span className="mono">B.Sc. Cyber Security</span>
        </span>
      </div>
    </div>
  );
}
