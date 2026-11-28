// The bank edge as a living line: two wave bands drifting at different speeds
// where the deep-blue hero meets the sand-coloured page. Pure SVG + CSS transform.
export default function Tide({ from = "#020c15", to = "#061420" }: { from?: string; to?: string }) {
  // One wave period repeated; the band is 200% wide and slides by 50%, so the loop is seamless.
  const wave = (amp: number, y: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2400; x += 300) d += ` q75 ${-amp} 150 0 t150 0`;
    return `${d} V80 H0 Z`;
  };
  return (
    <div aria-hidden className="relative -mt-px h-[56px] overflow-hidden md:h-[72px]" style={{ background: from }}>
      <svg className="tide-slow absolute bottom-0 left-0 h-full" viewBox="0 0 2400 80" preserveAspectRatio="none">
        <path d={wave(14, 40)} fill="#46e0cf" opacity="0.35" />
      </svg>
      <svg className="tide absolute bottom-0 left-0 h-full" viewBox="0 0 2400 80" preserveAspectRatio="none">
        <path d={wave(10, 52)} fill={to} />
      </svg>
    </div>
  );
}
