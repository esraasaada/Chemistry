import React from 'react';

interface Props {
  enabled: boolean;
}

const BUBBLES = [
  { x: '8%', size: 22, delay: '0s', dur: '22s', tone: 'mint' },
  { x: '18%', size: 14, delay: '-6s', dur: '19s', tone: 'sky' },
  { x: '32%', size: 26, delay: '-11s', dur: '26s', tone: 'mint' },
  { x: '48%', size: 16, delay: '-4s', dur: '20s', tone: 'rose' },
  { x: '64%', size: 24, delay: '-14s', dur: '24s', tone: 'sky' },
  { x: '78%', size: 15, delay: '-8s', dur: '18s', tone: 'violet' },
  { x: '90%', size: 20, delay: '-15s', dur: '25s', tone: 'mint' },
] as const;

const MOLECULES = [
  { label: 'H₃O⁺', top: '18%', left: '7%', delay: '0s' },
  { label: 'OH⁻', top: '42%', left: '88%', delay: '-5s' },
  { label: 'H₂O', top: '70%', left: '12%', delay: '-9s' },
  { label: 'pH', top: '62%', left: '84%', delay: '-3s' },
] as const;

export function AnimatedBackdrop({ enabled }: Props) {
  return (
    <div className={`chemistry-backdrop ${enabled ? 'motion-on' : 'motion-off'}`} aria-hidden="true">
      {BUBBLES.map((b, idx) => (
        <span
          key={idx}
          className={`bg-bubble tone-${b.tone}`}
          style={{
            left: b.x,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDelay: b.delay,
            animationDuration: b.dur,
          }}
        />
      ))}
      <span className="bg-drop drop-1" />
      <span className="bg-drop drop-2" />
      <span className="bg-drop drop-3" />
      {MOLECULES.map(m => (
        <span
          key={m.label}
          className="bg-molecule"
          style={{ top: m.top, left: m.left, animationDelay: m.delay }}
        >
          {m.label}
        </span>
      ))}
    </div>
  );
}
