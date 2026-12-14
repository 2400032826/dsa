import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, type ReactNode } from 'react';

interface TiltBentoCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function TiltBentoCard({ children, className = '', onClick }: TiltBentoCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovering: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={
        shouldReduceMotion
          ? undefined
          : {
              rotateX: tilt.rx,
              rotateY: tilt.ry,
            }
      }
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      style={{ transformStyle: 'preserve-3d', perspective: 900 }}
      className={`relative overflow-hidden glass-card rounded-3xl transition-shadow duration-300 ${
        tilt.hovering ? 'shadow-xl dark:shadow-[0_18px_48px_rgba(99,102,241,0.16)]' : ''
      } ${className}`}
    >
      {/* Moving light-glare effect */}
      {!shouldReduceMotion && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.hovering ? 1 : 0,
            background: `radial-gradient(circle 240px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.12), transparent 70%)`,
          }}
        />
      )}
      {children}
    </motion.div>
  );
}
