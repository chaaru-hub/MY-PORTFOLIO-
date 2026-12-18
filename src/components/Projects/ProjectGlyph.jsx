/* Simple illustrative glyph for each project, drawn in the card's accent colour.
   Remount (key) to replay the entrance animation. */

function Radar() {
  return (
    <svg viewBox="0 0 120 120" className="pglyph pglyph--radar">
      <circle cx="60" cy="60" r="46" className="pg-ring" />
      <circle cx="60" cy="60" r="30" className="pg-ring" />
      <circle cx="60" cy="60" r="14" className="pg-ring" />
      <line x1="60" y1="8" x2="60" y2="112" className="pg-axis" />
      <line x1="8" y1="60" x2="112" y2="60" className="pg-axis" />
      <g className="pg-sweep">
        <path d="M60 60 L60 14 A46 46 0 0 1 99.8 37 Z" className="pg-sweep__fan" />
      </g>
      <circle cx="60" cy="60" r="5" className="pg-dot" />
      <circle cx="94" cy="40" r="4" className="pg-blip" />
      <circle cx="31" cy="83" r="4" className="pg-blip pg-blip--late" />
    </svg>
  );
}

function Chart() {
  return (
    <svg viewBox="0 0 160 90" className="pglyph pglyph--chart">
      <line x1="16" y1="80" x2="146" y2="80" className="pg-axis" />
      <polyline
        points="16,66 40,58 60,62 82,52 100,20 116,58 146,46"
        pathLength="1"
        className="pg-line"
      />
      <circle cx="100" cy="20" r="5" className="pg-dot pg-dot--pop" />
    </svg>
  );
}

function Form() {
  return (
    <svg viewBox="0 0 160 90" className="pglyph pglyph--form">
      <rect x="20" y="10" width="120" height="16" rx="5" className="pg-field" />
      <rect x="20" y="37" width="120" height="16" rx="5" className="pg-field pg-field--on" />
      <rect x="92" y="41.5" width="40" height="7" rx="3.5" className="pg-fill" />
      <rect x="20" y="64" width="120" height="16" rx="5" className="pg-field" />
    </svg>
  );
}

function Slots() {
  const cells = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 160 100" className="pglyph pglyph--slots">
      {cells.map((i) => (
        <rect
          key={i}
          x={22 + (i % 3) * 42}
          y={10 + Math.floor(i / 3) * 44}
          width="32"
          height="34"
          rx="5"
          className={`pg-slot ${i === 4 ? 'pg-slot--on' : ''} ${i === 1 || i === 3 ? 'pg-slot--dim' : ''}`}
          style={{ '--i': i }}
        />
      ))}
    </svg>
  );
}

const PIPS = {
  5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
  2: [[11, 11], [25, 25]],
};
const TOKENS = ['#7c5cff', '#3b82f6', '#14b8a6', '#facc15', '#f59e0b', null, '#ec4899', 'currentColor'];

function Dice() {
  return (
    <svg viewBox="0 0 200 110" className="pglyph pglyph--dice">
      <g className="pg-die pg-die--a" transform="translate(58 6) rotate(-12 18 18)">
        <rect width="36" height="36" rx="7" className="pg-die__body pg-die__body--accent" />
        {PIPS[5].map(([x, y]) => (
          <circle key={`a${x}${y}`} cx={x} cy={y} r="3" className="pg-pip--accent" />
        ))}
      </g>
      <g className="pg-die pg-die--b" transform="translate(108 10) rotate(10 18 18)">
        <rect width="36" height="36" rx="7" className="pg-die__body" />
        {PIPS[2].map(([x, y]) => (
          <circle key={`b${x}${y}`} cx={x} cy={y} r="3" className="pg-pip" />
        ))}
      </g>
      {TOKENS.map((c, i) => (
        <rect
          key={i}
          x={20 + i * 21}
          y="66"
          width="15"
          height="22"
          rx="4"
          className={c ? 'pg-token' : 'pg-token pg-token--on'}
          style={c ? { stroke: c } : undefined}
        />
      ))}
    </svg>
  );
}

const GLYPHS = { resq: Radar, ecomind: Chart, 'civic-ai': Form, parkflow: Slots, 'dice-deeds': Dice };

export default function ProjectGlyph({ id }) {
  const Glyph = GLYPHS[id] ?? Slots;
  return <Glyph />;
}
