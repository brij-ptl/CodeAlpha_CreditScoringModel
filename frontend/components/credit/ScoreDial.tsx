'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ScoreDialProps {
  score: number;
  size?: number;
  label?: string;
  showCategory?: boolean;
  animated?: boolean;
}

function getCategory(score: number) {
  if (score >= 750) return { label: 'Excellent', color: '#C8A96B' };
  if (score >= 670) return { label: 'Good', color: '#0F4C81' };
  if (score >= 580) return { label: 'Fair', color: '#9FB3C8' };
  if (score >= 450) return { label: 'Risky', color: '#64748B' };
  return { label: 'High Risk', color: '#334155' };
}

export default function ScoreDial({
  score,
  size = 280,
  label = 'Credit Score',
  showCategory = true,
  animated = true,
}: ScoreDialProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const displayScore = animated ? animatedScore : score;
  const category = getCategory(score);

  // Score range 300-900 mapped to 0-100%
  const percent = Math.max(0, Math.min(100, ((score - 300) / 600) * 100));

  // Arc geometry
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size / 2) - 20;
  const startAngle = 135;
  const endAngle = 405;
  const totalArc = endAngle - startAngle;
  const circumference = (totalArc / 360) * 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArcFlag = totalArc > 180 ? 1 : 0;

  const arcPath = `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;

  useEffect(() => {
    if (!animated) return;
    let frame: number;
    const start = performance.now();
    const duration = 1800;

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(score * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score, animated]);

  return (
    <div className="relative flex items-center justify-center font-sans" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F4C81" />
            <stop offset="50%" stopColor="#B8955A" />
            <stop offset="100%" stopColor="#D4B87A" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track */}
        <path
          d={arcPath}
          fill="none"
          stroke="rgba(7,26,52,0.06)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Progress arc */}
        <motion.path
          d={arcPath}
          fill="none"
          stroke="url(#scoreGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          filter="url(#glow)"
        />

        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((pct) => {
          const angle = startAngle + (pct / 100) * totalArc;
          const inner = polarToCartesian(cx, cy, radius - 14, angle);
          const outer = polarToCartesian(cx, cy, radius - 8, angle);
          return (
            <line
              key={pct}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(7,26,52,0.15)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-5xl font-bold tracking-tight font-sans"
          style={{ color: category.color }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {displayScore}
        </motion.span>
        <span className="text-xs text-slate-500 mt-1 tracking-widest uppercase font-semibold">
          {label}
        </span>
        {showCategory && (
          <motion.span
            className="mt-2 px-3 py-1 rounded-full text-xs font-semibold shadow-sm"
            style={{
              backgroundColor: '#fff',
              color: category.color,
              border: `1px solid rgba(7,26,52,0.1)`,
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.4 }}
          >
            {category.label}
          </motion.span>
        )}
      </div>
    </div>
  );
}
