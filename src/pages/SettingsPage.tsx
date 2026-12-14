import { Download, Moon, RotateCcw, Smartphone, Sun, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useDsaStore } from '../store/useDsaStore';

export function SettingsPage() {
  const settings = useDsaStore((s) => s.settings);
  const userProgress = useDsaStore((s) => s.userProgress);
  const activityLog = useDsaStore((s) => s.activityLog);
  const setDailyGoal = useDsaStore((s) => s.setDailyGoal);
  const setTheme = useDsaStore((s) => s.setTheme);
  const resetProgress = useDsaStore((s) => s.resetProgress);
  const importBackup = useDsaStore((s) => s.importBackup);

  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      settings,
      activityLog,
      userProgress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsa-flow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Backup exported successfully.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        importBackup(parsed);
        setMessage('Backup imported successfully.');
      } catch {
        setMessage('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    resetProgress();
    setConfirmReset(false);
    setMessage('All progress has been reset.');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize your daily target, appearance, and backups.
        </p>
      </div>

      {message && (
        <div className="rounded-xl bg-indigo-500/15 border border-indigo-500/30 px-4 py-3 text-xs font-medium text-indigo-600 dark:text-indigo-300">
          {message}
        </div>
      )}

      {/* Daily Goal */}
      <div className="glass-card rounded-2xl p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Daily Goal
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Number of problems to solve each day
          </p>
        </div>
        <input
          type="number"
          min={1}
          max={20}
          value={settings.dailyGoal}
          onChange={(e) => setDailyGoal(Number(e.target.value) || 1)}
          className="w-20 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] px-3 py-2 text-center text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      {/* Theme */}
      <div className="glass-card rounded-2xl p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Appearance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch between dark and light mode
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
              settings.theme === 'dark'
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                : 'border-slate-200 dark:border-white/[0.08] text-slate-500'
            }`}
          >
            <Moon className="h-3.5 w-3.5" /> Dark
          </button>
          <button
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
              settings.theme === 'light'
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-600'
                : 'border-slate-200 dark:border-white/[0.08] text-slate-500'
            }`}
          >
            <Sun className="h-3.5 w-3.5" /> Light
          </button>
        </div>
      </div>

      {/* Install App */}
      <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Install App
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isInstalled
              ? 'DSA Flow is installed on your device.'
              : 'Install DSA Flow for offline access and standalone mode.'}
          </p>
        </div>
        <button
          onClick={promptInstall}
          disabled={!canInstall || isInstalled}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] border-2 border-[#1A2233] dark:border-[#F2F5F8] bg-[#FFC61A] text-[#1A2233] disabled:bg-[#E8EBF0] dark:disabled:bg-[#12233A] disabled:text-slate-500 dark:disabled:text-slate-300 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <Smartphone className="h-4 w-4" strokeWidth={2} />
          {isInstalled ? 'Installed' : 'Install app'}
        </button>
      </div>

      {/* JSON Backup */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            JSON Backup
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export your progress to a JSON file or restore from a previous backup.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold transition-colors"
          >
            <Download className="h-4 w-4" /> Export JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <Upload className="h-4 w-4" /> Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>

      {/* Reset Progress */}
      <div className="glass-card rounded-2xl p-6 space-y-4 border-rose-500/20">
        <div>
          <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            Danger Zone
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reset all problem statuses, notes, and streak history.
          </p>
        </div>

        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="h-4 w-4" /> Reset Progress
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
            >
              Confirm Reset
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
