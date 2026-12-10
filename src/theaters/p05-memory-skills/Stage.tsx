import type { StageProps } from '@/types/theater';
import { ClaudeCodeMemoryView } from './ClaudeCodeMemoryView';
import { DeepSeekMemoryView } from './DeepSeekMemoryView';
import { DualComparisonView } from './DualComparisonView';

export function P05Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeMemoryView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekMemoryView />;
  }
  return <DualComparisonView />;
}
