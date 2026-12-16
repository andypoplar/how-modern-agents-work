import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P00_ACTS } from './script';
import { P00Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'foundation')!;

export const p00FoundationModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: P00_ACTS,
  Stage: P00Stage,
};
