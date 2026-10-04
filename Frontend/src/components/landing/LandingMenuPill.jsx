import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouteWipe } from './RouteWipeTransition';
import LiveDot from './primitives/LiveDot';

/**
 * TUNING CONFIG: Menu Pill & Chrome (§6)
 * - Width: ~15.3vw (min 220px, max 290px)
 * - Height: 64px
 * - Bottom offset: 37px above viewport bottom
 * - Radius: 6px
 * - Background: solid #1b1b22
 * - "Menu" label on left: 20px, weight 600, white
 * - Two-line hamburger icon on right
 * - Handle: 50x10px, 1.5px border (white at 60%), fully rounded, 15px above bottom, centered
 * - Both stay fixed throughout the landing page without transformed ancestor interference
 */
const MENU_CONFIG = {
  width: 'clamp(220px, 15.3vw, 290px)',
  height: '64px',
  bottomOffset: '37px',
  radius: '6px',
  bgColor: '#1b1b22',
  handleWidth: '50px',
  handleHeight: '10px',
  handleBottom: '15px',
};

export function LandingMenuPill() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreamInView, setIsCreamInView] = useState(false);
  const pillRef = useRef(null);
  const { wipeTo } = useRouteWipe();

  // IntersectionObserver to flip top mark theme when cream section enters
  useEffect(() => {
    const creamEl = document.getElementById('cream-world') || document.getElementById('zone-coverage');
    if (!creamEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsCreamInView(entry.isIntersecting);
      },
      {
        threshold: 0.05,
        rootMargin: '-60px 0px 0px 0px',
      }
    );

    observer.observe(creamEl);
    return () => observer.disconnect();
  }, []);

  // Close on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      if (pillRef.current && !pillRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const navItems = [
    { label: 'EVENT', target: '#reference-hero' },
    { label: 'ZONES', target: '#event-zone-sequence' },
    { label: 'PULSE', target: '#live-numbers' },
    { label: 'STAFFING', target: '#zone-coverage' },
    { label: 'NETWORK', target: '#volunteer-flow' },
    { label: 'CONTROL', target: '#operations' },
    { label: 'DISPATCH', target: '#enter-control' },
  ];

  const handleNavClick = (item) => {
    setIsOpen(false);
    if (item.action) {
      item.action();
      return;
    }

    if (item.target) {
      if (window.__pulse_lenis) {
        window.__pulse_lenis.scrollTo(item.target, { offset: -20, duration: 1.2 });
      } else {
        const targetEl = document.querySelector(item.target);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  };

  return (
    <>
      {/* Top-Left Fixed PULSE Mark (§6: keep as is) */}
      <a
        href="#reference-hero"
        onClick={(e) => {
          e.preventDefault();
          if (window.__pulse_lenis) {
            window.__pulse_lenis.scrollTo(0, { duration: 1.2 });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        style={{
          position: 'fixed',
          top: '32px',
          left: 'clamp(1.5rem, 4vw, 3.5rem)',
          zIndex: 80,
          color: isCreamInView ? '#17150F' : '#FFFFFF',
          textDecoration: 'none',
          fontSize: '1.25rem',
          fontWeight: 900,
          letterSpacing: '-0.02em',
          fontFamily: "'Archivo', 'Archivo Black', sans-serif",
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'color 0.3s ease',
        }}
        aria-label="PULSE Home"
      >
        <span>PULSE</span>
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: '#F5452C',
            boxShadow: '0 0 8px #F5452C',
          }}
        />
      </a>

      {/* Expanded Navigation Panel (Expands upward from pill) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              bottom: '112px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 'clamp(280px, 22vw, 340px)',
              backgroundColor: '#1b1b22',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '8px',
              padding: '1.25rem',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85)',
              zIndex: 95,
              pointerEvents: 'auto',
            }}
            role="dialog"
            aria-label="Navigation Menu"
          >
            {/* Header Status in Panel */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '12px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                marginBottom: '12px',
              }}
              className="font-mono"
            >
              <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.55)', letterSpacing: '0.12em' }}>
                PULSE // MENU
              </span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.72rem',
                  color: '#F5452C',
                  fontWeight: 700,
                }}
              >
                <LiveDot size={6} />
                <span>EVENT ACTIVE</span>
              </div>
            </div>

            {/* Anchors List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {navItems.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleNavClick(item)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'none',
                    border: 'none',
                    color: '#FFFFFF',
                    padding: '10px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    transition: 'background-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: '0.8rem' }} className="font-mono">
                    0{idx + 1}
                  </span>
                </button>
              ))}
            </div>

            {/* Primary Action Button to Enter Dashboard */}
            <button
              onClick={() => {
                setIsOpen(false);
                wipeTo('/dashboard');
              }}
              style={{
                width: '100%',
                marginTop: '14px',
                backgroundColor: '#FFFFFF',
                color: '#07070c',
                border: 'none',
                borderRadius: '4px',
                padding: '12px',
                fontWeight: 700,
                fontSize: '0.82rem',
                fontFamily: 'var(--font-mono, monospace)',
                letterSpacing: '0.12em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background-color 0.2s ease, color 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#F5452C';
                e.currentTarget.style.color = '#FFFFFF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#FFFFFF';
                e.currentTarget.style.color = '#07070c';
              }}
            >
              <span>ENTER LIVE CONTROL</span>
              <span>→</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Menu Pill (§6: about 15.3vw wide × 64px tall, position: fixed; left: 50%; transform: translateX(-50%); bottom: 37px; radius 6px, solid #1b1b22) */}
      <button
        ref={pillRef}
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          position: 'fixed',
          bottom: MENU_CONFIG.bottomOffset,
          left: '50%',
          transform: 'translateX(-50%)',
          width: MENU_CONFIG.width,
          height: MENU_CONFIG.height,
          backgroundColor: MENU_CONFIG.bgColor,
          borderRadius: MENU_CONFIG.radius,
          border: '1px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: '26px',
          paddingRight: '22px',
          cursor: 'pointer',
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.75)',
          zIndex: 90,
          pointerEvents: 'auto',
          transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
        }}
        aria-expanded={isOpen}
        aria-label="Toggle navigation menu"
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
        }}
      >
        {/* "Menu" label left (about 20px, weight 600, white) */}
        <span
          style={{
            color: '#FFFFFF',
            fontSize: '20px',
            fontWeight: 600,
            fontFamily: "'Space Grotesk', sans-serif",
            letterSpacing: '-0.01em',
          }}
        >
          Menu
        </span>

        {/* Two-line hamburger icon right */}
        <div
          style={{
            width: '32px',
            height: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              width: '32px',
              height: '2px',
              backgroundColor: '#FFFFFF',
              borderRadius: '1px',
              transition: 'transform 0.25s ease',
              transform: isOpen ? 'translateY(6px) rotate(45deg)' : 'none',
            }}
          />
          <span
            style={{
              width: '32px',
              height: '2px',
              backgroundColor: '#FFFFFF',
              borderRadius: '1px',
              transition: 'transform 0.25s ease',
              transform: isOpen ? 'translateY(-6px) rotate(-45deg)' : 'none',
            }}
          />
        </div>
      </button>

      {/* Below it, a handle: outlined pill about 50×10px, 1.5px border (white at about 60% opacity), fully rounded, about 15px above viewport bottom, centered (§6) */}
      <div
        style={{
          position: 'fixed',
          bottom: MENU_CONFIG.handleBottom,
          left: '50%',
          transform: 'translateX(-50%)',
          width: MENU_CONFIG.handleWidth,
          height: MENU_CONFIG.handleHeight,
          borderRadius: '999px',
          border: '1.5px solid rgba(255, 255, 255, 0.6)',
          pointerEvents: 'none',
          zIndex: 91,
        }}
        aria-hidden="true"
      />
    </>
  );
}

export default LandingMenuPill;
