// ZYNORA as live, animated 3D letters (styles: .zy in index.css) with a matching "APPOINTMENT" line underneath
// letter, light / main / side colour, tilt
const LETTERS = [
  ['Z', '#4aa3ff', '#1668e3', '#0b429c', -6], ['Y', '#ff6b5e', '#dd2a20', '#98140d', 5], ['N', '#ffc83d', '#f39200', '#b05f00', -4],
  ['O', '#3fd67a', '#12993f', '#08662a', 5], ['R', '#9d7dff', '#6540d6', '#40239a', -5], ['A', '#4fdcf2', '#0e9fbd', '#07687d', 6],
];

export default function Logo({ size = 28, showText = true }) {
  return (
    <span className="inline-flex flex-col items-stretch leading-none" style={{ fontSize: size, gap: '.3em' }}>
      <span className="zy" role="img" aria-label="ZYNORA">
        {LETTERS.map(([l, a, b, side, r], i) => <span key={l} aria-hidden="true" style={{ '--i': i, '--r': `${r}deg`, '--a': a, '--b': b, '--side': side }}><b>{l}</b></span>)}
      </span>
      {showText && <span className="zy-sub" role="img" aria-label="Appointment">{[...'APPOINTMENT'].map((c, i) => <span key={i} aria-hidden="true">{c}</span>)}</span>}
    </span>
  );
}
