import type { StageProps } from '@/types/theater';
import { ClaudeCodeObsView } from './ClaudeCodeObsView';
import { DeepSeekObsView } from './DeepSeekObsView';
import { DualComparisonView } from './DualComparisonView';

export function P07Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeObsView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekObsView />;
  }
  return <DualComparisonView />;
}
