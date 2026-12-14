import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { usePwaInstall } from '../hooks/usePwaInstall';

const INSTALL_DISMISSED_KEY = 'dsa-flow-install-dismissed';

export function PwaPrompts() {
  const shouldReduceMotion = useReducedMotion();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(INSTALL_DISMISSED_KEY) === '1'
  );

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const handleDismissInstall = () => {
    localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
    setDismissed(true);
  };

  const showMobileInstall = canInstall && !isInstalled && !dismissed;

  return (
    <>
      {/* Update Available Toast */}
      <AnimatePresence>
        {needRefresh && (
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -16 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-semibold shadow-2xl"
          >
            <button
              onClick={() => updateServiceWorker(true)}
              className="flex items-center gap-2 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Update available, tap to refresh</span>
            </button>
            <button
              onClick={() => setNeedRefresh(false)}
              className="p-0.5 rounded-full hover:bg-white/20"
              aria-label="Dismiss update"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* One-time Mobile Install Prompt */}
      <AnimatePresence>
        {showMobileInstall && (
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            className="md:hidden fixed top-4 left-4 right-4 z-40 glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3 border border-indigo-500/30"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Download className="h-4 w-4 text-indigo-400 shrink-0" />
              <span className="text-xs font-medium text-slate-900 dark:text-white truncate">
                Install DSA Flow for offline use
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={promptInstall}
                className="px-3 py-1.5 rounded-xl bg-indigo-500 text-white text-xs font-semibold"
              >
                Install
              </button>
              <button
                onClick={handleDismissInstall}
                className="p-1.5 text-slate-400 hover:text-slate-200"
                aria-label="Dismiss install prompt"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
