const BALLOONS = [
  { left: '4%', size: 42, delay: '0s', duration: '17s', color: '#ec4899', glow: 'rgba(236,72,153,0.45)' },
  { left: '16%', size: 34, delay: '5s', duration: '21s', color: '#a855f7', glow: 'rgba(168,85,247,0.45)' },
  { left: '31%', size: 30, delay: '11s', duration: '23s', color: '#22d3ee', glow: 'rgba(34,211,238,0.42)' },
  { left: '68%', size: 32, delay: '8s', duration: '22s', color: '#f472b6', glow: 'rgba(244,114,182,0.4)' },
  { left: '84%', size: 38, delay: '2s', duration: '18s', color: '#38bdf8', glow: 'rgba(56,189,248,0.42)' },
  { left: '93%', size: 44, delay: '9s', duration: '19s', color: '#c084fc', glow: 'rgba(192,132,252,0.45)' },
];

const STARS = [
  { left: '8%', top: '12%', size: 4, delay: '0s', duration: '3.2s', color: '#22d3ee' },
  { left: '22%', top: '26%', size: 3, delay: '1.1s', duration: '4.1s', color: '#f472b6' },
  { left: '41%', top: '9%', size: 4, delay: '0.6s', duration: '3.6s', color: '#c084fc' },
  { left: '58%', top: '20%', size: 3, delay: '1.8s', duration: '2.9s', color: '#fef08a' },
  { left: '77%', top: '11%', size: 5, delay: '0.4s', duration: '3.9s', color: '#22d3ee' },
  { left: '91%', top: '29%', size: 3, delay: '2.2s', duration: '4.4s', color: '#ec4899' },
  { left: '13%', top: '64%', size: 4, delay: '1.4s', duration: '3.7s', color: '#c084fc' },
  { left: '36%', top: '76%', size: 3, delay: '0.9s', duration: '4.0s', color: '#fef08a' },
  { left: '64%', top: '72%', size: 4, delay: '2.5s', duration: '3.3s', color: '#ec4899' },
  { left: '88%', top: '68%', size: 3, delay: '0.3s', duration: '3.8s', color: '#22d3ee' },
];

export function FloatingBalloons() {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Subtle twinkling ambient particles */}
      {STARS.map((s, idx) => (
        <span
          key={idx}
          className="absolute rounded-full animate-twinkle"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.color,
            boxShadow: `0 0 12px ${s.color}`,
            animationDelay: s.delay,
            animationDuration: s.duration,
          }}
        />
      ))}

      {/* Floating neon balloons */}
      {BALLOONS.map((b, idx) => (
        <div
          key={idx}
          className="absolute bottom-0 animate-balloon-float"
          style={{
            left: b.left,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        >
          <div className="relative flex flex-col items-center">
            <div
              className="rounded-full"
              style={{
                width: `${b.size}px`,
                height: `${b.size * 1.24}px`,
                background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.68) 0%, ${b.color} 44%, rgba(9,7,20,0.45) 100%)`,
                boxShadow: `0 0 26px ${b.glow}`,
              }}
            />
            <div
              className="w-0 h-0 -mt-0.5"
              style={{
                borderLeft: '4px solid transparent',
                borderRight: '4px solid transparent',
                borderBottom: `6px solid ${b.color}`,
              }}
            />
            <div
              className="w-px h-14 opacity-45"
              style={{
                background: `linear-gradient(to bottom, ${b.color}, transparent)`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
