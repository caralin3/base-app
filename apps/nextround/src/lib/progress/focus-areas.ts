import type { ContentIndex } from '@/lib/content/content-index';
import { DAY_MS } from '@/lib/utils/dates';

import { type AreaId, areaLabel, areasForKey, parseArea } from './areas';
import type { Attempt, HistoryEntry } from './types';

export const MIN_ATTEMPTS = 5;
/** Each older result counts this much less than the one after it. */
export const RECENCY_DECAY = 0.85;
export const NEEDS_WORK_BELOW = 0.6;
export const STRONG_FROM = 0.85;
export const TREND_WINDOW_MS = 14 * DAY_MS;
export const TREND_DELTA = 0.1;

export type AreaStatus = 'new' | 'needs-work' | 'improving' | 'ok' | 'strong';
export type Trend = 'up' | 'down' | 'flat';

export type AreaStat = {
  id: AreaId;
  label: string;
  kind: 'tag' | 'cell';
  attempts: number;
  /** Recency-weighted accuracy, 0–1. */
  accuracy: number;
  trend: Trend;
  status: AreaStatus;
  lastAt: number;
  misconceptions: number;
  pinned: boolean;
};

export const STATUS_LABELS: Record<AreaStatus, string> = {
  new: 'Not enough data',
  'needs-work': 'Needs work',
  improving: 'Improving',
  ok: 'Getting there',
  strong: 'Strong',
};

/** Recency-weighted mean of the scores; entries must be oldest first. */
export const weightedAccuracy = (entries: HistoryEntry[]) => {
  if (!entries.length) return 0;
  let num = 0;
  let den = 0;
  entries.forEach((e, i) => {
    const w = RECENCY_DECAY ** (entries.length - 1 - i);
    num += w * e.score;
    den += w;
  });
  return num / den;
};

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/**
 * Compares the last two weeks with what came before. When everything falls
 * inside the window, compares the newer half with the older half.
 */
export const computeTrend = (entries: HistoryEntry[], now: number): Trend => {
  if (entries.length < 4) return 'flat';
  let older = entries.filter((e) => e.at < now - TREND_WINDOW_MS);
  let newer = entries.filter((e) => e.at >= now - TREND_WINDOW_MS);
  if (older.length < 2 || newer.length < 2) {
    const mid = Math.floor(entries.length / 2);
    older = entries.slice(0, mid);
    newer = entries.slice(mid);
  }
  const diff =
    mean(newer.map((e) => e.score)) - mean(older.map((e) => e.score));
  if (diff >= TREND_DELTA) return 'up';
  if (diff <= -TREND_DELTA) return 'down';
  return 'flat';
};

export const statusFor = (
  attempts: number,
  accuracy: number,
  trend: Trend
): AreaStatus => {
  if (attempts < MIN_ATTEMPTS) return 'new';
  if (accuracy >= STRONG_FROM) return 'strong';
  if (trend === 'up') return 'improving';
  if (accuracy < NEEDS_WORK_BELOW) return 'needs-work';
  return 'ok';
};

/** Collects every result feeding each area, oldest first. */
export const collectAreaEntries = (
  attempts: Record<string, Attempt>,
  content: ContentIndex
) => {
  const byArea = new Map<AreaId, HistoryEntry[]>();
  for (const [key, attempt] of Object.entries(attempts)) {
    for (const area of areasForKey(key, content)) {
      const list = byArea.get(area) ?? [];
      list.push(...attempt.history);
      byArea.set(area, list);
    }
  }
  for (const list of byArea.values()) list.sort((a, b) => a.at - b.at);
  return byArea;
};

export const computeAreaStats = (
  attempts: Record<string, Attempt>,
  content: ContentIndex,
  {
    now,
    pins = [],
    dismissed = [],
  }: { now: number; pins?: AreaId[]; dismissed?: AreaId[] }
): AreaStat[] => {
  const byArea = collectAreaEntries(attempts, content);
  for (const pin of pins) if (!byArea.has(pin)) byArea.set(pin, []);

  const stats: AreaStat[] = [];
  for (const [id, entries] of byArea) {
    if (dismissed.includes(id)) continue;
    const parsed = parseArea(id);
    if (!parsed) continue;
    const accuracy = weightedAccuracy(entries);
    const trend = computeTrend(entries, now);
    stats.push({
      id,
      label: areaLabel(id),
      kind: parsed.kind,
      attempts: entries.length,
      accuracy,
      trend,
      status: statusFor(entries.length, accuracy, trend),
      lastAt: entries.at(-1)?.at ?? 0,
      misconceptions: entries.filter((e) => e.misconception).length,
      pinned: pins.includes(id),
    });
  }
  return stats;
};

const STRUGGLE_ORDER: Partial<Record<AreaStatus, number>> = {
  'needs-work': 0,
  improving: 1,
  ok: 2,
};

/**
 * Areas worth practicing, most urgent first: pinned areas, then Needs work,
 * Improving and Getting there, each by lowest accuracy and most
 * misconceptions. Strong areas and areas without enough data are left out
 * unless pinned.
 */
export const rankStruggles = (stats: AreaStat[]) =>
  stats
    .filter((s) => s.pinned || STRUGGLE_ORDER[s.status] !== undefined)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      const order =
        (STRUGGLE_ORDER[a.status] ?? 3) - (STRUGGLE_ORDER[b.status] ?? 3);
      if (order) return order;
      if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
      return b.misconceptions - a.misconceptions;
    });

/** The few areas shown on the Practice tab: specific tags before cells. */
export const topFocusAreas = (stats: AreaStat[], count = 3) => {
  const ranked = rankStruggles(stats);
  const tags = ranked.filter((s) => s.kind === 'tag');
  const cells = ranked.filter((s) => s.kind === 'cell');
  return [...tags, ...cells].slice(0, count);
};

/** Areas grouped for the Progress tab. */
export const groupByStatus = (stats: AreaStat[]) => ({
  needsWork: rankStruggles(stats).filter((s) => s.status === 'needs-work'),
  improving: stats
    .filter((s) => s.status === 'improving')
    .sort((a, b) => a.accuracy - b.accuracy),
  ok: stats
    .filter((s) => s.status === 'ok')
    .sort((a, b) => a.accuracy - b.accuracy),
  strong: stats
    .filter((s) => s.status === 'strong')
    .sort((a, b) => b.accuracy - a.accuracy),
});
