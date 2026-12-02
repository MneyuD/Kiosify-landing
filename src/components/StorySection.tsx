import { useEffect, useRef, useState } from 'react';
import { LogoParticles } from '../story/logoParticles';
import { CHIPS, EXIT, FLASH, HERO, STAGES, STILLS, STORY_DURATION, TALL, WIDE } from '../story/timeline';
import './story.css';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (a: number, b: number, x: number) => clamp01((x - a) / (b - a));

/** Static version for people who prefer reduced motion: one still per scene. */
function StoryStills() {
  return (
    <section className="story-static" id="story" aria-label="How an order flows through Kiosify">
      <div className="story-static-head">
        <p className="story-eyebrow">Self-order kiosk · Kitchen display · Square POS</p>
        <h1 className="story-h1">Orders that flow <span className="grad">from kiosk to kitchen.</span></h1>
      </div>
      <ol className="story-static-grid">
        {STILLS.map((s, i) => (
          <li key={s.src}>
            <img src={s.src} alt="" loading="lazy" />
            <span>{String(i + 1).padStart(2, '0')} · {s.caption}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function StorySection() {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const logoRef = useRef<HTMLCanvasElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState(-1);
  const [chips, setChips] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  // 16:9 video on landscape screens when it exists, otherwise the 9:16 one everywhere
  const [wide] = useState(() => !!WIDE && window.matchMedia('(min-aspect-ratio: 1/1)').matches);
  const variant = wide && WIDE ? WIDE : TALL;

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current!;
    const sticky = stickyRef.current!;
    const box = boxRef.current!;
    const video = videoRef.current!;
    const bg = bgRef.current!;
    const bgCtx = bg.getContext('2d');
    const logo = new LogoParticles(logoRef.current!, variant.frame);

    // smaller encode on phones
    video.src = wide && WIDE ? WIDE.src : window.matchMedia('(min-width: 768px)').matches ? TALL.src : TALL.srcSmall;
    const onReady = () => setReady(true);
    video.addEventListener('loadeddata', onReady);

    // iOS/Safari only buffer a video after a user gesture: play+pause once on the first touch/scroll
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      video.play().then(() => video.pause()).catch(() => undefined);
    };
    window.addEventListener('touchstart', unlock, { passive: true, once: true });
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });

    const resize = () => {
      const r = box.getBoundingClientRect();
      logo.resize(r.width, r.height);
      bg.width = 36;
      bg.height = 64;
    };
    resize();
    window.addEventListener('resize', resize);

    let target = 0;
    let t = 0;
    let lastStage = -2;
    let lastChips = '';
    let raf = 0;
    let running = false;
    let frame = 0;

    const read = () => {
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      target = clamp01(total > 0 ? -r.top / total : 0) * STORY_DURATION;
    };

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      read();
      t += (target - t) * 0.16;
      if (Math.abs(target - t) < 0.002) t = target;

      // scrub the video (skip while a seek is still in flight to keep it smooth)
      if (video.readyState >= 1 && !video.seeking && Math.abs(video.currentTime - t) > 1 / 48) {
        video.currentTime = Math.min(t, (video.duration || STORY_DURATION) - 0.05);
      }

      // blurred backdrop sampled from the video (every other frame is plenty)
      if (bgCtx && video.readyState >= 2 && frame++ % 2 === 0) bgCtx.drawImage(video, 0, 0, bg.width, bg.height);

      // overlays follow the frame actually on screen (not the scroll target), so they never
      // run ahead of the picture on slow devices while the video is still seeking
      const vt = video.readyState >= 2 ? video.currentTime : t;

      logo.draw(vt);

      sticky.style.setProperty('--hero', (1 - ramp(HERO.end - 2.2, HERO.end, vt)).toFixed(3));
      sticky.style.setProperty('--hint', (1 - ramp(0.2, 1.4, t)).toFixed(3));
      const flash = vt < FLASH.peak ? ramp(FLASH.start, FLASH.peak, vt) : 1 - ramp(FLASH.peak, FLASH.end, vt);
      sticky.style.setProperty('--flash', flash.toFixed(3));
      // the white fade into the next section follows the scroll so the page never stays dark
      sticky.style.setProperty('--exit', Math.max(ramp(EXIT.start, EXIT.end, vt), ramp(EXIT.end - 0.3, EXIT.end, t)).toFixed(3));
      sticky.style.setProperty('--progress', (t / STORY_DURATION).toFixed(4));
      sticky.classList.toggle('past-hero', vt > HERO.end - 0.8);

      const s = STAGES.findIndex((st) => vt >= st.start && vt < st.end + (st.id === 'enjoy' ? 1 : 0));
      if (s !== lastStage) {
        lastStage = s;
        setStage(s);
      }
      const active = CHIPS.filter((c) => vt >= c.start && vt < c.end).map((c) => c.id).join(',');
      if (active !== lastChips) {
        lastChips = active;
        setChips(active ? active.split(',') : []);
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !running) {
          running = true;
          loop();
        } else if (!e.isIntersecting) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(section);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('pointerdown', unlock);
      video.removeEventListener('loadeddata', onReady);
    };
  }, [reduced, wide, variant]);

  if (reduced) return <StoryStills />;

  return (
    <section ref={sectionRef} className="story" id="story" aria-label="How an order flows through Kiosify">
      <div ref={stickyRef} className={`story-sticky ${wide ? 'is-wide' : ''}`}>
        <canvas ref={bgRef} className="story-bg" aria-hidden="true" />

        <div ref={boxRef} className={`story-box ${ready ? 'is-ready' : ''}`}>
          <video ref={videoRef} className="story-video" muted playsInline preload="auto" poster={variant.poster} aria-hidden="true" />
          <canvas ref={logoRef} className="story-logo" aria-hidden="true" />
          <div className="story-chips" aria-live="polite">
            {CHIPS.map((c) => (
              <div key={c.id} className={`story-chip tone-${c.tone} ${chips.includes(c.id) ? 'on' : ''}`}>
                <span className="story-chip-icon" aria-hidden="true">{c.icon}</span>
                <span className="story-chip-text">
                  <b>{c.text}</b>
                  {c.sub && <small>{c.sub}</small>}
                </span>
              </div>
            ))}
          </div>
          <div className="story-flash" aria-hidden="true" />
        </div>

        <div className="story-hero">
          <p className="story-eyebrow">Self-order kiosk · Kitchen display · Square POS</p>
          <h1 className="story-h1">
            Orders that flow <span className="grad">from kiosk to kitchen.</span>
          </h1>
          <p className="story-lead">Hungry guests order and pay on a Square Stand kiosk. The kitchen gets it instantly. Everyone eats sooner.</p>
          <div className="story-cta">
            <a className="btn btn-primary" href="/signup">Start free trial</a>
            <a className="btn btn-ghost" href="#dashboard">See the dashboard</a>
          </div>
        </div>

        <div className="story-captions">
          {STAGES.map((s, i) => (
            <article key={s.id} className={`story-caption ${i === stage ? 'is-active' : ''}`}>
              <span className="story-caption-tag">
                {i > 0 && <em>{String(i).padStart(2, '0')}</em>}
                {s.tag}
              </span>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </article>
          ))}
        </div>

        <ol className="story-rail" aria-hidden="true">
          {STAGES.slice(1).map((s, i) => (
            <li key={s.id} className={i + 1 === stage ? 'is-active' : i + 1 < stage ? 'is-done' : ''}>
              <span>{s.tag}</span>
            </li>
          ))}
        </ol>
        <div className="story-progress" aria-hidden="true"><i /></div>

        <div className="scroll-hint" aria-hidden="true">
          <span>Scroll to follow the order</span>
          <i />
        </div>

        <div className="story-exit" aria-hidden="true" />
      </div>
    </section>
  );
}
