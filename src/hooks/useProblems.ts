import { useMemo } from 'react';
import { mergeProblems, SEED_PROBLEMS, useDsaStore } from '../store/useDsaStore';

export function useProblems() {
  const userProgress = useDsaStore((s) => s.userProgress);
  return useMemo(() => mergeProblems(SEED_PROBLEMS, userProgress), [userProgress]);
}
