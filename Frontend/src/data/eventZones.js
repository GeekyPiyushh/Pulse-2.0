/**
 * PULSE — Event Zones & Hero Media Configuration
 * 
 * SWAPPING IMAGES GUIDE:
 * To replace placeholder illustrations with actual production event photography,
 * simply change the `image` or `src` path below to your image files (JPG, PNG, WebP).
 * Recommended formats:
 * - Landscape zone cards: 16:10 or 16:9 ratio, min 1600px wide.
 * - Portrait zone cards: 3:4 or 2:3 ratio, min 1200px tall.
 * - Hero scattered media: Aspect ratios indicated per item in heroMedia.
 */

// Zone Card Images (Photographic)
import entryGateImg from '../assets/event/entry-gate.jpg';
import mainStageImg from '../assets/event/main-stage.jpg';
import registrationImg from '../assets/event/registration.jpg';
import foodZoneImg from '../assets/event/food-zone.jpg';
import backstageImg from '../assets/event/backstage.jpg';

// Hero Photographic Media (WebP 1200px under 250KB)
import mainStageWebp from '../assets/event/main-stage.webp';
import backstageWebp from '../assets/event/backstage.webp';
import registrationWebp from '../assets/event/registration.webp';
import entryGateWebp from '../assets/event/entry-gate.webp';
import foodZoneWebp from '../assets/event/food-zone.webp';
import crowdStageWebp from '../assets/event/crowd-stage.webp';

// Hero Fallback Placeholders
import heroLeftTop from '../assets/event/hero-left-top.svg';
import heroLeftBot from '../assets/event/hero-left-bot.svg';
import heroCenterCrowd from '../assets/event/hero-center-crowd.svg';
import heroBridgeStage from '../assets/event/hero-bridge-stage.svg';
import heroRightPort1 from '../assets/event/hero-right-portrait1.svg';
import heroRightPort2 from '../assets/event/hero-right-portrait2.svg';
import heroRightTop from '../assets/event/hero-right-top.svg';

/**
 * 5 Event Zones — Asymmetric Width Sequence (§6.3)
 * Exact spec:
 * 1. ENTRY GATE, lead landscape (~58-60vw), 18 / 20 VOLUNTEERS · GAP 2
 * 2. MAIN STAGE, portrait (~35-40vw), 14 / 16 · 2 POSITIONS OPEN
 * 3. REGISTRATION, landscape, 12 / 12 · FULL COVERAGE
 * 4. FOOD ZONE, portrait, 09 / 10 · GAP 1
 * 5. BACKSTAGE, landscape, 08 / 08 · COVERED
 */
export const eventZones = [
  {
    id: 'entry-gate',
    index: '01',
    name: 'ENTRY GATE',
    type: 'landscape',
    widthVw: 62, // Prominent lead landscape
    aspectRatio: '16/10',
    image: entryGateImg,
    staffed: 18,
    required: 20,
    gap: 2,
    status: '18 / 20 VOLUNTEERS · GAP 2',
    caption: 'Security turnstiles and primary crowd check-in lanes',
    route: '/assignments?zone=entry-gate',
    isLead: true,
  },
  {
    id: 'main-stage',
    index: '02',
    name: 'MAIN STAGE',
    type: 'portrait',
    widthVw: 42, // Prominent portrait
    aspectRatio: '3/4',
    image: mainStageImg,
    staffed: 14,
    required: 16,
    gap: 2,
    status: '14 / 16 · 2 POSITIONS OPEN',
    caption: 'Front of house audio, lighting towers, and pit coordination',
    route: '/assignments?zone=main-stage',
    isLead: false,
  },
  {
    id: 'registration',
    index: '03',
    name: 'REGISTRATION',
    type: 'landscape',
    widthVw: 54, // Landscape
    aspectRatio: '16/10',
    image: registrationImg,
    staffed: 12,
    required: 12,
    gap: 0,
    status: '12 / 12 · FULL COVERAGE',
    caption: 'Accreditation desks, attendee badge print, and VIP reception',
    route: '/assignments?zone=registration',
    isLead: false,
  },
  {
    id: 'food-zone',
    index: '04',
    name: 'FOOD ZONE',
    type: 'portrait',
    widthVw: 40, // Portrait
    aspectRatio: '3/4',
    image: foodZoneImg,
    staffed: 9,
    required: 10,
    gap: 1,
    status: '09 / 10 · GAP 1',
    caption: 'Vendor queues, water replenishment, and waste sanitation',
    route: '/assignments?zone=food-zone',
    isLead: false,
  },
  {
    id: 'backstage',
    index: '05',
    name: 'BACKSTAGE',
    type: 'landscape',
    widthVw: 52, // Landscape
    aspectRatio: '16/10',
    image: backstageImg,
    staffed: 8,
    required: 8,
    gap: 0,
    status: '08 / 08 · COVERED',
    caption: 'Production comms, road cases, artist lounge, and green room',
    route: '/assignments?zone=backstage',
    isLead: false,
  },
];

/**
 * TUNING CONFIG: Hero Media (§5)
 * Six primary scattered photo cards + two below-the-fold bridge media.
 * Card style: edge-to-edge, 6px radius, no border, no padding, no shadow.
 * Positions and widths use viewport percentages with min(<vw>, <vh-based value>) to shrink in short windows.
 */
export const heroMedia = [
  {
    id: 'hero-1',
    slot: 1,
    zoneId: 'main-stage',
    subject: 'Main Stage concert lights and crowd',
    src: mainStageWebp || heroRightTop,
    left: '23vw',
    top: '10vh',
    width: 'min(8vw, 17vh)',
    aspectRatio: '3/4',
    speed: 1.35,
    zIndex: 3,
    caption: 'MAIN STAGE · 14/16',
    alt: 'Main Stage concert stage and lighting',
    isBridge: false,
    initialVisible: true,
  },
  {
    id: 'hero-2',
    slot: 2,
    zoneId: 'backstage',
    subject: 'Backstage crew and wings',
    src: backstageWebp || heroRightPort1,
    left: '60vw',
    top: '8vh',
    width: 'min(9vw, 19vh)',
    aspectRatio: '4/3',
    speed: 1.4,
    zIndex: 3,
    caption: 'BACKSTAGE · 08/08',
    alt: 'Backstage production crew and artist wings',
    isBridge: false,
    initialVisible: true,
  },
  {
    id: 'hero-3',
    slot: 3,
    zoneId: 'registration',
    subject: 'Event registration desk and volunteers',
    src: registrationWebp || heroLeftTop,
    left: '6vw',
    top: '37vh',
    width: 'min(8vw, 17vh)',
    aspectRatio: '3/4',
    speed: 1.25,
    zIndex: 3,
    caption: 'REGISTRATION · 12/12',
    alt: 'Event registration desk and attendee badge check-in',
    isBridge: false,
    initialVisible: true,
  },
  {
    id: 'hero-4',
    slot: 4,
    zoneId: 'entry-gate',
    subject: 'Festival entrance crowd and turnstiles',
    src: entryGateWebp || heroLeftBot,
    left: '7vw',
    top: '77vh',
    width: 'min(12vw, 25vh)',
    aspectRatio: '4/5',
    speed: 1.0,
    zIndex: 3,
    caption: 'ENTRY GATE · 18/20',
    alt: 'Festival entrance gates and entry security turnstiles',
    isBridge: false,
    initialVisible: true,
  },
  {
    id: 'hero-5',
    slot: 5,
    zoneId: 'food-zone',
    subject: 'Food zone stalls and concessions at night',
    src: foodZoneWebp || heroRightPort2,
    left: '86vw',
    top: '50vh',
    width: 'min(8vw, 17vh)',
    aspectRatio: '3/4',
    speed: 1.05,
    zIndex: 2, // Behind slot 6
    caption: 'FOOD ZONE · 09/10',
    alt: 'Festival food stalls and concession area at night',
    isBridge: false,
    initialVisible: true,
  },
  {
    id: 'hero-6',
    slot: 6,
    zoneId: 'main-stage',
    subject: 'Festival crowd under red concert stage lights',
    src: crowdStageWebp || backstageImg,
    left: '81vw',
    top: '70vh',
    width: 'min(10vw, 21vh)',
    aspectRatio: '2/3',
    speed: 1.0,
    zIndex: 4, // In front of slot 5, overlapping lower-left
    caption: 'MAIN STAGE · CROWD',
    alt: 'Festival crowd hands raised under red stage lights',
    isBridge: false,
    initialVisible: true,
  },
  {
    id: 'hero-7-small-crowd',
    slot: 7,
    zoneId: 'entry-gate',
    subject: 'Small crowd shot rising into view',
    src: entryGateWebp || heroCenterCrowd,
    left: '27.7vw',
    top: '108vh',
    width: 'min(8.9vw, 18vh)',
    aspectRatio: '1.43/1',
    speed: 1.1,
    zIndex: 3,
    caption: 'ENTRY GATE · FLOW',
    alt: 'Festival crowd ingress line',
    isBridge: false,
    initialVisible: false,
  },
  {
    id: 'hero-8-bridge-dj',
    slot: 8,
    zoneId: 'main-stage',
    subject: 'Bridge DJ (grows and drifts toward strip)',
    src: mainStageWebp || heroBridgeStage,
    left: '52.4vw',
    top: '108vh',
    width: 'min(9vw, 18vh)',
    aspectRatio: '4/3',
    speed: 1.0,
    zIndex: 5,
    caption: 'MAIN STAGE · 14/16',
    alt: 'Main Stage production deck and DJ lighting',
    isBridge: true,
    initialVisible: false,
  },
];

export default { eventZones, heroMedia };
