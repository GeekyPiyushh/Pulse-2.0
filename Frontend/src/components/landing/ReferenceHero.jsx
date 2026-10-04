import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import CoordinationOrb from './CoordinationOrb';
import FloatingEventMedia from './FloatingEventMedia';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

/**
 * TUNING CONFIG: Reference Hero (§2, §3, §4, §8)
 * - Viewport reference: 1908 × 795
 * - Background: cool near-black (#0a0a10)
 * - One shared center: headline, globe, and Menu pill at left: 50%; transform: translateX(-50%)
 * - Headline: (50vw, 62vh), Archivo 900, clamp(32px, min(4.7vw, 8.5vh), 96px), width capped at ~44vw
 * - Globe: (50vw, 60vh), diameter min(27vw, 64vh), wireframe line loops with orbit ring
 * - Stacking: Globe (z: 2), Photos (z: 3-5), Headline (z: 10)
 */
export const HERO_CONFIG = {
  headlineCenter: { x: '50%', y: '62vh' },
  globeCenter: { x: '50%', y: '60vh' },
  bgColor: '#0a0a10',
  stageHeight: '112vh',
};

export function ReferenceHero() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotionSafe();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Base 1:1 Natural scroll translation across hero exit
  const masterY = useTransform(
    scrollYProgress,
    [0, 0.72],
    ['0vh', '-65vh']
  );

  // Globe lags master natural scroll by at most ~2vh
  const globeY = useTransform(
    scrollYProgress,
    [0, 0.72],
    ['0vh', '-63vh']
  );

  // Headline fades out smoothly during hero exit
  const headlineOpacity = useTransform(
    scrollYProgress,
    [0, 0.52],
    [1, 0]
  );

  return (
    <div
      ref={containerRef}
      id="reference-hero"
      className="pulse-reference-hero-container"
      style={{
        position: 'relative',
        backgroundColor: HERO_CONFIG.bgColor,
        color: '#FFFFFF',
        height: shouldReduceMotion ? '100dvh' : HERO_CONFIG.stageHeight,
        width: '100%',
        zIndex: 10,
        overflowX: 'clip', // overflow-x: clip on hero wrapper only, never overflow: hidden on html/body
      }}
    >
      {/* Viewport Stage: 100dvh minimum height, relative positioning with vw/vh */}
      <div
        className="pulse-dark-stage"
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          width: '100%',
          height: '100dvh',
          minHeight: '100dvh',
          overflow: 'clip',
          backgroundColor: HERO_CONFIG.bgColor,
        }}
      >
        {/* Layer 1: Background Wireframe Coordination Orb (z-index 2) */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            y: shouldReduceMotion ? 0 : globeY,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <CoordinationOrb />
        </motion.div>

        {/* Layer 2: Scattered Floating Photographic Media Cards & Bridge (z-index 3-5) */}
        <FloatingEventMedia scrollYProgress={scrollYProgress} />

        {/* Layer 3: Centered Display Headline (z-index 10, above globe) */}
        {/* Outer static container permanently preserves exact center at 50%, 62vh */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '62vh',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            zIndex: 10,
            pointerEvents: 'none',
            width: '100%',
            maxWidth: '44vw',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          className="pulse-hero-headline-wrap"
        >
          {/* Inner motion container applies scroll translation & fade without overwriting center */}
          <motion.div
            style={{
              y: shouldReduceMotion ? 0 : masterY,
              opacity: shouldReduceMotion ? 1 : headlineOpacity,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <h1
              style={{
                fontFamily: "'Archivo', 'Archivo Black', sans-serif",
                fontVariationSettings: "'wdth' 120, 'wght' 900",
                fontWeight: 900,
                fontSize: 'clamp(32px, min(4.7vw, 8.5vh), 96px)',
                lineHeight: 0.94,
                letterSpacing: '-0.01em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
                margin: 0,
                padding: 0,
                textAlign: 'center',
                textWrap: 'balance',
                textShadow: '0 0 24px rgba(10, 10, 16, 0.65)',
                width: '100%',
              }}
              className="pulse-hero-display-h1"
            >
              EVERY PERSON.<br />
              EVERY ZONE.<br />
              IN SYNC.
            </h1>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default ReferenceHero;
