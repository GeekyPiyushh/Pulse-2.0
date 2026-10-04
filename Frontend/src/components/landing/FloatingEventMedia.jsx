import React, { useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { heroMedia, eventZones } from '../../data/eventZones';
import { useRouteWipe } from './RouteWipeTransition';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

/**
 * TUNING CONFIG: Hero Scattered Photo Cards (§5, §7, §8)
 * - Edge-to-edge photo fill (no border, no padding, no shadow, corner radius 6px)
 * - Cinematic grade: contrast(1.08) saturate(1.1) brightness(0.9), film-grain 7%, faint vignette
 * - Keyboard accessible <Link> with aria-label="Open [Zone Name] zone"
 * - Hover / focus: image scales 1.03, tiny mono tag fades in below card
 * - Upper photos exit faster (1.1x–1.5x), bridge image grows from 9vw to 18.9vw
 */
export function FloatingEventMedia({ scrollYProgress }) {
  const shouldReduceMotion = useReducedMotionSafe();
  const { wipeTo } = useRouteWipe();
  const [hoveredCardId, setHoveredCardId] = useState(null);

  // Global layer opacity fades out as transition into strip takes over
  const layerOpacity = useTransform(
    scrollYProgress,
    [0.55, 0.85],
    [1, 0]
  );

  return (
    <motion.div
      className="pulse-floating-media-layer"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'box-none',
        zIndex: 4,
        overflow: 'visible',
        opacity: shouldReduceMotion ? 1 : layerOpacity,
      }}
    >
      {heroMedia.map((item) => {
        return (
          <ScatteredCard
            key={item.id}
            item={item}
            scrollYProgress={scrollYProgress}
            shouldReduceMotion={shouldReduceMotion}
            onSelectZone={() => wipeTo(`/assignments?zone=${item.zoneId}`)}
            isHovered={hoveredCardId === item.id}
            onHoverStart={() => setHoveredCardId(item.id)}
            onHoverEnd={() => setHoveredCardId(null)}
          />
        );
      })}
    </motion.div>
  );
}

function ScatteredCard({
  item,
  scrollYProgress,
  shouldReduceMotion,
  onSelectZone,
  isHovered,
  onHoverStart,
  onHoverEnd,
}) {
  const isBridge = Boolean(item.isBridge);
  const zoneInfo = eventZones.find((z) => z.id === item.zoneId) || eventZones[0];

  // Natural scroll baseline with upper photo speed boost (§8: slots 1–3 exit 1.1x–1.5x)
  const travelDistance = item.speed > 1.1 ? -105 * item.speed : -68 * item.speed;
  const yTranslate = useTransform(
    scrollYProgress,
    [0, 0.72],
    ['0vh', `${travelDistance}vh`]
  );

  // Below-the-fold entrance (small crowd & bridge image rise into view)
  const belowFoldTranslate = useTransform(
    scrollYProgress,
    [0, 0.74],
    ['0vh', '-72vh']
  );

  // Bridge image growth (§8: starts at ~9vw, grows to ~18.9vw by ~74vh of scroll, radius 6px to 12px)
  const bridgeScale = useTransform(
    scrollYProgress,
    [0, 0.74],
    [1.0, 2.1]
  );

  const bridgeRadius = useTransform(
    scrollYProgress,
    [0, 0.74],
    ['6px', '12px']
  );

  const bridgeX = useTransform(
    scrollYProgress,
    [0, 0.74],
    ['0vw', '-4.8vw']
  );

  const isBelowFold = !item.initialVisible;

  const effectiveY = shouldReduceMotion
    ? 0
    : isBelowFold
    ? belowFoldTranslate
    : yTranslate;

  return (
    <motion.div
      style={{
        position: 'absolute',
        top: item.top,
        left: item.left,
        width: item.width,
        aspectRatio: item.aspectRatio,
        zIndex: item.zIndex,
        y: effectiveY,
        x: isBridge && !shouldReduceMotion ? bridgeX : 0,
        scale: isBridge && !shouldReduceMotion ? bridgeScale : 1,
        pointerEvents: 'auto',
      }}
      className={`pulse-scatter-card-wrap pulse-photo-slot-${item.slot} ${isBridge ? 'is-bridge' : ''}`}
    >
      <Link
        to={`/assignments?zone=${item.zoneId}`}
        onClick={(e) => {
          e.preventDefault();
          onSelectZone();
        }}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
        onFocus={onHoverStart}
        onBlur={onHoverEnd}
        aria-label={`Open ${zoneInfo.name} zone`}
        className="pulse-scatter-card-link"
        style={{
          width: '100%',
          height: '100%',
          padding: 0,
          margin: 0,
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          display: 'block',
          position: 'relative',
          borderRadius: isBridge && !shouldReduceMotion ? bridgeRadius : '6px',
          overflow: 'visible',
          textDecoration: 'none',
        }}
      >
        {/* Edge-to-edge photo card frame (no cream/white border, no padding, no shadow, corner radius 6px) */}
        <motion.div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: isBridge && !shouldReduceMotion ? bridgeRadius : '6px',
            overflow: 'hidden',
            backgroundColor: '#0a0a10',
            position: 'relative',
          }}
          className="pulse-scatter-card-inner"
        >
          {/* Photographic image with unified cinematic grade: contrast 1.08, saturate 1.1, brightness 0.9 */}
          <img
            src={item.src}
            alt={item.alt || item.subject}
            loading="eager"
            decoding="async"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              display: 'block',
              filter: 'contrast(1.08) saturate(1.1) brightness(0.9)',
              transform: isHovered ? 'scale(1.03)' : 'scale(1)',
              transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />

          {/* Faint edge vignette */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              borderRadius: isBridge && !shouldReduceMotion ? bridgeRadius : '6px',
              background: 'radial-gradient(circle at center, transparent 60%, rgba(0, 0, 0, 0.45) 100%)',
            }}
          />

          {/* Subtle film-grain overlay (6–8% opacity) */}
          <div
            className="pulse-film-grain"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              borderRadius: isBridge && !shouldReduceMotion ? bridgeRadius : '6px',
              opacity: 0.07,
            }}
          />
        </motion.div>

        {/* Hover/focus tiny mono tag below card (§7: fades in below, e.g. MAIN STAGE · 14/16) */}
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: '6px',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.08em',
            color: '#FFFFFF',
            backgroundColor: 'rgba(10, 10, 16, 0.85)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            padding: '3px 8px',
            borderRadius: '2px',
            textTransform: 'uppercase',
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? 'translateY(0)' : 'translateY(-3px)',
            transition: 'opacity 0.2s ease, transform 0.2s ease',
            zIndex: 10,
          }}
          className="font-mono"
        >
          {zoneInfo.name} · {zoneInfo.staffed}/{zoneInfo.required}
        </div>
      </Link>
    </motion.div>
  );
}

export default FloatingEventMedia;
