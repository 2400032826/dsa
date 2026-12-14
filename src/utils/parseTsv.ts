import type { Problem, ProblemStatus, RevisitStatus } from '../types/dsa';

const VALID_STATUSES: ProblemStatus[] = [
  'Not Attempted',
  "Tried (couldn't think of logic)",
  "Logic Done (couldn't code)",
  'Code Done (but has error)',
  'Done',
];

const VALID_REVISITS: RevisitStatus[] = [
  'Revisit',
  'Can Revisit',
  'No Revisit Required',
];

function normalizeStatus(raw: string | undefined): ProblemStatus {
  const trimmed = (raw ?? '').trim();
  const match = VALID_STATUSES.find((s) => s.toLowerCase() === trimmed.toLowerCase());
  return match ?? 'Not Attempted';
}

function normalizeRevisit(raw: string | undefined): RevisitStatus {
  const trimmed = (raw ?? '').trim();
  const match = VALID_REVISITS.find((r) => r.toLowerCase() === trimmed.toLowerCase());
  return match ?? 'No Revisit Required';
}

function parseDifficulty(raw: string | undefined): 1 | 2 | 3 | 4 | 5 {
  const trimmed = (raw ?? '').trim();
  const num = parseInt(trimmed, 10);
  if (num >= 1 && num <= 5) return num as 1 | 2 | 3 | 4 | 5;
  const stars = (trimmed.match(/★/g) ?? []).length;
  if (stars >= 1 && stars <= 5) return stars as 1 | 2 | 3 | 4 | 5;
  return 1;
}

export function getLeetCodeSearchUrl(problemName: string): string {
  return `https://leetcode.com/problemset/?search=${encodeURIComponent(problemName)}`;
}

export function resolveProblemLink(link: string, problemName: string): string {
  const trimmed = link.trim();
  if (!trimmed || trimmed.toLowerCase() === 'link') {
    return getLeetCodeSearchUrl(problemName);
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function parseDsaTsv(tsvText: string): Problem[] {
  const lines = tsvText.split(/\r?\n/);
  const problems: Problem[] = [];

  let currentPhase = 'PHASE 1 : FUNDAMENTALS & LINEAR DATA STRUCTURES';
  let currentTopic = 'General';
  let currentSubtopic = 'General';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) continue;

    // Split by tab and trim every cell
    const cols = line.split('\t').map((c) => c.trim());
    const firstCol = cols[0] ?? '';

    // Detect Phase header rows
    if (/^PHASE\s+\d+/i.test(firstCol)) {
      currentPhase = firstCol;
      continue;
    }

    // Skip title row, header row, or any row without a numeric Sr No
    const srNo = parseInt(firstCol, 10);
    if (Number.isNaN(srNo)) continue;

    const subSrNo = parseInt(cols[1] ?? '', 10) || 0;
    const rawTopic = cols[2] ?? '';
    const rawSubtopic = cols[3] ?? '';
    let name = cols[4] ?? '';

    // Skip rows with no problem name
    if (!name) continue;

    // Fix known encoding artifact in problem name
    name = name.replace(/Abs Diff \? Limit/g, 'Abs Diff ≤ Limit');

    if (rawTopic) {
      currentTopic = rawTopic;
    }
    if (rawSubtopic) {
      currentSubtopic = rawSubtopic;
    }

    // Column K (index 10) is URL; ignore any columns after URL
    const rawUrl = cols[10] ?? '';
    const link =
      rawUrl && rawUrl.toLowerCase() !== 'link' && rawUrl.toLowerCase() !== 'url'
        ? rawUrl
        : '';

    problems.push({
      id: `dsa-${srNo}`,
      srNo,
      subSrNo,
      phase: currentPhase,
      topic: currentTopic,
      subtopic: currentSubtopic,
      name,
      link,
      difficulty: parseDifficulty(cols[6]),
      status: normalizeStatus(cols[7]),
      notes: cols[8] ?? '',
      revisit: normalizeRevisit(cols[9]),
    });
  }

  return problems;
}
