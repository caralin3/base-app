import type { ApproachPlan } from '@/lib/progress/types';

/** The approach-first plan form, in the order an interviewer expects. */
export const PLAN_FIELDS: {
  key: keyof ApproachPlan;
  label: string;
  placeholder: string;
  required: boolean;
}[] = [
  {
    key: 'restate',
    label: 'Restate the problem',
    placeholder: 'In your own words, what are you asked to do?',
    required: true,
  },
  {
    key: 'io',
    label: 'Inputs and outputs',
    placeholder: 'Types, sizes, what to return',
    required: false,
  },
  {
    key: 'edgeCases',
    label: 'Edge cases',
    placeholder: 'Empty input, duplicates, negatives…',
    required: false,
  },
  {
    key: 'approach',
    label: 'Approach',
    placeholder: 'Steps in plain words or pseudocode',
    required: true,
  },
  {
    key: 'complexity',
    label: 'Expected complexity',
    placeholder: 'For example O(n) time, O(1) space',
    required: false,
  },
];

export const emptyPlan = (): ApproachPlan => ({
  restate: '',
  io: '',
  edgeCases: '',
  approach: '',
  complexity: '',
});

/** Enough of a plan to start coding: every required field filled in. */
export const isPlanReady = (plan: ApproachPlan) =>
  PLAN_FIELDS.every((f) => !f.required || plan[f.key].trim().length > 0);
