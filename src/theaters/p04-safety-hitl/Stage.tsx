import type { StageProps } from '@/types/theater';
import { ClaudeCodeSafetyView } from './ClaudeCodeSafetyView';
import { DeepSeekSafetyView } from './DeepSeekSafetyView';
import { DualComparisonView } from './DualComparisonView';

export function P04Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeSafetyView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekSafetyView />;
  }
  return <DualComparisonView />;
}
