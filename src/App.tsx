import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { FocusMode } from './components/FocusMode';
import { Layout } from './components/Layout';
import { PwaPrompts } from './components/PwaPrompts';
import { useProblems } from './hooks/useProblems';
import { Dashboard } from './pages/Dashboard';
import { JourneyPage } from './pages/JourneyPage';
import { ProblemExplorer } from './pages/ProblemExplorer';
import { RevisitPage } from './pages/RevisitPage';
import { SettingsPage } from './pages/SettingsPage';
import { TodaysPlan } from './pages/TodaysPlan';
import { useDsaStore } from './store/useDsaStore';
import type { Problem, TabId } from './types/dsa';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [focusProblemId, setFocusProblemId] = useState<string | null>(null);

  const problems = useProblems();
  const theme = useDsaStore((s) => s.settings.theme);
  const shouldReduceMotion = useReducedMotion();

  const focusProblem = focusProblemId
    ? problems.find((p) => p.id === focusProblemId) ?? null
    : null;

  useEffect(() => {
    const root = document.documentElement;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (theme === 'dark') {
      root.classList.add('dark');
      metaTheme?.setAttribute('content', '#0B1D2E');
    } else {
      root.classList.remove('dark');
      metaTheme?.setAttribute('content', '#EEF4F8');
    }
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleStartFocus = (problem: Problem) => {
    setFocusProblemId(problem.id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Layout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenPalette={() => setPaletteOpen(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          >
            {activeTab === 'dashboard' && <Dashboard onStartFocus={handleStartFocus} />}
            {activeTab === 'journey' && <JourneyPage onStartFocus={handleStartFocus} />}
            {activeTab === 'today' && <TodaysPlan />}
            {activeTab === 'explorer' && <ProblemExplorer />}
            {activeTab === 'revisit' && <RevisitPage />}
            {activeTab === 'settings' && <SettingsPage />}
          </motion.div>
        </AnimatePresence>
      </Layout>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setActiveTab}
        onStartFocus={handleStartFocus}
      />

      <FocusMode
        problem={focusProblem}
        onClose={() => setFocusProblemId(null)}
      />

      <PwaPrompts />
    </MotionConfig>
  );
}

export default App;
