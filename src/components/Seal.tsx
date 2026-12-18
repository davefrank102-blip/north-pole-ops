function starPoints(cx: number, cy: number, radius: number): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const length = i % 2 === 0 ? radius : radius * 0.42;
    points.push(`${(cx + Math.cos(angle) * length).toFixed(2)},${(cy + Math.sin(angle) * length).toFixed(2)}`);
  }
  return points.join(' ');
}

const sealStars = [40, 68, 90, 112, 140].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return { cx: 100 + Math.cos(rad) * 66, cy: 100 + Math.sin(rad) * 66 };
});

export function Seal() {
  return (
    <svg className="seal" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="#2a1014" stroke="#f0c14a" strokeWidth="3" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#e03131" strokeWidth="2" />
      <circle cx="100" cy="100" r="80" fill="#4a1520" stroke="#f0c14a" strokeWidth="1.2" />
      <path id="sealArc" d="M 38 108 A 62 62 0 0 1 162 108" fill="none" />
      <text fill="#f6f1e6" fontFamily="Outfit Variable, sans-serif" fontSize="13.5" fontWeight="700" letterSpacing="2.6">
        <textPath href="#sealArc" startOffset="50%" textAnchor="middle">
          SANTA&apos;S WORKSHOP
        </textPath>
      </text>
      <text x="100" y="102" textAnchor="middle" fill="#f0c14a" fontFamily="Outfit Variable, sans-serif" fontSize="13" fontWeight="700" letterSpacing="3.4">
        NORTH
      </text>
      <text x="100" y="124" textAnchor="middle" fill="#fffaf3" fontFamily="Outfit Variable, sans-serif" fontSize="20" fontWeight="800" letterSpacing="2.4">
        POLE
      </text>
      {sealStars.map((star) => (
        <polygon key={`${star.cx}-${star.cy}`} points={starPoints(star.cx, star.cy, 5.2)} fill="#e03131" />
      ))}
    </svg>
  );
}
