import { useRef, useState } from 'react';
import { ArrowUpRight, Code2, RotateCcw, RotateCw } from 'lucide-react';
import Reveal from '../common/Reveal';
import ScrambleText from '../common/ScrambleText';
import { GithubIcon } from '../common/BrandIcons';
import { PROJECTS } from '../../data/projectsData';
import ProjectGlyph from './ProjectGlyph';
import './Projects.css';

/* ==========================================================
   Project cards in a grid. Each card flips in place:
   the front shows a drawing, title and tagline; the back shows
   the description, key features, stack and links.
   ========================================================== */

const FEATURE_DOTS = ['#7c5cff', '#14b8a6', '#facc15', '#f05454'];
const FLIP_MS = 700; // matches the CSS flip transition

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
  const [flipped, setFlipped] = useState(() => new Set());

  const onFlip = (i, toBack) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (toBack) next.add(i);
      else next.delete(i);
      return next;
    });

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
          <p className="section-sub">Flip a card for the details, the tech stack and the links.</p>
        </Reveal>

        <div className="pgrid">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.id} className="pgrid__cell" delay={(i % 2) * 80}>
              <ProjectCard project={p} index={i} flipped={flipped.has(i)} onFlip={onFlip} />
            </Reveal>
          ))}
        </div>

        <Reveal className="projects__more">
          <a className="btn btn-ghost" data-magnetic href="https://github.com/chaaru-hub" target="_blank" rel="noopener noreferrer">
            <GithubIcon size={18} /> More on GitHub <ArrowUpRight size={16} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
