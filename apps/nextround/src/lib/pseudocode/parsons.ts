import type { PseudocodeItem } from '@/lib/types/content';
import { type Rng, shuffle } from '@/lib/utils/random';

/** Line indexes in reference order: 0, 1, 2, … */
export const referenceOrder = (item: PseudocodeItem) =>
  item.lines.map((_, i) => i);

/** Every order accepted in the ordering drill, as line indexes. */
export const acceptedOrders = (item: PseudocodeItem) => [
  referenceOrder(item),
  ...(item.acceptedOrders ?? []),
];

const asText = (item: PseudocodeItem, order: number[]) =>
  order.map((i) => item.lines[i]).join('\n');

/**
 * Whether the placed lines are in an accepted order. Compared by text, so two
 * identical lines (for example two `return` lines) are interchangeable.
 */
export const isOrderCorrect = (item: PseudocodeItem, order: number[]) => {
  if (order.length !== item.lines.length) return false;
  const placed = asText(item, order);
  return acceptedOrders(item).some((o) => asText(item, o) === placed);
};

/**
 * The first position whose line differs from the closest accepted order, or
 * -1 when the order is correct. Used to highlight where it went wrong.
 */
export const firstWrongPosition = (item: PseudocodeItem, order: number[]) => {
  if (isOrderCorrect(item, order)) return -1;
  let best = 0;
  for (const accepted of acceptedOrders(item)) {
    let i = 0;
    while (
      i < order.length &&
      item.lines[order[i]] === item.lines[accepted[i]]
    ) {
      i += 1;
    }
    best = Math.max(best, i);
  }
  return best;
};

/** Shuffled line indexes, never already in an accepted order. */
export const shuffledLines = (item: PseudocodeItem, rng?: Rng) => {
  const ref = referenceOrder(item);
  for (let tries = 0; tries < 20; tries++) {
    const order = shuffle(ref, rng);
    if (!isOrderCorrect(item, order)) return order;
  }
  return [...ref].reverse();
};

/** The lines with one bug variant swapped in. */
export const buggyLines = (item: PseudocodeItem, variantIndex: number) => {
  const v = item.bugVariants[variantIndex];
  return item.lines.map((line, i) => (i === v.lineIndex ? v.wrongLine : line));
};

export const pickBugVariant = (item: PseudocodeItem, rng: Rng = Math.random) =>
  Math.floor(rng() * item.bugVariants.length);

/** Names for the Recognize drill: the right one plus three distractors. */
export const recognizeOptions = (item: PseudocodeItem, rng?: Rng) =>
  shuffle([item.name, ...item.distractorNames], rng);

/** Leading indentation level of a line (2 spaces per level). */
export const indentLevel = (line: string) =>
  Math.floor((line.length - line.trimStart().length) / 2);
