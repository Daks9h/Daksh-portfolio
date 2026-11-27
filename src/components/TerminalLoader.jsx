import React, { useState, useEffect, useRef } from 'react';

/**
 * Terminal Hero Loading Screen
 * - Full-screen terminal experience before website entry
 * - Authentic typewriter sequence (Title 45ms/char, Subtitle 20ms/char, Bullets slide-in)
 * - CRT scanline overlay, left-aligned layout, Fira Code typography
 * - Green accent tokens, 530ms blinking cursor, animated Get Started button
 * - Fully accessible with prefers-reduced-motion and instant Skip (Esc) support
 */
export default function TerminalLoader({ onComplete }) {
  const [phase, setPhase] = useState('PROMPT'); // PROMPT -> TITLE -> SUBTITLE -> BULLET_1 -> BULLET_2 -> BULLET_3 -> DONE
  const [typedTitle, setTypedTitle] = useState('');
  const [typedSubtitle, setTypedSubtitle] = useState('');
  const [isExiting, setIsExiting] = useState(false);

  const fullTitle = 'Daksh Lalwani';
  const fullSubtitle = 'Full-stack developer building MERN & applied AI systems.';

  const bullets = [
    'React, Node.js, FastAPI & applied AI pipelines',
    '260+ DSA problems & production web builds',
    'Interactive ML console & live case studies',
  ];

  const handleFinish = () => {
    if (isExiting) return;
    setIsExiting(true);
    document.body.style.overflow = '';
    setTimeout(() => {
      onComplete?.();
    }, 600);
  };

  useEffect(() => {
    // Lock body scrolling while terminal loader is active
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setTypedTitle(fullTitle);
      setTypedSubtitle(fullSubtitle);
      setPhase('DONE');
      return;
    }

    let timeoutId;

    // Phase 1: Show prompt label, pause 350ms, then start typing title
    if (phase === 'PROMPT') {
      timeoutId = setTimeout(() => {
        setPhase('TITLE');
      }, 400);
    }

    // Phase 2: Type title at 45ms/char
    else if (phase === 'TITLE') {
      if (typedTitle.length < fullTitle.length) {
        timeoutId = setTimeout(() => {
          setTypedTitle(fullTitle.slice(0, typedTitle.length + 1));
        }, 45);
      } else {
        // Title finished, pause 250ms then start subtitle
        timeoutId = setTimeout(() => {
          setPhase('SUBTITLE');
        }, 250);
      }
    }

    // Phase 3: Type subtitle at 20ms/char
    else if (phase === 'SUBTITLE') {
      if (typedSubtitle.length < fullSubtitle.length) {
        timeoutId = setTimeout(() => {
          setTypedSubtitle(fullSubtitle.slice(0, typedSubtitle.length + 1));
        }, 20);
      } else {
        // Subtitle finished, pause 300ms then show bullets
        timeoutId = setTimeout(() => {
          setPhase('BULLET_1');
        }, 300);
      }
    }

    // Phase 4: Bullet 1 slide-in
    else if (phase === 'BULLET_1') {
      timeoutId = setTimeout(() => {
        setPhase('BULLET_2');
      }, 350);
    }

    // Phase 5: Bullet 2 slide-in
    else if (phase === 'BULLET_2') {
      timeoutId = setTimeout(() => {
        setPhase('BULLET_3');
      }, 350);
    }

    // Phase 6: Bullet 3 slide-in -> DONE
    else if (phase === 'BULLET_3') {
      timeoutId = setTimeout(() => {
        setPhase('DONE');
      }, 350);
    }

    return () => clearTimeout(timeoutId);
  }, [phase, typedTitle, typedSubtitle]);

  // Keyboard shortcut: Escape or Enter triggers immediate entry
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || (e.key === 'Enter' && phase === 'DONE')) {
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, isExiting]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Terminal Launch Screen"
      className={`fixed inset-0 z-[100] w-full h-screen overflow-hidden bg-[#0a0a0a] text-white flex flex-col justify-center px-6 sm:px-12 md:px-20 lg:px-28 select-none transition-all duration-700 ease-out ${
        isExiting ? 'opacity-0 scale-[0.99] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ fontFamily: "'Fira Code', 'JetBrains Mono', monospace" }}
    >
      {/* Subtle CRT Scanlines Overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-30"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.45) 2px, rgba(0, 0, 0, 0.45) 4px)',
        }}
        aria-hidden="true"
      />

      {/* Ambient CRT Vignette & phosphor depth */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,0.85)_100%)]"
        aria-hidden="true"
      />

      {/* Top Bar with Portfolio Identity and Quick Skip */}
      <header className="absolute top-6 left-6 right-6 sm:left-12 sm:right-12 md:left-20 md:right-20 flex items-center justify-between text-xs text-white/40 z-20">
        <div className="flex items-center gap-2 font-mono tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
          <span className="text-white/70">DAKSH.L</span>
          <span className="text-white/30 hidden sm:inline">// PORTFOLIO</span>
        </div>
        <button
          onClick={handleFinish}
          className="px-2.5 py-1 rounded border border-white/10 hover:border-[#22c55e]/40 hover:text-[#22c55e] text-[11px] font-mono tracking-wider transition-all focus:outline-none focus:ring-1 focus:ring-[#22c55e]"
          title="Press Esc to skip"
        >
          SKIP [ESC]
        </button>
      </header>

      {/* Main Terminal Content - Strictly Left-Aligned per House Defaults */}
      <main className="relative z-20 max-w-4xl text-left space-y-6 sm:space-y-8">
        
        {/* Prompt Label */}
        <div className="text-[13px] sm:text-sm font-mono text-white/50 tracking-[0.15em] uppercase">
          ~/daksh-lalwani $ init portfolio
        </div>

        {/* Title */}
        <div className="min-h-[3rem] sm:min-h-[4.5rem] flex items-baseline">
          <h1
            className="text-3xl sm:text-6xl md:text-7xl font-extralight tracking-[-0.04em] leading-[0.95] text-[#22c55e]"
            style={{
              fontSize: 'clamp(2rem, 7vw, 4.5rem)',
              textShadow: '0 0 20px rgba(34, 197, 94, 0.35)',
            }}
          >
            {typedTitle}
          </h1>
          {phase === 'TITLE' && (
            <span
              className="inline-block w-[3px] h-[0.9em] bg-[#22c55e] ml-2 align-middle animate-[cursorBlink_530ms_steps(2)_infinite]"
              style={{ verticalAlign: 'baseline' }}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Subtitle: Ship faster with terminal-native developer tools... */}
        {(phase !== 'PROMPT' && phase !== 'TITLE') && (
          <div className="min-h-[1.75rem] flex items-baseline">
            <p className="text-base sm:text-lg md:text-xl font-light text-white/55 max-w-2xl leading-relaxed">
              {typedSubtitle}
            </p>
            {phase === 'SUBTITLE' && (
              <span
                className="inline-block w-[2px] h-[1em] bg-[#22c55e] ml-1.5 align-middle animate-[cursorBlink_530ms_steps(2)_infinite]"
                style={{ verticalAlign: 'baseline' }}
                aria-hidden="true"
              />
            )}
          </div>
        )}

        {/* Bullets: Slide in from left one by one */}
        {(phase === 'BULLET_1' || phase === 'BULLET_2' || phase === 'BULLET_3' || phase === 'DONE') && (
          <ul className="space-y-3 pt-2 text-sm sm:text-base font-light text-white/80">
            {bullets.map((bullet, idx) => {
              const isVisible =
                (idx === 0 && (phase === 'BULLET_1' || phase === 'BULLET_2' || phase === 'BULLET_3' || phase === 'DONE')) ||
                (idx === 1 && (phase === 'BULLET_2' || phase === 'BULLET_3' || phase === 'DONE')) ||
                (idx === 2 && (phase === 'BULLET_3' || phase === 'DONE'));

              if (!isVisible) return null;

              return (
                <li
                  key={idx}
                  className="flex items-center gap-2.5 animate-[slideInLeft_400ms_ease-out_forwards]"
                >
                  <span className="text-[#22c55e] font-bold text-base sm:text-lg select-none">
                    →
                  </span>
                  <span>{bullet}</span>
                </li>
              );
            })}
          </ul>
        )}

        {/* Button & Idle Terminal Prompt */}
        {phase === 'DONE' && (
          <div className="pt-4 space-y-6 animate-[fadeInUp_500ms_ease-out_forwards]">
            {/* Enter Portfolio Button */}
            <div>
              <button
                onClick={handleFinish}
                className="group relative inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#22c55e] text-[#0a0a0a] font-mono text-[13px] font-semibold uppercase tracking-[0.15em] transition-all duration-300 hover:scale-105 hover:bg-[#4ade80] hover:shadow-[0_0_28px_rgba(34,197,94,0.55)] focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
              >
                <span>Enter Portfolio</span>
                <span className="font-bold inline-block transition-transform duration-300 group-hover:animate-[arrowNudge_800ms_infinite_ease-in-out]">
                  →
                </span>
              </button>
            </div>

            {/* Bottom Idle Prompt */}
            <div className="flex items-center gap-2 text-sm font-mono text-[#22c55e]/90 pt-2">
              <span className="text-white/40">$</span>
              <span className="text-white/60">ready</span>
              <span
                className="inline-block w-[8px] h-[15px] bg-[#22c55e] ml-0.5 animate-[cursorBlink_530ms_steps(2)_infinite]"
                aria-hidden="true"
              />
            </div>
          </div>
        )}

      </main>

      {/* Custom Keyframes for Cursor, Nudge, and Slide */}
      <style>{`
        @keyframes cursorBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes arrowNudge {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(5px); }
        }
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-16px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
