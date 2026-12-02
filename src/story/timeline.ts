/*
 * Timeline of the scroll-driven story video. All times are seconds of the combined video
 * (public/story/story.mp4, 63.92 s). Source clips: D:\KNG_Kiosify\story-videos\1.mp4 … 9.mp4
 *   1 hungry, glow appears, he turns            0.00 –  7.85
 *   2 panel forms, he turns his back, arms up   7.85 – 15.70
 *   3 jumps and taps the panel                 15.70 – 20.66
 *   4 burst becomes the rail, he rides off     20.66 – 27.70
 *   5 rides to the Square Stand kiosk          27.70 – 33.67
 *   6 adds food to the cart, taps card, paid   33.67 – 39.67 (trimmed after checkmark)
 *   7 beam to the Square cube, rides on        39.67 – 47.04 (starts at glowing checkmark + beam)
 *   8 kitchen: cooking, chef packs the bag     47.04 – 54.00 (trimmed duplicate handoff)
 *   9 handoff, bite, turns, glides into light  54.00 – 63.92
 * Moments below were measured on the frames of story.mp4.
 */

export const STORY_DURATION = 63.92;

/** Placement of things in the video frame, as fractions of the video box. */
export type Frame = {
  /** the glowing panel the logo sits on (clips 2–3) */
  panel: { cx: number; cy: number; w: number; h: number };
  /** where the fingertip taps the panel (clip 3) */
  tap: { x: number; y: number };
};

/** The vertical (9:16) story — used on phones, and on every screen while no 16:9 version exists. */
export const TALL = {
  src: '/story/story.mp4',
  srcSmall: '/story/story-sm.mp4',
  poster: '/story/still-1.jpg',
  aspect: 9 / 16,
  frame: { panel: { cx: 0.5, cy: 0.203, w: 0.656, h: 0.206 }, tap: { x: 0.75, y: 0.29 } } as Frame,
};

/**
 * The landscape (16:9) story for wide screens. Set this once 16:9 versions of the clips exist
 * (same order and lengths as the 9:16 ones, so the timeline below stays valid), encoded to
 * public/story/story-wide.mp4, and measure where the panel and the tap sit in that frame.
 */
export const WIDE: null | { src: string; poster: string; aspect: number; frame: Frame } = null;

/** Logo phases on the panel. */
export const LOGO = {
  formStart: 9.3, // particles gather as the panel appears
  formEnd: 10.8,
  burstStart: 18.05, // fingertip touches the panel
  burstEnd: 20.5,
};
/** A short mint flash hides the cut from the tap (clip 3) to the rail (clip 4). */
export const FLASH = { start: 20.35, peak: 20.68, end: 21.4 };
/** The last clip brightens into mint-white; we fade to the white page after it. */
export const EXIT = { start: 62.57, end: 63.92 };
/** The hero copy is shown while he is hungry (the glow appears at ~4 s). */
export const HERO = { end: 5.0 };

export type Stage = { id: string; start: number; end: number; tag: string; title: string; body: string };

/** Captions (and the progress rail) for the journey part of the story. */
export const STAGES: Stage[] = [
  {
    id: 'kiosify',
    start: 5.6,
    end: 20.4,
    tag: 'Meet Kiosify',
    title: 'One tap and lunch is on its way',
    body: 'A self-order kiosk and kitchen display that plug straight into the Square account you already use.',
  },
  {
    id: 'order',
    start: 20.8,
    end: 39.1,
    tag: 'Order',
    title: 'Guests order on a Square Stand',
    body: 'Photos, prices and modifiers come from your Square catalog. Guests tap, customize and pay by card in seconds — no line, no mistakes.',
  },
  {
    id: 'sync',
    start: 39.1,
    end: 43.67,
    tag: 'Square sync',
    title: 'Paid and synced to Square POS',
    body: 'The payment is approved by Square and the order lands in Square POS instantly — reports, taxes and payouts stay in one place.',
  },
  {
    id: 'kds',
    start: 43.67,
    end: 48.67,
    tag: 'Kitchen display',
    title: 'The ticket hits the kitchen',
    body: 'The order appears on the KDS and prints at the right station. Timers turn green, yellow and red so nothing runs late.',
  },
  {
    id: 'cook',
    start: 48.67,
    end: 54.67,
    tag: 'Cooking',
    title: 'Cooks work every item live',
    body: 'Notes are highlighted and every item is checked off as it is done. When the order is ready, it goes straight to the guest.',
  },
  {
    id: 'enjoy',
    start: 54.67,
    end: 63.92,
    tag: 'Handoff',
    title: 'Order. Pay. Eat.',
    body: 'From hungry to happy in minutes — and every step is already on your Kiosify dashboard.',
  },
];

/** Small UI "chips" laid over the video at the right moments (real text, so it stays sharp). */
export type Chip = { id: string; start: number; end: number; tone: 'mint' | 'green' | 'red' | 'amber' | 'dark'; icon: string; text: string; sub?: string };
export const CHIPS: Chip[] = [
  { id: 'cart1', start: 34.5, end: 35.4, tone: 'mint', icon: '🛒', text: '1 item', sub: '$9.50' },
  { id: 'cart2', start: 35.4, end: 36.3, tone: 'mint', icon: '🛒', text: '2 items', sub: '$23.50' },
  { id: 'cart3', start: 36.3, end: 37.4, tone: 'mint', icon: '🛒', text: '3 items', sub: '$30.00' },
  { id: 'tap', start: 37.4, end: 39.1, tone: 'dark', icon: '💳', text: 'Tap to pay', sub: 'on Square Stand' },
  { id: 'approved', start: 39.1, end: 40.07, tone: 'green', icon: '✓', text: 'Approved', sub: '$30.00 · Square' },
  { id: 'synced', start: 40.07, end: 43.67, tone: 'mint', icon: '⇄', text: 'Synced to Square POS', sub: 'Order #9684' },
  { id: 'kds', start: 43.67, end: 46.27, tone: 'red', icon: '▣', text: '#9684 · New order', sub: 'Kitchen display · Grill' },
  { id: 'ticket', start: 46.27, end: 48.67, tone: 'dark', icon: '🧾', text: 'Ticket printed', sub: 'Star printer · Grill' },
  { id: 'cooking', start: 49.27, end: 53.27, tone: 'amber', icon: '⏱', text: 'Cooking · 04:12', sub: '2 of 3 done' },
  { id: 'ready', start: 53.27, end: 54.87, tone: 'green', icon: '✓', text: 'Ready! #9684', sub: 'Handed to Minh Anh' },
];

/** One still per scene for the reduced-motion version (taken mid-scene from story.mp4). */
export const STILL_TIMES = [1.0, 12.5, 18.4, 24.0, 31.5, 39.6, 43.67, 51.67, 58.67];
export const STILLS = [
  { src: '/story/still-1.jpg', caption: 'Hungry?' },
  { src: '/story/still-2.jpg', caption: 'Kiosify lights up' },
  { src: '/story/still-3.jpg', caption: 'One tap' },
  { src: '/story/still-4.jpg', caption: 'Off along the track' },
  { src: '/story/still-5.jpg', caption: 'To the Square Stand' },
  { src: '/story/still-6.jpg', caption: 'Order & pay' },
  { src: '/story/still-7.jpg', caption: 'Synced to Square POS' },
  { src: '/story/still-8.jpg', caption: 'Cooked live' },
  { src: '/story/still-9.jpg', caption: 'Order. Pay. Eat.' },
];
