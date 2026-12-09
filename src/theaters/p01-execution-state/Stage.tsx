import type { StageProps } from '@/types/theater';
import { ClaudeCodeVerticalLoop } from './ClaudeCodeVerticalLoop';
import { DeepSeekVerticalLoop } from './DeepSeekVerticalLoop';
import { DualComparisonView } from './DualComparisonView';

export function P01Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeVerticalLoop />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekVerticalLoop />;
  }
  return <DualComparisonView />;
}
