import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface StarfieldProps {
  parallax?: boolean;
}

export function Starfield({ parallax = true }: StarfieldProps) {
  const shouldReduceMotion = useReducedMotion();
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!parallax || shouldReduceMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!layerRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 16;
      const y = (e.clientY / window.innerHeight - 0.5) * 16;
      layerRef.current.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [parallax, shouldReduceMotion]);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-150"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      {/* Subtle aurora blobs (max 15% opacity) */}
      <div
        className="absolute -top-48 -left-48 h-[460px] w-[460px] rounded-full blur-[130px] opacity-10 dark:opacity-15"
        style={{ backgroundColor: 'var(--accent)' }}
      />
      <div
        className="absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full blur-[130px] opacity-10 dark:opacity-12"
        style={{ backgroundColor: '#4DA3FF' }}
      />

      {/* Subtle star layer */}
      <div
        ref={layerRef}
        className="absolute -inset-8 transition-transform duration-200 ease-out opacity-25 dark:opacity-65"
        style={{
          backgroundImage: `
            radial-gradient(1.5px 1.5px at 14% 20%, rgba(230,241,250,0.75), transparent),
            radial-gradient(1px 1px at 32% 46%, rgba(77,212,198,0.6), transparent),
            radial-gradient(1.5px 1.5px at 54% 16%, rgba(230,241,250,0.65), transparent),
            radial-gradient(1px 1px at 72% 70%, rgba(77,163,255,0.6), transparent),
            radial-gradient(1.5px 1.5px at 86% 28%, rgba(139,123,255,0.7), transparent),
            radial-gradient(1px 1px at 22% 80%, rgba(230,241,250,0.5), transparent)
          `,
          backgroundSize: '420px 420px',
        }}
      />
    </div>
  );
}
