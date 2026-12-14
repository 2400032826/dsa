import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  BookmarkCheck,
  Command,
  Compass,
  LayoutDashboard,
  Menu,
  Orbit,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import type { TabId } from '../types/dsa';
import { Starfield } from './Starfield';

interface LayoutProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onOpenPalette: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'journey', label: 'Journey', icon: Orbit },
  { id: 'today', label: 'Today', icon: Target },
  { id: 'explorer', label: 'Explorer', icon: Compass },
  { id: 'revisit', label: 'Revisit', icon: BookmarkCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function DockIcon({
  item,
  isActive,
  mouseX,
  onClick,
}: {
  item: (typeof NAV_ITEMS)[number];
  isActive: boolean;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  onClick: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-120, 0, 120], [44, 60, 44]);
  const size = useSpring(sizeSync, { mass: 0.1, stiffness: 220, damping: 18 });

  const Icon = item.icon;

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute -top-9 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--text)] text-[var(--bg)] whitespace-nowrap pointer-events-none"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        ref={ref}
        style={shouldReduceMotion ? { width: 44, height: 44 } : { width: size, height: size }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onClick}
        className={`relative flex items-center justify-center rounded-full transition-all ${
          isActive
            ? 'bg-[var(--accent)] text-[#06251F]'
            : 'bg-black/[0.05] dark:bg-white/[0.07] text-[var(--text)] opacity-70 hover:opacity-100'
        }`}
        aria-label={item.label}
      >
        <Icon className="h-5 w-5" strokeWidth={1.85} />
      </motion.button>

      {isActive && (
        <span className="mt-1 h-1 w-1 rounded-full bg-[var(--accent)]" />
      )}
    </div>
  );
}

export function Layout({ activeTab, onTabChange, onOpenPalette, children }: LayoutProps) {
  const mouseX = useMotionValue(Infinity);
  const shouldReduceMotion = useReducedMotion();
  const [orbitOpen, setOrbitOpen] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Starfield parallax={activeTab === 'journey'} />

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl px-4 md:px-8 pt-6 pb-36 md:pb-40">
        {children}
      </main>

      {/* Bottom fade behind dock */}
      <div
        className="pointer-events-none fixed bottom-0 inset-x-0 h-[120px] z-30"
        style={{ background: 'linear-gradient(to bottom, transparent, var(--bg))' }}
      />

      {/* Desktop Floating Glass Dock */}
      <div className="hidden md:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
        <motion.div
          onMouseMove={(e) => mouseX.set(e.pageX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="flex items-end gap-3 px-4 py-2.5 rounded-full backdrop-blur-[16px] border border-black/10 dark:border-white/[0.14] bg-white/92 dark:bg-[rgba(30,58,84,0.92)] shadow-[0_12px_32px_rgba(11,29,46,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          {NAV_ITEMS.map((item) => (
            <DockIcon
              key={item.id}
              item={item}
              isActive={activeTab === item.id}
              mouseX={mouseX}
              onClick={() => onTabChange(item.id)}
            />
          ))}

          <div className="h-7 w-px bg-black/10 dark:bg-white/10 mx-1 self-center" />

          <button
            onClick={onOpenPalette}
            className="flex items-center gap-1.5 h-11 px-3.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-[var(--text)] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-xs font-medium transition-colors self-center"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Command className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span className="tabular-nums">K</span>
          </button>
        </motion.div>
      </div>

      {/* Mobile Floating Orbit Radial Menu */}
      <div className="md:hidden fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-6 z-40">
        <AnimatePresence>
          {orbitOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOrbitOpen(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-xs -z-10"
              />
              {NAV_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const total = NAV_ITEMS.length;
                const angle = (Math.PI / 2) * (idx / (total - 1));
                const radius = 128;
                const x = -Math.cos(angle) * radius;
                const y = -Math.sin(angle) * radius;
                const isActive = activeTab === item.id;

                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    animate={{ opacity: 1, x, y, scale: 1 }}
                    exit={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 360, damping: 24, delay: idx * 0.025 }
                    }
                    onClick={() => {
                      onTabChange(item.id);
                      setOrbitOpen(false);
                    }}
                    className={`absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                      isActive
                        ? 'bg-[var(--accent)] text-[var(--bg)] border-transparent'
                        : 'bg-[var(--surface)] text-[var(--text)] border-black/10 dark:border-white/10'
                    }`}
                    aria-label={item.label}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.85} />
                  </motion.button>
                );
              })}
            </>
          )}
        </AnimatePresence>

        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
          onClick={() => setOrbitOpen((o) => !o)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--bg)] shadow-lg"
          aria-label="Toggle navigation menu"
        >
          {orbitOpen ? <X className="h-6 w-6" strokeWidth={1.85} /> : <Menu className="h-6 w-6" strokeWidth={1.85} />}
        </motion.button>
      </div>
    </div>
  );
}
