import React, { useState, useEffect, useRef } from 'react';
import { motion, animate, useMotionValue, useReducedMotion } from 'framer-motion';
import './ForgeIntroSplash.css';

// Strike physics and timing configuration
const STRIKE = 0.38;
const DOT_DROP = 0.42;
const firstStrike = 0.26;
const strikeEvery = 0.15;

const PREFIX_LETTERS = ['D', 'A', 'K', 'S', 'H'];
const SUFFIX_LETTERS = ['L'];

const strikeAt = (index) => firstStrike + index * strikeEvery;
const impactAt = (index) => strikeAt(index) + STRIKE * 0.35;

const DOT_AT = strikeAt(PREFIX_LETTERS.length) + 0.04;
const DOT_IMPACT = DOT_AT + DOT_DROP * 0.75;

const SUFFIX_STRIKE = DOT_IMPACT + 0.08;
const SUFFIX_IMPACT = SUFFIX_STRIKE + STRIKE * 0.35;

const HOLD = 0.6;
const HANDOFF_AT = SUFFIX_IMPACT + HOLD;
const FLIGHT_DURATION = 0.85;

// Thermal cooling: White-hot -> Electric Cyan -> Deep Cyber Cyan -> Crisp Titanium White
const COOLING = ['#FFFFFF', '#BAE6FD', '#38BDF8', '#F8FAFC'];

const GLOW = [
  '0 0 34px rgba(56, 189, 248, 0.95), 0 0 60px rgba(6, 182, 212, 0.6)',
  '0 0 22px rgba(56, 189, 248, 0.7), 0 0 40px rgba(6, 182, 212, 0.4)',
  '0 0 10px rgba(56, 189, 248, 0.35)',
  '0 0 0 rgba(6, 182, 212, 0)',
];

// Seeded pseudo-random so sparks are deterministic across hydration and paints
const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const sparksFor = (seed, count) =>
  Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI * (0.12 + 0.76 * rand(seed * 31 + i));
    const speed = 50 + 95 * rand(seed * 17 + i * 3);
    const round = (val) => Math.round(val * 10) / 10;
    return {
      x: round(Math.cos(angle) * speed),
      y: round(Math.sin(angle) * speed),
      fall: round(32 + 52 * rand(seed * 7 + i * 11)),
      size: round(2 + 2.5 * rand(seed * 5 + i)),
      duration: round(0.55 + 0.35 * rand(seed * 13 + i * 5)),
    };
  });

/**
 * Single spark emitted upon hammer blow, animated via hardware-accelerated Web Animations API
 */
const Spark = ({ spark, at, go }) => {
  const sparkRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const node = sparkRef.current;
    if (!go || !node || animationRef.current) return;

    const easing = 'ease-out';
    animationRef.current = node.animate(
      [
        { opacity: 0, transform: 'translate(0px, 0px)', offset: 0, easing },
        { opacity: 1, transform: 'translate(0px, 0px)', offset: 0.02, easing },
        { opacity: 1, transform: `translate(${spark.x * 0.6}px, ${spark.y * 0.6}px)`, offset: 0.4, easing },
        { opacity: 0, transform: `translate(${spark.x}px, ${spark.y + spark.fall}px)`, offset: 1 },
      ],
      { duration: spark.duration * 1000, delay: at * 1000, fill: 'both' }
    );
  }, [go, spark, at]);

  useEffect(() => {
    return () => {
      animationRef.current?.cancel();
      animationRef.current = null;
    };
  }, []);

  return (
    <span
      ref={sparkRef}
      style={{ opacity: 0, width: spark.size, height: spark.size }}
      className="fg-spark absolute rounded-full pointer-events-none"
    />
  );
};

const Sparks = ({ seed, count, at, go }) => {
  return (
    <span aria-hidden className="pointer-events-none absolute bottom-[0.1em] left-1/2 size-0">
      {sparksFor(seed, count).map((spark, index) => (
        <Spark key={index} spark={spark} at={at} go={go} />
      ))}
    </span>
  );
};

/**
 * ForgeIntroSplash:
 * A forged-wordmark splash intro inspired by Forge hardware hero.
 * Letters are struck one by one against a glowing anvil line with hammer jolts and spark showers.
 * The dot ember drops molten into place, followed by letter L.
 * Once forged, the wordmark takes flight and docks directly into the navbar logo [[ DAKSH.L ]].
 */
export default function ForgeIntroSplash({ onComplete }) {
  const [stage, setStage] = useState('dark'); // 'dark' | 'forge' | 'handoff' | 'skip' | 'done'
  const rootRef = useRef(null);
  const wordRef = useRef(null);
  const shakeX = useMotionValue(0);
  const skipRef = useRef(() => {});
  const shouldReduceMotion = useReducedMotion();

  const go = stage === 'forge' || stage === 'handoff';

  useEffect(() => {
    const timers = [];
    const later = (seconds, callback) => timers.push(window.setTimeout(callback, seconds * 1000));

    let cancelled = false;
    let handed = false;
    let started = false;

    const finish = () => {
      document.body.removeAttribute('data-splash');
      setStage('done');
      onComplete?.();
    };

    // Reduced motion or bypass check
    if (shouldReduceMotion) {
      finish();
      return () => {};
    }

    document.body.setAttribute('data-splash', 'on');

    const handoff = () => {
      if (handed) return;
      handed = true;
      const word = wordRef.current;
      const logo = document.getElementById('navbar-brand-logo');

      setStage('handoff');

      if (!word || !logo) {
        later(0.3, finish);
        return;
      }

      const from = word.getBoundingClientRect();
      const to = logo.getBoundingClientRect();

      if (to.height === 0 || to.width === 0) {
        later(0.3, finish);
        return;
      }

      const fromCenterX = from.left + from.width / 2;
      const fromCenterY = from.top + from.height / 2;
      const toCenterX = to.left + to.width / 2;
      const toCenterY = to.top + to.height / 2;

      // Fit cleanly inside the exact navbar brand glyph box between [[ and ]]
      const targetScale = Math.min(to.width / from.width, to.height / from.height);

      // Reveal the real navbar logo smoothly right as the flying wordmark docks
      later(FLIGHT_DURATION * 0.78, () => {
        document.body.removeAttribute('data-splash');
      });

      animate(
        word,
        {
          x: [0, toCenterX - fromCenterX],
          y: [0, toCenterY - fromCenterY],
          scale: [1, targetScale],
          opacity: [1, 1, 0],
        },
        {
          duration: FLIGHT_DURATION,
          ease: [0.65, 0, 0.2, 1],
          opacity: { duration: FLIGHT_DURATION, times: [0, 0.78, 1], ease: 'easeOut' },
        }
      ).then(finish);
    };

    const jolt = (strength) => {
      animate(shakeX, [0, -strength, strength * 0.6, 0], { duration: 0.16 });
    };

    const begin = () => {
      if (cancelled) return;
      setStage('forge');

      // Schedule hammer blow jolts
      PREFIX_LETTERS.forEach((_, index) => later(impactAt(index), () => jolt(2.2)));
      later(DOT_IMPACT, () => jolt(3.5));
      later(SUFFIX_IMPACT, () => jolt(2.4));
      later(HANDOFF_AT, handoff);
    };

    const start = () => {
      if (started || cancelled) return;
      started = true;
      begin();
    };

    // Wait for brand font to be loaded, with failsafe fallback
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => !cancelled && start());
    }
    later(0.2, start);

    // Skip handler: clicking or pressing any key gracefully fades the intro
    const handleSkip = () => {
      if (handed) return;
      handed = true;
      started = true;
      timers.forEach((t) => window.clearTimeout(t));
      timers.length = 0;
      setStage('skip');
      later(0.25, finish);
    };

    skipRef.current = handleSkip;

    const handleKeyDown = (e) => {
      // Trigger skip on any key
      handleSkip();
    };

    window.addEventListener('keydown', handleKeyDown, { once: true });

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('keydown', handleKeyDown);
      document.body.removeAttribute('data-splash');
    };
  }, [shouldReduceMotion, onComplete, shakeX]);

  if (stage === 'done') return null;

  return (
    <div
      ref={rootRef}
      aria-label="Portfolio Introduction Splash"
      role="presentation"
      onPointerDown={() => skipRef.current()}
      className="fg-splash fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden"
    >
      {/* Dark Backdrop: smoothly lifts during flight to uncover the portfolio underneath */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 'handoff' || stage === 'skip' ? 0 : 1 }}
        transition={{ duration: stage === 'skip' ? 0.25 : FLIGHT_DURATION * 0.85, ease: 'easeInOut' }}
        className="absolute inset-0 bg-[#07090e]"
      />

      {/* Cyber Heat Field: glows and expands behind the wordmark during forging */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: stage === 'forge' ? 1 : 0, scale: stage === 'forge' ? 1 : 1.25 }}
        transition={{ duration: stage === 'forge' ? HANDOFF_AT : 0.45, ease: 'easeOut' }}
        className="fg-splash-heat absolute w-[80vmin] h-[80vmin] rounded-full pointer-events-none"
      />

      {/* Camera Jolt Container: shakes with each hammer blow */}
      <motion.div
        style={{ x: shakeX }}
        animate={{ opacity: stage === 'skip' ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        className="relative flex flex-col items-center pointer-events-none"
      >
        {/* Wordmark Container */}
        <div
          ref={wordRef}
          className="fg-logo fg-splash-word text-white font-bold relative flex items-baseline origin-center leading-none tracking-wider sm:tracking-widest"
        >
          {/* Anvil Line: Glowing horizontal cyan bar against which letters are forged */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0.3 }}
            animate={{ opacity: stage === 'forge' ? 1 : 0, scaleX: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute inset-x-[-8%] bottom-[0.02em] h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent shadow-[0_0_12px_rgba(6,182,212,0.6)]"
          />

          {/* Letters 1-5: D A K S H */}
          {PREFIX_LETTERS.map((letter, index) => (
            <span key={index} className="relative inline-block">
              <motion.span
                initial={{ opacity: 0 }}
                animate={
                  go
                    ? {
                        opacity: 1,
                        y: ['-0.34em', '0em', '0em'],
                        scaleY: [1.12, 0.82, 1],
                        scaleX: [0.94, 1.14, 1],
                        color: COOLING,
                        textShadow: GLOW,
                      }
                    : { opacity: 0 }
                }
                transition={{
                  opacity: { duration: 0.05, delay: strikeAt(index) },
                  y: { duration: STRIKE, delay: strikeAt(index), times: [0, 0.35, 1], ease: 'easeOut' },
                  scaleY: { duration: STRIKE, delay: strikeAt(index), times: [0, 0.35, 1] },
                  scaleX: { duration: STRIKE, delay: strikeAt(index), times: [0, 0.35, 1] },
                  color: { duration: 1.2, delay: strikeAt(index) + 0.08, times: [0, 0.2, 0.55, 1] },
                  textShadow: { duration: 1.2, delay: strikeAt(index) + 0.08, times: [0, 0.2, 0.55, 1] },
                }}
                className="inline-block origin-bottom"
              >
                {letter}
              </motion.span>

              {/* Anvil Impact Flash */}
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={go ? { opacity: [0, 1, 0] } : { opacity: 0 }}
                transition={{ duration: 0.45, delay: impactAt(index), times: [0, 0.15, 1] }}
                className="fg-splash-flash absolute inset-x-[-25%] bottom-[-0.08em] h-[0.16em]"
              />

              {/* Sparks thrown on impact */}
              <Sparks seed={index + 1} count={10} at={impactAt(index)} go={go} />
            </span>
          ))}

          {/* Ember Dot: Falls from above and lands molten between DAKSH and L */}
          <span className="relative inline-block mx-[0.02em]">
            <motion.span
              initial={{ opacity: 0 }}
              animate={go ? { opacity: 1, y: ['-1.8em', '0em', '-0.06em', '0em'] } : { opacity: 0 }}
              transition={{
                opacity: { duration: 0.05, delay: DOT_AT },
                y: { duration: DOT_DROP + 0.2, delay: DOT_AT, times: [0, 0.7, 0.85, 1], ease: 'easeIn' },
              }}
              className="fg-ember text-cyan-400 inline-block font-black"
            >
              .
            </motion.span>
            <Sparks seed={99} count={22} at={DOT_IMPACT} go={go} />
          </span>

          {/* Suffix Letter: L */}
          {SUFFIX_LETTERS.map((letter, index) => (
            <span key={`suffix-${index}`} className="relative inline-block">
              <motion.span
                initial={{ opacity: 0 }}
                animate={
                  go
                    ? {
                        opacity: 1,
                        y: ['-0.34em', '0em', '0em'],
                        scaleY: [1.12, 0.82, 1],
                        scaleX: [0.94, 1.14, 1],
                        color: COOLING,
                        textShadow: GLOW,
                      }
                    : { opacity: 0 }
                }
                transition={{
                  opacity: { duration: 0.05, delay: SUFFIX_STRIKE },
                  y: { duration: STRIKE, delay: SUFFIX_STRIKE, times: [0, 0.35, 1], ease: 'easeOut' },
                  scaleY: { duration: STRIKE, delay: SUFFIX_STRIKE, times: [0, 0.35, 1] },
                  scaleX: { duration: STRIKE, delay: SUFFIX_STRIKE, times: [0, 0.35, 1] },
                  color: { duration: 1.2, delay: SUFFIX_STRIKE + 0.08, times: [0, 0.2, 0.55, 1] },
                  textShadow: { duration: 1.2, delay: SUFFIX_STRIKE + 0.08, times: [0, 0.2, 0.55, 1] },
                }}
                className="inline-block origin-bottom"
              >
                {letter}
              </motion.span>

              {/* Anvil Impact Flash */}
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={go ? { opacity: [0, 1, 0] } : { opacity: 0 }}
                transition={{ duration: 0.45, delay: SUFFIX_IMPACT, times: [0, 0.15, 1] }}
                className="fg-splash-flash absolute inset-x-[-25%] bottom-[-0.08em] h-[0.16em]"
              />

              {/* Sparks thrown on impact */}
              <Sparks seed={101} count={12} at={SUFFIX_IMPACT} go={go} />
            </span>
          ))}
        </div>

        {/* Eyebrow Subtitle: Expands tracking beneath the forged wordmark */}
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.45em' }}
          animate={{
            opacity: stage === 'forge' ? 1 : 0,
            letterSpacing: stage === 'forge' ? '0.24em' : '0.45em',
          }}
          transition={{
            duration: stage === 'forge' ? 0.8 : 0.25,
            delay: stage === 'forge' ? DOT_IMPACT - 0.1 : 0,
          }}
          className="font-mono text-cyan-400/80 absolute top-[calc(100%+24px)] text-[10px] sm:text-xs tracking-widest whitespace-nowrap uppercase drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
        >
          FULL-STACK WEB & RAG ARCHITECT
        </motion.p>
      </motion.div>

      {/* Bottom Skip Indicator Hint */}
      <div className="absolute bottom-6 sm:bottom-8 right-6 sm:right-10 flex items-center gap-2 font-mono text-[10px] sm:text-[11px] text-slate-400/60 uppercase tracking-widest pointer-events-auto">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
        <span>Click or [ESC] to skip</span>
      </div>
    </div>
  );
}
