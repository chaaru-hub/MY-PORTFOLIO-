import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, BadgeCheck, ExternalLink, Maximize2, X } from 'lucide-react';
import Reveal from '../common/Reveal';
import ScrambleText from '../common/ScrambleText';
import useScrollLock from '../../hooks/useScrollLock';
import ScrollStack, { ScrollStackItem } from '../common/ScrollStack/ScrollStack';
import { CERTIFICATIONS } from '../../data/certificationsData';
import './Certifications.css';

/* Rendered certificate preview used until a real scan is supplied. */
function CertificateArt({ cert }) {
  return (
    <div className="cert-art" style={{ '--a1': cert.accent, '--a2': cert.accent2 }}>
      <div className="cert-art__frame">
        <span className="cert-art__seal">
          <Award size={26} />
        </span>
        <span className="cert-art__ribbon mono">Preview</span>
        <p className="cert-art__kicker mono">{cert.type}</p>
        <p className="cert-art__presented mono">presented to</p>
        <p className="cert-art__name">Karanam Selvakumar Chaaruseelan</p>
        <p className="cert-art__for">for participating in</p>
        <p className="cert-art__event">{cert.title}</p>
        <div className="cert-art__foot mono">
          <span>{cert.issuer}</span>
          <span>{cert.date}</span>
        </div>
      </div>
    </div>
  );
}

function CertVisual({ cert }) {
  const [failed, setFailed] = useState(false);
  if (cert.image && !failed) {
    return <img
        className="cert-img"
        src={cert.image}
        width={cert.imageSize?.[0]}
        height={cert.imageSize?.[1]}
        alt={`${cert.title} certificate`}
        onError={() => setFailed(true)}
      />;
  }
  return <CertificateArt cert={cert} />;
}

// After a tap opens the lightbox, the browser's delayed compatibility mousedown lands on the
// new backdrop; ignore backdrop presses this soon after opening so it doesn't close at once.
const BACKDROP_GRACE_MS = 450;

function Lightbox({ cert, onClose }) {
  const closeRef = useRef(null);
  const openedAt = useRef(0);
  useScrollLock(!!cert, onClose);
  useEffect(() => {
    if (!cert) return;
    openedAt.current = performance.now();
    closeRef.current?.focus();
  }, [cert]);
  if (!cert) return null;

  const onBackdrop = (e) => {
    if (e.target !== e.currentTarget || e.timeStamp - openedAt.current < BACKDROP_GRACE_MS) return;
    onClose();
  };

  return createPortal(
    <div className="lightbox" role="presentation" onMouseDown={onBackdrop}>
      <figure className="lightbox__figure" role="dialog" aria-modal="true" aria-label={cert.title}>
        <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close preview" ref={closeRef}>
          <X size={20} />
        </button>
        <div className="lightbox__media">
          <CertVisual cert={cert} />
        </div>
        <figcaption className="lightbox__caption">
          <div>
            <strong>{cert.title}</strong>
            <span className="mono">
              {cert.issuer} · {cert.date}
            </span>
          </div>
          <div className="lightbox__actions">
            {cert.image && (
              <a className="btn btn-ghost btn-sm" href={cert.image} target="_blank" rel="noopener noreferrer">
                <Maximize2 size={14} /> Full size
              </a>
            )}
            <a className="btn btn-primary btn-sm" href={cert.link} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} /> Visit issuer
            </a>
          </div>
        </figcaption>
        <p className="lightbox__hint mono">Press Esc to close</p>
      </figure>
    </div>,
    document.body,
  );
}

// Pin the heading only where there is room for it plus a full card below it.
const PIN_QUERY = '(min-width: 761px) and (min-height: 680px)';
const NAV_GAP = 14; // heading sits this far below the navbar
const HEAD_GAP = 22; // cards stack this far below the heading
const UNPINNED_STACK_TOP = 110; // just under the navbar
const STACK_OFFSET = 26; // itemStackDistance

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export default function Certifications() {
  const [preview, setPreview] = useState(null);
  const closePreview = useCallback(() => setPreview(null), []);
  const pinned = useMedia(PIN_QUERY);
  const headRef = useRef(null);
  const [stackTop, setStackTop] = useState(UNPINNED_STACK_TOP);
  const [release, setRelease] = useState(0);

  // While pinned, the cards stack directly under the heading, so track its height.
  // `release` is the distance from the heading's bottom to the bottom of the finished
  // stack: used as the heading's sticky bottom margin, it unpins the heading at the same
  // moment the cards unpin, so the cards never scroll away over a still-pinned heading.
  useEffect(() => {
    const head = headRef.current;
    if (!pinned || !head) return undefined;
    const measure = () => {
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
      setStackTop(Math.round(nav + NAV_GAP + head.offsetHeight + HEAD_GAP));
      const card = document.querySelector('.certcard');
      if (card) setRelease(HEAD_GAP + (CERTIFICATIONS.length - 1) * STACK_OFFSET + card.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(head);
    const card = document.querySelector('.certcard');
    if (card) ro.observe(card);
    return () => ro.disconnect();
  }, [pinned]);
  const stackPosition = pinned ? stackTop : UNPINNED_STACK_TOP;

  return (
    <section id="certifications" className="section certs">
      <div className="container">
        {/* Pinned heading: stays put while the certificate cards scroll and stack beneath it. */}
        <div
          ref={headRef}
          className={`certs__head ${pinned ? 'is-pinned' : ''}`}
          style={pinned ? { marginBottom: release } : undefined}
        >
          <Reveal className="section-head">
            <p className="section-tag">
              <ScrambleText text="Verified Credentials" />
            </p>
            <h2 className="section-title">
              Proof of <span className="text-gradient">building under pressure</span>.
            </h2>
            <p className="section-sub">Hackathons where ideas had hours, not months, to become working software.</p>
          </Reveal>
        </div>

        {/* Cards pin under the heading (or the navbar on small screens) and stack as the page scrolls.
            smoothScroll stays off so the rest of the site keeps native scrolling. */}
        {/* cancels the heading's release margin so the layout itself doesn't move */}
        <div style={pinned ? { marginTop: -release } : undefined}>
        <ScrollStack
          className="certstack"
          useWindowScroll
          smoothScroll={false}
          stackPosition={stackPosition}
          itemDistance={90}
          itemStackDistance={STACK_OFFSET}
          itemScale={0.04}
          baseScale={0.86}
          dimAmount={0.25}
          holdDistance={160}
        >
          {CERTIFICATIONS.map((c, i) => (
            <ScrollStackItem
              key={c.id}
              itemClassName="certcard"
              style={{ '--a1': c.accent, '--a2': c.accent2, '--stack-top': `${stackPosition}px` }}
            >
              <button
                type="button"
                className="certcard__visual"
                onClick={() => setPreview(c)}
                aria-label={`Open ${c.title} certificate`}
              >
                <CertVisual cert={c} />
                <span className="certcard__zoom">
                  <Maximize2 size={15} /> View
                </span>
              </button>

              <div className="certcard__info">
                <div className="certcard__meta mono">
                  <span className="certcard__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="certcard__verified">
                    <BadgeCheck size={14} /> Verified
                  </span>
                  <span className="certcard__date">{c.date}</span>
                </div>
                <h3>{c.title}</h3>
                <p className="certcard__issuer mono">
                  {c.issuer} · {c.type}
                </p>
                {c.credentialId && <p className="certcard__id mono">Credential ID: {c.credentialId}</p>}
                <p className="certcard__desc">{c.description}</p>
                <ul className="certcard__tags">
                  {c.tags.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="certcard__actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setPreview(c)}>
                    <Maximize2 size={14} /> Preview
                  </button>
                  <a className="btn btn-ghost btn-sm" href={c.link} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={14} /> Issuer
                  </a>
                </div>
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
        </div>
      </div>
      <Lightbox cert={preview} onClose={closePreview} />
    </section>
  );
}
