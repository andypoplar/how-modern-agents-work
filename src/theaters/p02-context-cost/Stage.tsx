import type { StageProps } from '@/types/theater';
import { ClaudeCodeContextView } from './ClaudeCodeContextView';
import { DeepSeekContextView } from './DeepSeekContextView';
import { DualComparisonView } from './DualComparisonView';

export function P02Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeContextView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekContextView />;
  }
  return <DualComparisonView />;
}
