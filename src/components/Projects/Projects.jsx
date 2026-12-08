import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Code2, RotateCw, X } from 'lucide-react';
import Reveal from '../common/Reveal';
import ScrambleText from '../common/ScrambleText';
import { GithubIcon } from '../common/BrandIcons';
import { PROJECTS } from '../../data/projectsData';
import ProjectVisual from './ProjectVisual';
import { reserveFrames } from '../../utils/motionBudget';
import './Projects.css';

/* ==========================================================
   Four project cards. At rest: a 2×2 grid. Hovering a card flips
   it and grows it into a large panel, while the other three slide
   into a column beside it. Cards are absolutely positioned from
   `layout()`, and CSS transitions glide them between positions.
   ========================================================== */

const GAP = 16;
const DESKTOP_H = 640; // stage height in the 2×2 / panel layout
const SIDE_RATIO = 0.24; // side column width, as a share of the stage
const NARROW = 760; // below this, one column: cards stack, the open one grows tall
const BAND_H = 96; // collapsed card height in the narrow layout
const REST_H = 172; // card height at rest in the narrow layout
const OPEN_H = 660; // fallback open height in the narrow layout (real one is measured)
const MOVE_MS = 720; // must match the CSS geometry transition
const DWELL_MS = 160; // hover time before a side card swaps in
const REST_DWELL_MS = 110; // hover time before a grid card opens, so passing over one doesn't

const col = (i) => i % 2;

/** Where every card sits for the given width, open card and side-column side. */
function layout(width, active, side, openHeights) {
  const n = PROJECTS.length;
  if (width < NARROW) {
    let y = 0;
    const rects = PROJECTS.map((_, i) => {
      const h = active === null ? REST_H : i === active ? (openHeights[i] ?? OPEN_H) : BAND_H;
      const r = { x: 0, y, w: width, h };
      y += h + GAP;
      return r;
    });
    const bigH = active === null ? OPEN_H : (openHeights[active] ?? OPEN_H);
    return { rects, height: y - GAP, big: { w: width, h: bigH } };
  }

  const H = DESKTOP_H;
  if (active === null) {
    const w = (width - GAP) / 2;
    const h = (H - GAP) / 2;
    const rects = PROJECTS.map((_, i) => ({ x: col(i) * (w + GAP), y: Math.floor(i / 2) * (h + GAP), w, h }));
    return { rects, height: H, big: { w: width - Math.round(width * SIDE_RATIO) - GAP, h: H } };
  }

  const sw = Math.round(width * SIDE_RATIO);
  const bw = width - sw - GAP;
  const bigX = side === 'right' ? 0 : sw + GAP;
  const sideX = side === 'right' ? bw + GAP : 0;
  const sh = (H - (n - 2) * GAP) / (n - 1);
  let slot = 0;
  const rects = PROJECTS.map((_, i) => {
    if (i === active) return { x: bigX, y: 0, w: bw, h: H };
    const r = { x: sideX, y: slot * (sh + GAP), w: sw, h: sh };
    slot += 1;
    return r;
  });
  return { rects, height: H, big: { w: bw, h: H } };
}

function ProjectCard({ project, index, rect, isActive, isCompact, visualKey, onOpen, onClose, slotHandlers }) {
  return (
    <div
      className={`pslot ${isActive ? 'is-active' : ''} ${isCompact ? 'is-compact' : ''}`}
      style={{
        '--accent': project.accent,
        '--gradient': project.gradient,
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
      }}
      {...slotHandlers}
    >
      <div className="pcard">
        <div className="pcard__inner">
          {/* FRONT */}
          <div className="pcard__face pfront" aria-hidden={isActive}>
            <span className="pfront__grid" aria-hidden="true" />
            <div className="pfront__top">
              <span className="pfront__badge mono">{project.category}</span>
              <Code2 className="pfront__glyph" size={30} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <div className="pfront__bottom">
              <span className="pfront__num mono">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="pfront__title">{project.title}</h3>
              <p className="pfront__subtitle">{project.subtitle}</p>
              <div className="pfront__row">
                <ul className="pfront__chips">
                  {project.stack.slice(0, 4).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                  {project.stack.length > 4 && <li>+{project.stack.length - 4}</li>}
                </ul>
                <button
                  type="button"
                  className="pfront__details"
                  onClick={(e) => onOpen(index, e)}
                  tabIndex={isActive ? -1 : 0}
                >
                  Details <RotateCw size={12} />
                </button>
              </div>
            </div>
          </div>

          {/* BACK */}
          <div className="pcard__face pback" aria-hidden={!isActive} inert={!isActive}>
            <div className="pback__inner">
              <div className="pback__visual">
                {visualKey > 0 && <ProjectVisual key={visualKey} id={project.id} />}
                <span className="pback__caption mono">Illustrative interface</span>
              </div>

              <div className="pback__text">
                <p className="pback__badge mono">
                  {String(index + 1).padStart(2, '0')} · {project.category}
                </p>
                <h3 className="pback__title">{project.title}</h3>
                <p className="pback__summary">{project.summary}</p>
                <ul className="pback__highlights">
                  {project.highlights.map((h, i) => (
                    <li key={h} style={{ '--d': `${380 + i * 70}ms` }}>
                      <CheckCircle2 size={15} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <ul className="pback__chips">
                  {project.stack.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pback__actions">
                <a className="btn btn-ghost btn-sm" href={project.repo} target="_blank" rel="noopener noreferrer">
                  <GithubIcon size={15} /> Repository
                </a>
                {project.live ? (
                  <a
                    className="btn btn-primary btn-sm pcard__visit"
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit project <ArrowUpRight size={15} />
                  </a>
                ) : (
                  <span className="btn btn-primary btn-sm pcard__visit is-pending" aria-disabled="true">
                    Link coming soon
                  </span>
                )}
              </div>

              <button type="button" className="pback__close" onClick={onClose} aria-label={`Close ${project.title}`}>
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const stageRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null);
  const [side, setSide] = useState('right');
  const [visualKeys, setVisualKeys] = useState(() => PROJECTS.map(() => 0));
  const [openHeights, setOpenHeights] = useState([]);

  // Mutable hover state, read from timers and event handlers.
  const activeRef = useRef(null);
  const hoverSlot = useRef(null);
  const locked = useRef(false);
  const pending = useRef(null);
  const timers = useRef({ lock: 0, dwell: 0, rest: 0, visual: 0 });
  const dwellFor = useRef(null);
  const goRef = useRef(null); // lets the lock timer call the latest `go`

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  // Narrow screens: the open card grows to fit its own content, so measure each back face.
  const narrowMode = width > 0 && width < NARROW;
  useLayoutEffect(() => {
    if (!narrowMode) return undefined;
    const inners = [...stageRef.current.querySelectorAll('.pback__inner')];
    const measure = () => {
      const next = inners.map((el) => Math.ceil(el.scrollHeight));
      setOpenHeights((prev) => (prev.length === next.length && prev.every((h, i) => h === next[i]) ? prev : next));
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    inners.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [narrowMode]);

  const go = useCallback((next) => {
    if (next === activeRef.current) return;
    const t = timers.current;
    reserveFrames(MOVE_MS + 200);
    // From the grid, the panel opens on the hovered card's own side so the pointer stays on it;
    // while a panel is open, the side column keeps its place.
    if (next !== null && activeRef.current === null) setSide(col(next) === 0 ? 'right' : 'left');
    activeRef.current = next;
    setActive(next);

    // Lock hover swaps while the cards move under a still pointer.
    locked.current = true;
    pending.current = null;
    clearTimeout(t.lock);
    t.lock = window.setTimeout(() => {
      locked.current = false;
      const p = pending.current;
      pending.current = null;
      if (p !== null && p === hoverSlot.current && p !== activeRef.current) goRef.current?.(p);
    }, MOVE_MS);

    // Mount (and so replay) the mock screen once the card is about halfway round.
    clearTimeout(t.visual);
    if (next !== null) {
      t.visual = window.setTimeout(
        () => setVisualKeys((keys) => keys.map((k, i) => (i === next ? k + 1 : k))),
        380,
      );
    }
  }, []);

  useEffect(() => {
    goRef.current = go;
  }, [go]);

  // Open card i after the pointer has stayed on it briefly (cancelled if it leaves first).
  const startDwell = (i) => {
    if (dwellFor.current === i) return;
    dwellFor.current = i;
    clearTimeout(timers.current.dwell);
    timers.current.dwell = window.setTimeout(
      () => {
        dwellFor.current = null;
        if (hoverSlot.current === i) go(i);
      },
      activeRef.current === null ? REST_DWELL_MS : DWELL_MS,
    );
  };

  const slotHandlers = (i) => ({
    onPointerEnter: (e) => {
      if (e.pointerType !== 'mouse') return;
      hoverSlot.current = i;
      // From the grid, entering a card opens it; once open, only real pointer movement swaps cards.
      if (activeRef.current === null && !locked.current) startDwell(i);
    },
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse') return;
      hoverSlot.current = i;
      if (i === activeRef.current) {
        clearTimeout(timers.current.dwell);
        dwellFor.current = null;
        return;
      }
      if (locked.current) {
        pending.current = i;
        return;
      }
      startDwell(i);
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== 'mouse') return;
      if (hoverSlot.current === i) hoverSlot.current = null;
      if (dwellFor.current === i) {
        clearTimeout(timers.current.dwell);
        dwellFor.current = null;
      }
    },
    // Touch: a tap on a closed card opens it (a scroll gesture ends in pointercancel instead).
    onPointerUp: (e) => {
      if (e.pointerType !== 'mouse' && activeRef.current !== i) go(i);
    },
  });

  // Leaving the section returns the grid; Escape and outside taps do the same.
  const onStageEnter = () => clearTimeout(timers.current.rest);
  const onStageLeave = (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timers.current.rest);
    timers.current.rest = window.setTimeout(() => go(null), 140);
  };

  useEffect(() => {
    if (active === null) return undefined;
    const onKey = (e) => e.key === 'Escape' && go(null);
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' && !stageRef.current?.contains(e.target)) go(null);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [active, go]);

  const onOpen = (i, e) => {
    go(i);
    // Keyboard: after the flip, move focus to the open card's first link.
    if (e.detail === 0) {
      window.setTimeout(() => {
        stageRef.current?.querySelector('.pslot.is-active .pback a')?.focus();
      }, MOVE_MS);
    }
  };

  const geo = width ? layout(width, active, side, openHeights) : null;
  const narrow = narrowMode;

  return (
    <section id="projects" className="section projects">
      <div className="container">
        <Reveal className="section-head">
          <p className="section-tag">
            <ScrambleText text="Featured Projects" />
          </p>
          <h2 className="section-title">
            Built to <span className="text-gradient">solve real problems</span>.
          </h2>
          <p className="section-sub">
            Point at a card to open it and the other three slide to the side. Tap on a phone.
          </p>
        </Reveal>

        <Reveal>
          {/* Stage handlers only return the grid to rest; each card's buttons do the real work. */}
          {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions */}
          <div
            ref={stageRef}
            className={`pstage ${active !== null ? 'has-active' : ''} ${narrow ? 'is-narrow' : ''}`}
            style={{
              height: geo ? geo.height : DESKTOP_H,
              '--big-w': geo ? `${geo.big.w}px` : '100%',
              '--big-h': geo ? `${geo.big.h}px` : '100%',
            }}
            onPointerEnter={onStageEnter}
            onPointerLeave={onStageLeave}
          >
            {geo &&
              PROJECTS.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  index={i}
                  rect={geo.rects[i]}
                  isActive={active === i}
                  isCompact={active !== null && active !== i}
                  visualKey={visualKeys[i]}
                  onOpen={onOpen}
                  onClose={() => go(null)}
                  slotHandlers={slotHandlers(i)}
                />
              ))}
          </div>
        </Reveal>

        <Reveal className="projects__more">
          <a className="btn btn-ghost" data-magnetic href="https://github.com/chaaru-hub" target="_blank" rel="noopener noreferrer">
            <GithubIcon size={18} /> More on GitHub <ArrowUpRight size={16} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
