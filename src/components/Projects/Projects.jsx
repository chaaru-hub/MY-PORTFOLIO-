import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, RotateCcw, RotateCw } from 'lucide-react';
import Reveal from '../common/Reveal';
import ScrambleText from '../common/ScrambleText';
import { GithubIcon } from '../common/BrandIcons';
import { PROJECTS } from '../../data/projectsData';
import ProjectGlyph from './ProjectGlyph';
import DepthCarousel from '../common/DepthCarousel/DepthCarousel';
import './Projects.css';

/* ==========================================================
   Project cards in a React Bits DepthCarousel: the cards recede
   into a tilted stack; drag, swipe, use the arrows or dots to
   bring one forward. The front card flips in place: the front
   shows a drawing, title and tagline; the back shows the
   description, key features, stack and links.
   ========================================================== */

const FEATURE_DOTS = ['#7c5cff', '#14b8a6', '#facc15', '#f05454'];
const FLIP_MS = 700; // matches the CSS flip transition
const NARROW = 640; // below this the cards fill the width and the arrows hide
const ITEMS = PROJECTS.map((p) => ({ key: p.id, alt: p.title, project: p }));

/** Carousel sizing for the available width. */
function carouselSize(width) {
  if (width >= NARROW) {
    return { cardWidth: 460, cardHeight: 540, spread: 150, depth: 170, gutter: 140, stageH: 660, narrow: false };
  }
  const cardWidth = Math.max(260, Math.min(420, width - 44));
  return { cardWidth, cardHeight: 620, spread: 18, depth: 140, gutter: 8, stageH: 700, narrow: true };
}

function ProjectCard({ project, index, flipped, onFlip }) {
  const cardRef = useRef(null);
  const num = String(index + 1).padStart(2, '0');

  // Flip, then (for keyboard users) move focus to the other side's flip button.
  const flip = (e) => {
    const toBack = !flipped;
    onFlip(index, toBack);
    if (e.detail === 0) {
      window.setTimeout(() => {
        cardRef.current?.querySelector(toBack ? '.fback__flip' : '.ffront__flip')?.focus();
      }, FLIP_MS);
    }
  };

  return (
    <article
      ref={cardRef}
      className={`fcard ${flipped ? 'is-flipped' : ''}`}
      style={{ '--accent': project.accent }}
      aria-label={project.title}
    >
      <div className="fcard__inner">
        {/* FRONT */}
        <div className="fcard__face ffront" inert={flipped}>
          <div className="fcard__head mono">
            <span className="fcard__badge">
              {num} · {project.category}
            </span>
            <span className="fcard__tag">Illustrative</span>
          </div>

          <div className="ffront__visual" aria-hidden="true">
            <ProjectGlyph id={project.id} />
          </div>

          <h3 className="ffront__title">{project.title}</h3>
          <p className="ffront__tagline">{project.tagline}</p>

          <button type="button" className="fbtn ffront__flip" onClick={flip}>
            Flip for details <RotateCw size={14} />
          </button>
        </div>

        {/* BACK */}
        <div className="fcard__face fback" inert={!flipped}>
          <div className="fcard__head mono">
            <span className="fcard__badge">
              {num} · {project.category}
            </span>
            <span className="fcard__tag">Details</span>
          </div>

          <h3 className="fback__title">{project.title}</h3>
          <p className="fback__summary">{project.summary}</p>

          <ul className="fback__features">
            {project.features.map((f, i) => (
              <li key={f} style={{ '--dot': FEATURE_DOTS[i % FEATURE_DOTS.length] }}>
                {f}
              </li>
            ))}
          </ul>

          <ul className="fback__chips">
            {project.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <div className="fback__actions">
            <a className="fbtn" href={project.repo} target="_blank" rel="noopener noreferrer">
              <Code2 size={15} /> Repository
            </a>
            {project.live ? (
              <a className="fbtn fbtn--accent" href={project.live} target="_blank" rel="noopener noreferrer">
                Visit project <ArrowUpRight size={15} />
              </a>
            ) : (
              <span className="fbtn fbtn--pending" aria-disabled="true">
                Link coming soon
              </span>
            )}
            <button type="button" className="fback__flip" onClick={flip}>
              <RotateCcw size={14} /> Back
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(1200);
  const [flipped, setFlipped] = useState(() => new Set());

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onFlip = (i, toBack) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (toBack) next.add(i);
      else next.delete(i);
      return next;
    });

  // A card turns back to its front when it leaves the front of the stack.
  const onChange = () => setFlipped((prev) => (prev.size ? new Set() : prev));

  const size = carouselSize(width);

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
            Drag, swipe or use the arrows to move through the stack. Flip the front card for the details and links.
          </p>
        </Reveal>

        <Reveal>
          <div ref={wrapRef} className={`pcarousel ${size.narrow ? 'is-narrow' : ''}`} style={{ height: size.stageH }}>
            <DepthCarousel
              items={ITEMS}
              ariaLabel="Projects"
              renderItem={(item, i) => (
                <ProjectCard project={item.project} index={i} flipped={flipped.has(i)} onFlip={onFlip} />
              )}
              cardWidth={size.cardWidth}
              cardHeight={size.cardHeight}
              radius={26}
              tint="var(--bg)"
              depth={size.depth}
              spread={size.spread}
              tilt={22}
              tiltDirection="right"
              perspective={1400}
              visibleCards={4}
              falloff={0.16}
              blur={6}
              gutter={size.gutter}
              showControls={!size.narrow}
              // Rotates on its own, pausing on hover or focus, and while a card is flipped open.
              autoplay={flipped.size === 0}
              autoplayDelay={3800}
              loop
              onChange={onChange}
            />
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
